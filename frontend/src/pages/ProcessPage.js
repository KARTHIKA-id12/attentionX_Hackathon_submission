import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { Upload, Film, Zap, Settings2, ChevronRight, X } from 'lucide-react';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const PIPELINE_STEPS = [
  { id: 'extract', label: 'Extracting audio', icon: '🎵' },
  { id: 'transcribe', label: 'Transcribing with Whisper', icon: '📝' },
  { id: 'peaks', label: 'Detecting energy peaks', icon: '📊' },
  { id: 'ai', label: 'AI finding best moments', icon: '🤖' },
  { id: 'crop', label: 'Smart-cropping to 9:16', icon: '✂️' },
  { id: 'captions', label: 'Burning karaoke captions', icon: '💬' },
  { id: 'export', label: 'Exporting final clips', icon: '🎬' },
];

export default function ProcessPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [numClips, setNumClips] = useState(3);
  const [clipDuration, setClipDuration] = useState(60);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  const onDrop = useCallback((accepted) => {
    if (accepted.length) { setFile(accepted[0]); setError(''); }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm'] },
    maxFiles: 1,
  });

  const handleSubmit = async () => {
    if (!file) return;
    setUploading(true);
    setError('');

    const form = new FormData();
    form.append('file', file);
    form.append('num_clips', numClips);
    form.append('clip_duration', clipDuration);

    try {
      const { data } = await axios.post(`${API}/upload`, form, {
        onUploadProgress: (e) => {
          setUploadProgress(Math.round((e.loaded / e.total) * 100));
        },
      });
      navigate(`/results/${data.job_id}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed. Is the backend running?');
      setUploading(false);
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1e6) return `${(bytes / 1e3).toFixed(0)} KB`;
    return `${(bytes / 1e6).toFixed(1)} MB`;
  };

  return (
    <main className="process-page">
      <div className="container">
        <div className="page-header">
          <h1>New Project</h1>
          <p>Upload your video and configure the AI pipeline</p>
        </div>

        <div className="process-layout">
          {/* ── Left: Upload ── */}
          <div className="upload-col">
            <div className="card">
              <div className="card-title">
                <Upload size={16} />
                <span>Video File</span>
              </div>

              {!file ? (
                <div
                  {...getRootProps()}
                  className={`dropzone ${isDragActive ? 'drag-active' : ''}`}
                >
                  <input {...getInputProps()} />
                  <div className="dz-icon"><Film size={32} strokeWidth={1.5} /></div>
                  <p className="dz-main">
                    {isDragActive ? 'Drop it here…' : 'Drop your video here'}
                  </p>
                  <p className="dz-sub">or click to browse — MP4, MOV, MKV, AVI, WEBM</p>
                </div>
              ) : (
                <div className="file-preview">
                  <div className="file-icon"><Film size={24} /></div>
                  <div className="file-info">
                    <p className="file-name">{file.name}</p>
                    <p className="file-size">{formatSize(file.size)}</p>
                  </div>
                  <button className="remove-btn" onClick={() => setFile(null)}>
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>

            {/* ── Pipeline steps preview ── */}
            <div className="card pipeline-preview">
              <div className="card-title">
                <Zap size={16} />
                <span>AI Pipeline</span>
              </div>
              <div className="pipeline-list">
                {PIPELINE_STEPS.map((step, i) => (
                  <div key={step.id} className="pipeline-step">
                    <span className="step-dot" />
                    <span className="step-icon">{step.icon}</span>
                    <span className="step-label">{step.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right: Settings + Submit ── */}
          <div className="settings-col">
            <div className="card">
              <div className="card-title">
                <Settings2 size={16} />
                <span>Settings</span>
              </div>

              <div className="setting-group">
                <label className="setting-label">
                  Number of clips
                  <span className="setting-val">{numClips}</span>
                </label>
                <input
                  type="range" min={1} max={8} value={numClips}
                  className="slider"
                  onChange={e => setNumClips(+e.target.value)}
                />
                <div className="slider-range"><span>1</span><span>8</span></div>
              </div>

              <div className="setting-group">
                <label className="setting-label">
                  Max clip duration
                  <span className="setting-val">{clipDuration}s</span>
                </label>
                <input
                  type="range" min={20} max={90} step={5} value={clipDuration}
                  className="slider"
                  onChange={e => setClipDuration(+e.target.value)}
                />
                <div className="slider-range"><span>20s</span><span>90s</span></div>
              </div>
            </div>

            {error && (
              <div className="error-box">
                <span>⚠ {error}</span>
              </div>
            )}

            {uploading ? (
              <div className="card upload-progress">
                <div className="upload-progress-label">
                  <span>Uploading…</span>
                  <span className="upload-pct">{uploadProgress}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
                </div>
                <p className="upload-note">Processing will begin automatically after upload</p>
              </div>
            ) : (
              <button
                className="submit-btn"
                disabled={!file}
                onClick={handleSubmit}
              >
                <Zap size={18} fill="currentColor" />
                Start AI Processing
                <ChevronRight size={18} />
              </button>
            )}

            {/* info callout */}
            <div className="info-callout">
              <strong>What happens next?</strong>
              <p>Whisper transcribes every word. Librosa finds your loudest, most passionate moments. Gemini reads the transcript and picks the segments most likely to go viral. Each clip is face-tracked, cropped, and captioned automatically.</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .process-page { padding: 48px 0 80px; }
        .page-header { margin-bottom: 40px; }
        .page-header h1 { font-size: 36px; font-weight: 800; letter-spacing: -0.03em; margin-bottom: 6px; }
        .page-header p { color: var(--muted); }

        .process-layout {
          display: grid; grid-template-columns: 1fr 380px; gap: 24px; align-items: start;
        }
        @media (max-width: 800px) { .process-layout { grid-template-columns: 1fr; } }

        .card {
          background: var(--bg2); border: 1px solid var(--border);
          border-radius: var(--radius-lg); padding: 24px; margin-bottom: 16px;
        }
        .card-title {
          display: flex; align-items: center; gap: 8px;
          font-size: 12px; font-family: var(--font-mono); color: var(--muted);
          text-transform: uppercase; letter-spacing: 0.08em;
          margin-bottom: 20px;
        }

        /* Dropzone */
        .dropzone {
          border: 2px dashed var(--border2); border-radius: var(--radius);
          padding: 48px 24px; text-align: center; cursor: pointer;
          transition: all 0.2s; background: var(--bg3);
        }
        .dropzone:hover, .drag-active {
          border-color: var(--accent); background: rgba(255,59,107,0.05);
        }
        .dz-icon { color: var(--muted); margin-bottom: 16px; }
        .dz-main { font-size: 15px; font-weight: 500; margin-bottom: 6px; }
        .dz-sub { font-size: 13px; color: var(--muted); }

        /* File preview */
        .file-preview {
          display: flex; align-items: center; gap: 14px;
          background: var(--bg3); border: 1px solid var(--border);
          border-radius: var(--radius); padding: 16px;
        }
        .file-icon { color: var(--accent); flex-shrink: 0; }
        .file-info { flex: 1; overflow: hidden; }
        .file-name { font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .file-size { font-size: 12px; color: var(--muted); font-family: var(--font-mono); }
        .remove-btn {
          background: none; border: none; color: var(--muted); cursor: pointer;
          padding: 6px; border-radius: 6px; transition: color 0.15s;
        }
        .remove-btn:hover { color: var(--accent); }

        /* Pipeline steps */
        .pipeline-list { display: flex; flex-direction: column; gap: 0; }
        .pipeline-step {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 0; border-bottom: 1px solid var(--border);
          font-size: 13px; color: var(--muted);
        }
        .pipeline-step:last-child { border-bottom: none; }
        .step-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--border2); flex-shrink: 0;
        }
        .step-icon { font-size: 14px; }

        /* Settings */
        .setting-group { margin-bottom: 28px; }
        .setting-group:last-child { margin-bottom: 0; }
        .setting-label {
          display: flex; justify-content: space-between; align-items: center;
          font-size: 14px; font-weight: 500; margin-bottom: 12px;
        }
        .setting-val {
          font-family: var(--font-mono); font-size: 13px;
          color: var(--accent); background: rgba(255,59,107,0.1);
          padding: 2px 8px; border-radius: 5px;
        }
        .slider {
          width: 100%; -webkit-appearance: none; appearance: none;
          height: 4px; background: var(--bg3); border-radius: 2px; outline: none;
          cursor: pointer;
        }
        .slider::-webkit-slider-thumb {
          -webkit-appearance: none; width: 18px; height: 18px; border-radius: 50%;
          background: var(--accent); cursor: pointer; border: 2px solid var(--bg2);
          transition: transform 0.15s;
        }
        .slider::-webkit-slider-thumb:hover { transform: scale(1.2); }
        .slider-range {
          display: flex; justify-content: space-between;
          font-size: 11px; color: var(--muted2); margin-top: 6px;
          font-family: var(--font-mono);
        }

        /* Error */
        .error-box {
          background: rgba(255,59,107,0.1); border: 1px solid rgba(255,59,107,0.3);
          border-radius: var(--radius); padding: 12px 16px; font-size: 13px;
          color: var(--accent2); margin-bottom: 16px;
        }

        /* Upload progress */
        .upload-progress { margin-bottom: 16px; }
        .upload-progress-label {
          display: flex; justify-content: space-between;
          font-size: 13px; margin-bottom: 10px;
        }
        .upload-pct { font-family: var(--font-mono); color: var(--accent); }
        .progress-track {
          height: 6px; background: var(--bg3); border-radius: 3px; overflow: hidden;
        }
        .progress-fill {
          height: 100%; border-radius: 3px;
          background: linear-gradient(90deg, var(--accent), var(--purple));
          transition: width 0.3s ease;
        }
        .upload-note { font-size: 12px; color: var(--muted); margin-top: 8px; }

        /* Submit */
        .submit-btn {
          width: 100%; display: flex; align-items: center; justify-content: center; gap: 10px;
          background: var(--accent); color: #fff; border: none; cursor: pointer;
          font-family: var(--font-head); font-size: 16px; font-weight: 600;
          padding: 16px; border-radius: var(--radius); transition: all 0.2s;
          margin-bottom: 16px;
        }
        .submit-btn:hover:not(:disabled) { opacity: 0.88; transform: translateY(-2px); }
        .submit-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

        /* Info callout */
        .info-callout {
          background: var(--bg3); border: 1px solid var(--border);
          border-radius: var(--radius); padding: 16px 18px;
          font-size: 13px; line-height: 1.6;
        }
        .info-callout strong { display: block; margin-bottom: 6px; font-size: 13px; }
        .info-callout p { color: var(--muted); }
      `}</style>
    </main>
  );
}
