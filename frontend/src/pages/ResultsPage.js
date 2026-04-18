import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2, Loader2, AlertCircle, Download,
  Film, RefreshCw, ChevronLeft
} from 'lucide-react';
import { useJobPolling } from '../hooks/useJobPolling';
import ProgressBar from '../components/ProgressBar';
import ClipCard from '../components/ClipCard';
import { getDownloadUrl } from '../utils/api';

const MILESTONES = [
  { label: 'Audio',    at: 15 },
  { label: 'Whisper',  at: 32 },
  { label: 'Librosa',  at: 48 },
  { label: 'Gemini',   at: 58 },
  { label: 'Crop',     at: 75 },
  { label: 'Captions', at: 90 },
  { label: 'Export',   at: 100 },
];

const STAGE_EMOJI = {
  'Extracting audio':   '🎵',
  'Transcribing':       '📝',
  'Analysing audio':    '📊',
  'AI is identifying':  '🤖',
  'Producing clip':     '✂️',
  'Creating clip':      '🎬',
  'Done':               '🎉',
  'Failed':             '❌',
};
function emojiFor(stage = '') {
  for (const [k, v] of Object.entries(STAGE_EMOJI))
    if (stage.startsWith(k)) return v;
  return '⚙️';
}

export default function ResultsPage() {
  const { jobId } = useParams();
  const { job, loading, error, refetch } = useJobPolling(jobId, 2000);

  if (loading && !job) return (
    <Layout><div className="center-state"><Loader2 size={28} className="spin" /><p>Loading job…</p></div></Layout>
  );

  if (error) return (
    <Layout>
      <div className="center-state">
        <AlertCircle size={36} style={{ color: 'var(--accent)' }} />
        <h2>Connection error</h2>
        <p>{error}</p>
        <button className="ghost-btn" onClick={refetch}><RefreshCw size={13} /> Retry</button>
      </div>
    </Layout>
  );

  const isProcessing = ['processing', 'queued'].includes(job.status);
  const isComplete   = job.status === 'complete';
  const isFailed     = job.status === 'failed';

  const downloadAll = () =>
    (job.clips || []).forEach((_, i) =>
      setTimeout(() => window.open(getDownloadUrl(jobId, i), '_blank'), i * 350)
    );

  return (
    <Layout>
      {/* back */}
      <Link to="/process" className="back-link"><ChevronLeft size={14} /> New project</Link>

      {/* title row */}
      <div className="job-header">
        <div className="job-title"><Film size={17} strokeWidth={1.5} /><h1 title={job.filename}>{job.filename}</h1></div>
        <div className={`status-pill ${job.status}`}>
          {isProcessing && <Loader2 size={12} className="spin" />}
          {isComplete   && <CheckCircle2 size={12} />}
          {isFailed     && <AlertCircle size={12} />}
          {job.status}
        </div>
      </div>

      {/* processing panel */}
      {isProcessing && (
        <div className="proc-panel">
          <div className="stage-row">
            <span className="stage-emoji">{emojiFor(job.stage)}</span>
            <div className="stage-text">
              <p className="stage-name">{job.stage}</p>
              <p className="stage-hint">Running AI pipeline…</p>
            </div>
            <span className="stage-pct">{job.progress}%</span>
          </div>
          <ProgressBar value={job.progress} animated />
          <div className="milestone-row">
            {MILESTONES.map(m => (
              <div key={m.label} className={`m-chip ${job.progress >= m.at ? 'done' : ''}`}>
                <span className="m-dot" />{m.label}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* failed */}
      {isFailed && (
        <div className="failed-panel">
          <AlertCircle size={22} />
          <div>
            <p className="failed-title">Processing failed</p>
            <p className="failed-msg">{job.error || 'Unexpected error in the AI pipeline.'}</p>
          </div>
          <Link to="/process" className="ghost-btn" style={{ marginLeft: 'auto' }}>Try again</Link>
        </div>
      )}

      {/* results */}
      {isComplete && job.clips?.length > 0 && (
        <>
          <div className="results-header">
            <div>
              <h2 className="results-title">{job.clips.length} clip{job.clips.length !== 1 ? 's' : ''} ready</h2>
              <p className="results-sub">AI-selected · 9:16 cropped · Karaoke-captioned</p>
            </div>
            <button className="ghost-btn" onClick={downloadAll}><Download size={13} /> Download all</button>
          </div>
          <div className="clips-grid">
            {job.clips.map((clip, i) => <ClipCard key={i} clip={clip} jobId={jobId} index={i} />)}
          </div>
        </>
      )}

      {isComplete && !job.clips?.length && (
        <div className="center-state">
          <Film size={36} strokeWidth={1.5} style={{ color: 'var(--muted)' }} />
          <h2>No clips generated</h2>
          <p>The pipeline completed but found no suitable segments. Try a longer video with clear speech.</p>
          <Link to="/process" className="ghost-btn">Upload another video</Link>
        </div>
      )}

      <Styles />
    </Layout>
  );
}

function Layout({ children }) {
  return <main className="results-page"><div className="container">{children}</div><Styles /></main>;
}

function Styles() {
  return <style>{`
    @keyframes spin { to { transform: rotate(360deg); } }
    .spin { animation: spin 0.75s linear infinite; display: inline-block; }
    .results-page { padding: 40px 0 100px; }
    .back-link { display:inline-flex;align-items:center;gap:4px;font-size:13px;color:var(--muted);text-decoration:none;margin-bottom:28px;transition:color 0.15s; }
    .back-link:hover { color:var(--text); }
    .job-header { display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:28px; }
    .job-title { display:flex;align-items:center;gap:10px;overflow:hidden;flex:1;color:var(--muted); }
    .job-title h1 { font-size:20px;font-weight:700;letter-spacing:-0.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text); }
    .status-pill { display:inline-flex;align-items:center;gap:6px;font-size:12px;font-family:var(--font-mono);padding:6px 12px;border-radius:8px;text-transform:lowercase;white-space:nowrap; }
    .status-pill.processing,.status-pill.queued { background:rgba(255,209,102,0.1);border:1px solid rgba(255,209,102,0.25);color:var(--yellow); }
    .status-pill.complete { background:rgba(0,229,176,0.1);border:1px solid rgba(0,229,176,0.25);color:var(--teal); }
    .status-pill.failed { background:rgba(255,59,107,0.1);border:1px solid rgba(255,59,107,0.25);color:var(--accent2); }
    .proc-panel { background:var(--bg2);border:1px solid var(--border);border-radius:var(--radius-lg);padding:28px;margin-bottom:32px;display:flex;flex-direction:column;gap:18px; }
    .stage-row { display:flex;align-items:center;gap:14px; }
    .stage-emoji { font-size:30px;line-height:1;flex-shrink:0; }
    .stage-text { flex:1; }
    .stage-name { font-size:15px;font-weight:600; }
    .stage-hint { font-size:12px;color:var(--muted);margin-top:2px; }
    .stage-pct { font-family:var(--font-mono);font-size:24px;font-weight:700;color:var(--accent);flex-shrink:0; }
    .milestone-row { display:flex;flex-wrap:wrap;gap:8px; }
    .m-chip { display:flex;align-items:center;gap:6px;font-size:11px;font-family:var(--font-mono);color:var(--muted2);background:var(--bg3);border:1px solid var(--border);padding:4px 10px;border-radius:6px;transition:all 0.3s; }
    .m-chip.done { color:var(--teal);background:var(--teal-dim);border-color:rgba(0,229,176,0.2); }
    .m-dot { width:5px;height:5px;border-radius:50%;background:currentColor;flex-shrink:0; }
    .failed-panel { display:flex;align-items:flex-start;gap:14px;background:rgba(255,59,107,0.07);border:1px solid rgba(255,59,107,0.2);border-radius:var(--radius-lg);padding:22px;margin-bottom:28px;color:var(--accent2); }
    .failed-title { font-weight:600;margin-bottom:4px; }
    .failed-msg { font-size:13px;color:var(--muted); }
    .results-header { display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:24px; }
    .results-title { font-size:26px;font-weight:800;letter-spacing:-0.03em; }
    .results-sub { font-size:13px;color:var(--muted);margin-top:4px; }
    .clips-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:20px; }
    .center-state { display:flex;flex-direction:column;align-items:center;text-align:center;padding:100px 0;gap:12px;color:var(--muted); }
    .center-state h2 { font-size:22px;font-weight:700;color:var(--text); }
    .center-state p { font-size:14px;line-height:1.6;max-width:360px; }
    .ghost-btn { display:inline-flex;align-items:center;gap:7px;background:var(--bg2);border:1px solid var(--border2);color:var(--text);font-size:13px;font-family:var(--font-body);font-weight:500;text-decoration:none;padding:9px 18px;border-radius:8px;cursor:pointer;transition:border-color 0.15s,color 0.15s;margin-top:8px; }
    .ghost-btn:hover { border-color:var(--accent);color:var(--accent); }
  `}</style>;
}
