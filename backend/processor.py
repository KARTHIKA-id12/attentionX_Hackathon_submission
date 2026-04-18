"""
AttentionX Video Processing Pipeline
─────────────────────────────────────
1. Extract audio (FFmpeg)
2. Transcribe with Whisper (word-level timestamps)
3. Detect energy peaks with Librosa
4. Rank best segments with Gemini 1.5 Flash
5. For each top segment:
   a. Face-track speaker with MediaPipe
   b. Smart-crop to 9:16 vertical
   c. Burn karaoke-style word-highlight captions
   d. Add AI-generated hook headline overlay
6. Export MP4 clips + metadata
"""

import os
import json
import asyncio
import logging
import textwrap
from pathlib import Path

import numpy as np

logger = logging.getLogger(__name__)
OUTPUT_DIR = Path("outputs")


class VideoProcessor:
    def __init__(self, job, jobs_store: dict):
        self.job = job
        self.jobs = jobs_store
        self.job_id = job.job_id
        self.input_path = job.upload_path
        self.out_dir = OUTPUT_DIR / self.job_id
        self.out_dir.mkdir(parents=True, exist_ok=True)

    # ── helpers ────────────────────────────────────────────────────────────────
    def _update(self, progress: int, stage: str):
        self.job.progress = progress
        self.job.stage = stage
        self.jobs[self.job_id] = self.job
        logger.info(f"[{self.job_id}] {progress}% — {stage}")

    # ── main pipeline ──────────────────────────────────────────────────────────
    async def run(self):
        from models import JobStatus
        self.job.status = JobStatus.PROCESSING
        self._update(5, "Extracting audio…")

        audio_path = await self._extract_audio()

        self._update(15, "Transcribing with Whisper…")
        segments = await self._transcribe(audio_path)

        self._update(32, "Analysing audio energy peaks…")
        peaks = await self._detect_peaks(audio_path)

        self._update(48, "AI is identifying the best moments…")
        top_segs = await self._rank_with_gemini(segments, peaks)

        clips = []
        n = min(len(top_segs), self.job.num_clips)
        for i, seg in enumerate(top_segs[:n]):
            pct = 58 + int(38 * i / max(n, 1))
            self._update(pct, f"Producing clip {i+1} of {n}…")
            meta = await self._produce_clip(seg, i, segments)
            if meta:
                clips.append(meta)

        self.job.clips = clips
        self.job.status = JobStatus.COMPLETE
        self._update(100, "Done! Clips are ready.")

    # ── step 1: extract audio ──────────────────────────────────────────────────
    async def _extract_audio(self) -> str:
        path = str(self.out_dir / "audio.wav")
        cmd = ["ffmpeg", "-y", "-i", self.input_path,
               "-ac", "1", "-ar", "16000", "-vn", path]
        proc = await asyncio.create_subprocess_exec(
            *cmd, stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.DEVNULL
        )
        await proc.wait()
        return path

    # ── step 2: whisper transcription ──────────────────────────────────────────
    async def _transcribe(self, audio_path: str) -> list[dict]:
        import whisper
        model = await asyncio.to_thread(whisper.load_model, "base")
        result = await asyncio.to_thread(
            model.transcribe, audio_path, word_timestamps=True, language="en"
        )
        segments = []
        for seg in result.get("segments", []):
            segments.append({
                "start": seg["start"],
                "end": seg["end"],
                "text": seg["text"].strip(),
                "words": seg.get("words", []),
            })
        self.job.transcript = " ".join(s["text"] for s in segments)
        return segments

    # ── step 3: librosa energy peaks ───────────────────────────────────────────
    async def _detect_peaks(self, audio_path: str) -> list[float]:
        import librosa
        from scipy.signal import find_peaks

        y, sr = await asyncio.to_thread(librosa.load, audio_path, sr=16000)
        rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=512)[0]
        times = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=512)
        peaks, _ = find_peaks(rms, height=np.percentile(rms, 75), distance=sr // 4)
        return sorted(float(times[p]) for p in peaks)

    # ── step 4: gemini ranking ──────────────────────────────────────────────────
    async def _rank_with_gemini(self, segments: list[dict], peaks: list[float]) -> list[dict]:
        import google.generativeai as genai

        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            logger.warning("GEMINI_API_KEY not set — using energy fallback")
            return self._energy_fallback(segments, peaks)

        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")

        lines = [f"[{s['start']:.1f}s–{s['end']:.1f}s] {s['text']}" for s in segments[:300]]
        transcript_text = "\n".join(lines)

        prompt = f"""
You are an expert short-form video editor for TikTok and Instagram Reels.

Below is a timestamped transcript from a long educational/mentorship video.
Identify the top {self.job.num_clips} most engaging 40–90 second windows for viral short clips.

Selection criteria:
- Hooks the viewer in the first 5 seconds with a surprising statement or insight
- Contains a complete, self-contained idea or story arc
- High emotional energy, passion, or profound wisdom
- Ends with a satisfying conclusion or punchline

Return ONLY a valid JSON array (no markdown fences), each item:
{{
  "start_time": <float, seconds>,
  "end_time": <float, seconds>,
  "hook_headline": "<UPPERCASE, ≤8 words, scroll-stopping hook>",
  "caption_hook": "<≤12 words, compelling opening caption>",
  "why": "<one sentence why this moment is viral-worthy>"
}}

TRANSCRIPT:
{transcript_text}
"""
        try:
            response = await asyncio.to_thread(model.generate_content, prompt)
            text = response.text.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
            ranked = json.loads(text)
            logger.info(f"Gemini returned {len(ranked)} segments")
            return ranked
        except Exception as e:
            logger.error(f"Gemini error: {e} — using energy fallback")
            return self._energy_fallback(segments, peaks)

    def _energy_fallback(self, segments: list[dict], peaks: list[float]) -> list[dict]:
        scored = []
        for seg in segments:
            mid = (seg["start"] + seg["end"]) / 2
            score = sum(1 for p in peaks if abs(p - mid) < 30)
            scored.append({
                "start_time": max(0.0, seg["start"] - 5),
                "end_time": seg["start"] + self.job.clip_duration,
                "hook_headline": "YOU NEED TO HEAR THIS",
                "caption_hook": seg["text"][:60],
                "why": "High audio energy detected",
                "_score": score,
            })
        scored.sort(key=lambda x: x["_score"], reverse=True)
        return scored[: self.job.num_clips]

    # ── step 5: produce one clip ───────────────────────────────────────────────
    async def _produce_clip(self, seg: dict, idx: int, all_segs: list[dict]) -> dict | None:
        try:
            start = float(seg.get("start_time", 0))
            end = float(seg.get("end_time", start + self.job.clip_duration))
            duration = min(end - start, 90)
            end = start + duration
            hook = seg.get("hook_headline", "WATCH THIS")
            caption_hook = seg.get("caption_hook", "")

            words_in_window = []
            for s in all_segs:
                if s["end"] < start or s["start"] > end:
                    continue
                for w in s.get("words", []):
                    ws = w.get("start", s["start"])
                    we = w.get("end", s["end"])
                    if start <= ws and we <= end:
                        words_in_window.append({
                            "word": w.get("word", ""),
                            "start": ws - start,
                            "end": we - start,
                        })

            output_path = str(self.out_dir / f"clip_{idx+1}.mp4")
            await asyncio.to_thread(
                self._render_clip,
                start, duration, output_path, hook, words_in_window
            )

            return {
                "index": idx,
                "start_time": start,
                "end_time": end,
                "hook_headline": hook,
                "caption_hook": caption_hook,
                "why": seg.get("why", ""),
                "output_path": output_path,
                "filename": f"clip_{idx+1}.mp4",
            }
        except Exception as e:
            logger.error(f"Clip {idx} failed: {e}", exc_info=True)
            return None

    # ── render: MoviePy + MediaPipe ────────────────────────────────────────────
    def _render_clip(self, start, duration, output_path, hook, words):
        from moviepy.editor import VideoFileClip, TextClip, CompositeVideoClip
        from moviepy.video.VideoClip import VideoClip

        clip = VideoFileClip(self.input_path).subclip(start, start + duration)
        W, H = clip.w, clip.h

        # ── smart-crop to 9:16 ────────────────────────────────────────────────
        target_w = int(H * 9 / 16)
        face_xs = self._detect_faces(clip)
        crop_xs = self._smooth_crop(face_xs, W, target_w)

        def make_frame(t):
            frame = clip.get_frame(t)
            fi = min(int(t * clip.fps), len(crop_xs) - 1)
            x = crop_xs[fi]
            return frame[:, x: x + target_w]

        cropped = VideoClip(make_frame, duration=clip.duration)
        cropped = cropped.set_fps(clip.fps)
        if clip.audio:
            cropped = cropped.set_audio(clip.audio.subclip(0, clip.duration))

        # ── hook headline (first 3.5 s) ───────────────────────────────────────
        layers = [cropped]
        try:
            hook_clip = (
                TextClip(
                    "\n".join(textwrap.wrap(hook, 14)),
                    fontsize=52, font="Impact",
                    color="white", stroke_color="black", stroke_width=3,
                    method="caption", size=(target_w - 40, None), align="center",
                )
                .set_position(("center", 80))
                .set_duration(min(3.5, duration))
                .crossfadeout(0.3)
            )
            layers.append(hook_clip)
        except Exception:
            pass

        # ── karaoke captions ──────────────────────────────────────────────────
        for i in range(0, len(words), 4):
            group = words[i: i + 4]
            if not group:
                continue
            try:
                tc = (
                    TextClip(
                        " ".join(w["word"].strip() for w in group),
                        fontsize=38, font="Arial-Bold",
                        color="white", stroke_color="black", stroke_width=2,
                        method="caption", size=(target_w - 60, None), align="center",
                    )
                    .set_position(("center", H - 150))
                    .set_start(group[0]["start"])
                    .set_end(min(group[-1]["end"] + 0.1, duration))
                )
                layers.append(tc)
            except Exception:
                pass

        final = CompositeVideoClip(layers, size=(target_w, H))
        final.write_videofile(
            output_path, fps=30, codec="libx264",
            audio_codec="aac", preset="fast", threads=4, logger=None
        )

    def _detect_faces(self, clip) -> list[int]:
        import mediapipe as mp
        import cv2

        fd = mp.solutions.face_detection.FaceDetection(
            model_selection=1, min_detection_confidence=0.5
        )
        W = clip.w
        positions = []
        for t in np.arange(0, clip.duration, 0.5):
            frame = clip.get_frame(t)
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            res = fd.process(rgb)
            if res.detections:
                bb = res.detections[0].location_data.relative_bounding_box
                positions.append(int((bb.xmin + bb.width / 2) * W))
            else:
                positions.append(W // 2)
        fd.close()
        return positions

    def _smooth_crop(self, face_x: list[int], W: int, target_w: int) -> list[int]:
        from scipy.ndimage import uniform_filter1d
        if not face_x:
            return [max(0, (W - target_w) // 2)]
        sm = uniform_filter1d(face_x, size=min(len(face_x), 15)).astype(int)
        expanded = np.repeat(sm, 15)
        return np.clip(expanded - target_w // 2, 0, W - target_w).tolist()
