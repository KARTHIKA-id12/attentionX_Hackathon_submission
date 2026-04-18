"""
AttentionX — FastAPI Backend
Automated Content Repurposing Engine
"""

import os
import uuid
import logging
from pathlib import Path
from datetime import datetime

from fastapi import FastAPI, UploadFile, File, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from models import ProcessingJob, JobStatus
from processor import VideoProcessor

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(title="AttentionX API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("uploads")
OUTPUT_DIR = Path("outputs")
UPLOAD_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)

# In-memory job store (swap for Redis in production)
jobs: dict[str, ProcessingJob] = {}


# ──────────────────────────────────────────────
# Routes
# ──────────────────────────────────────────────

@app.get("/")
def root():
    return {"service": "AttentionX API", "status": "running", "docs": "/docs"}


@app.post("/upload")
async def upload_video(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    num_clips: int = 3,
    clip_duration: int = 60,
):
    """Upload a long-form video and start AI processing. Returns job_id."""
    allowed = (".mp4", ".mov", ".avi", ".mkv", ".webm")
    if not file.filename.lower().endswith(allowed):
        raise HTTPException(400, f"Unsupported format. Allowed: {', '.join(allowed)}")

    job_id = str(uuid.uuid4())
    upload_path = UPLOAD_DIR / f"{job_id}_{file.filename}"

    content = await file.read()
    upload_path.write_bytes(content)
    logger.info(f"[{job_id}] Saved {len(content)/1e6:.1f} MB → {upload_path}")

    job = ProcessingJob(
        job_id=job_id,
        filename=file.filename,
        upload_path=str(upload_path),
        num_clips=num_clips,
        clip_duration=clip_duration,
        status=JobStatus.QUEUED,
        created_at=datetime.utcnow().isoformat(),
    )
    jobs[job_id] = job

    background_tasks.add_task(_run_job, job_id)

    return {"job_id": job_id, "status": "queued"}


@app.get("/status/{job_id}")
def get_status(job_id: str):
    if job_id not in jobs:
        raise HTTPException(404, "Job not found")
    return jobs[job_id].dict()


@app.get("/jobs")
def list_jobs():
    return [
        {
            "job_id": j.job_id,
            "filename": j.filename,
            "status": j.status,
            "progress": j.progress,
            "created_at": j.created_at,
        }
        for j in sorted(jobs.values(), key=lambda x: x.created_at, reverse=True)
    ]


@app.get("/download/{job_id}/{clip_index}")
def download_clip(job_id: str, clip_index: int):
    if job_id not in jobs:
        raise HTTPException(404, "Job not found")
    job = jobs[job_id]
    if job.status != JobStatus.COMPLETE:
        raise HTTPException(400, "Processing not complete yet")
    if clip_index >= len(job.clips):
        raise HTTPException(404, "Clip index out of range")
    path = job.clips[clip_index].get("output_path", "")
    if not os.path.exists(path):
        raise HTTPException(404, "Clip file missing")
    return FileResponse(path, media_type="video/mp4", filename=f"attentionx_clip_{clip_index+1}.mp4")


# ──────────────────────────────────────────────
# Background task runner
# ──────────────────────────────────────────────

async def _run_job(job_id: str):
    job = jobs[job_id]
    try:
        processor = VideoProcessor(job, jobs)
        await processor.run()
    except Exception as e:
        logger.error(f"[{job_id}] Fatal error: {e}", exc_info=True)
        job.status = JobStatus.FAILED
        job.stage = "Failed"
        job.error = str(e)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
