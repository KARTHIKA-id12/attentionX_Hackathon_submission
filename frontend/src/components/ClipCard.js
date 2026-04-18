import React, { useState } from 'react';
import { Download, Clock, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { getDownloadUrl } from '../utils/api';

function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatDuration(start, end) {
  const d = Math.round(end - start);
  return `${d}s`;
}

/**
 * ClipCard
 * Props:
 *   clip   — clip metadata object from the API
 *   jobId  — the parent job's ID
 *   index  — 0-based index
 */
export default function ClipCard({ clip, jobId, index }) {
  const [expanded, setExpanded] = useState(false);

  const downloadUrl = getDownloadUrl(jobId, index);

  return (
    <div className="cc-card">
      {/* ── Header row ── */}
      <div className="cc-header">
        <span className="cc-num">Clip {index + 1}</span>
        <span className="cc-dur">
          <Clock size={11} />
          {formatTime(clip.start_time)} – {formatTime(clip.end_time)}
          <span className="cc-dur-badge">{formatDuration(clip.start_time, clip.end_time)}</span>
        </span>
      </div>

      {/* ── Hook headline ── */}
      <h3 className="cc-headline">{clip.hook_headline}</h3>

      {/* ── Caption hook ── */}
      {clip.caption_hook && (
        <div className="cc-caption-block">
          <span className="cc-caption-label">Opening caption</span>
          <p className="cc-caption-text">"{clip.caption_hook}"</p>
        </div>
      )}

      {/* ── Why viral ── */}
      {clip.why && (
        <div className="cc-why">
          <Zap size={12} />
          <span>{clip.why}</span>
        </div>
      )}

      {/* ── Actions ── */}
      <div className="cc-actions">
        <a
          href={downloadUrl}
          className="cc-dl-btn"
          download={`attentionx_clip_${index + 1}.mp4`}
          target="_blank"
          rel="noreferrer"
        >
          <Download size={14} />
          Download clip
        </a>
        <button
          className="cc-expand-btn"
          onClick={() => setExpanded(v => !v)}
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {expanded ? 'Less' : 'Details'}
        </button>
      </div>

      {/* ── Expanded metadata ── */}
      {expanded && (
        <div className="cc-meta">
          <div className="cc-meta-row">
            <span>Start</span><code>{clip.start_time.toFixed(1)}s</code>
          </div>
          <div className="cc-meta-row">
            <span>End</span><code>{clip.end_time.toFixed(1)}s</code>
          </div>
          <div className="cc-meta-row">
            <span>Duration</span>
            <code>{formatDuration(clip.start_time, clip.end_time)}</code>
          </div>
          <div className="cc-meta-row">
            <span>File</span><code>{clip.filename}</code>
          </div>
        </div>
      )}

      <style>{`
        .cc-card {
          background: var(--bg2); border: 1px solid var(--border);
          border-left: 3px solid var(--accent);
          border-radius: var(--radius-lg); padding: 22px;
          display: flex; flex-direction: column; gap: 13px;
          transition: transform 0.18s, border-color 0.18s;
        }
        .cc-card:hover { transform: translateY(-3px); border-color: var(--accent2); }

        .cc-header { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        .cc-num {
          font-family: var(--font-mono); font-size: 11px; color: var(--accent);
          background: rgba(255,59,107,0.1); border: 1px solid rgba(255,59,107,0.2);
          padding: 3px 9px; border-radius: 5px;
        }
        .cc-dur {
          display: flex; align-items: center; gap: 5px;
          font-family: var(--font-mono); font-size: 11px; color: var(--muted);
        }
        .cc-dur-badge {
          background: var(--bg3); border: 1px solid var(--border);
          padding: 1px 6px; border-radius: 4px; font-size: 10px;
        }

        .cc-headline {
          font-family: var(--font-head); font-size: 19px; font-weight: 800;
          letter-spacing: -0.02em; line-height: 1.2;
          background: linear-gradient(90deg, var(--accent), var(--purple));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .cc-caption-block {
          background: var(--bg3); border-radius: 8px; padding: 11px 14px;
        }
        .cc-caption-label {
          font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em;
          color: var(--muted2); font-family: var(--font-mono); display: block; margin-bottom: 5px;
        }
        .cc-caption-text {
          font-size: 14px; font-style: italic; color: var(--text); line-height: 1.5;
        }

        .cc-why {
          display: flex; align-items: flex-start; gap: 7px;
          font-size: 13px; color: var(--muted); line-height: 1.5;
        }
        .cc-why svg { color: var(--yellow); flex-shrink: 0; margin-top: 2px; }

        .cc-actions { display: flex; gap: 10px; margin-top: 2px; }
        .cc-dl-btn {
          flex: 1; display: flex; align-items: center; justify-content: center; gap: 7px;
          background: var(--accent); color: #fff; text-decoration: none;
          font-size: 13px; font-family: var(--font-body); font-weight: 500;
          padding: 10px; border-radius: 8px; border: none; cursor: pointer;
          transition: opacity 0.15s;
        }
        .cc-dl-btn:hover { opacity: 0.85; }
        .cc-expand-btn {
          display: flex; align-items: center; gap: 5px;
          background: var(--bg3); border: 1px solid var(--border2); color: var(--muted);
          font-size: 12px; font-family: var(--font-body); padding: 10px 14px;
          border-radius: 8px; cursor: pointer; transition: all 0.15s; white-space: nowrap;
        }
        .cc-expand-btn:hover { color: var(--text); border-color: var(--border2); }

        .cc-meta {
          border-top: 1px solid var(--border); padding-top: 12px;
          display: flex; flex-direction: column; gap: 6px;
        }
        .cc-meta-row {
          display: flex; justify-content: space-between; align-items: center;
          font-size: 12px; color: var(--muted);
        }
        .cc-meta-row code {
          font-family: var(--font-mono); font-size: 11px; color: var(--text);
          background: var(--bg3); padding: 2px 7px; border-radius: 4px;
        }
      `}</style>
    </div>
  );
}
