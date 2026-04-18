import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Crop, Captions, TrendingUp, Upload, ChevronRight } from 'lucide-react';

const features = [
  {
    icon: <TrendingUp size={20} />,
    color: '#FF3B6B',
    title: 'Emotional Peak Detection',
    desc: 'Librosa analyses audio energy curves. Gemini reads the transcript. Together they find the exact moments that make viewers stop scrolling.',
  },
  {
    icon: <Crop size={20} />,
    color: '#9B6BFF',
    title: 'Smart Face-Tracked Crop',
    desc: 'MediaPipe tracks the speaker frame-by-frame. The crop follows naturally, keeping them centred in every vertical 9:16 clip.',
  },
  {
    icon: <Captions size={20} />,
    color: '#00E5B0',
    title: 'Karaoke-Style Captions',
    desc: 'Whisper provides word-level timestamps. MoviePy burns word-highlight captions that keep viewers engaged from first to last second.',
  },
  {
    icon: <Zap size={20} />,
    color: '#FFD166',
    title: 'AI Hook Headlines',
    desc: 'Gemini generates a scroll-stopping, high-contrast headline for each clip — the first thing viewers see before they decide to watch.',
  },
];

const steps = [
  { num: '01', title: 'Upload', desc: 'Drop in any long-form MP4, MOV or MKV lecture, podcast, or workshop recording.' },
  { num: '02', title: 'AI Analyses', desc: 'Whisper transcribes, Librosa finds energy peaks, Gemini identifies the best moments.' },
  { num: '03', title: 'Smart Crop', desc: 'MediaPipe face-tracks the speaker. Each clip is cropped to perfect 9:16 vertical.' },
  { num: '04', title: 'Download', desc: 'Get your clips with captions and hook headlines, ready to post on TikTok and Reels.' },
];

export default function HomePage() {
  return (
    <main>
      {/* ── Hero ── */}
      <section className="hero-section">
        <div className="container hero-content">
          <div className="hero-badge">
            <Zap size={11} fill="currentColor" />
            <span>Powered by Gemini · Whisper · MediaPipe</span>
          </div>
          <h1 className="hero-title">
            One lecture.<br />
            <span className="gradient-text">A week of viral clips.</span>
          </h1>
          <p className="hero-sub">
            AttentionX uses multimodal AI to find the golden moments in long-form video,
            smart-crop to vertical, and add scroll-stopping captions — in minutes, not hours.
          </p>
          <div className="hero-cta">
            <Link to="/process" className="btn-hero">
              Start for free <ChevronRight size={16} />
            </Link>
            <span className="hero-note">No account needed · Works on any video</span>
          </div>
        </div>
        <div className="hero-glow" />
      </section>

      {/* ── Stats ── */}
      <section className="stats-bar">
        <div className="container stats-inner">
          {[
            { val: '60s', label: 'avg clip length' },
            { val: '9:16', label: 'vertical format' },
            { val: '3×', label: 'AI models working together' },
            { val: '100%', label: 'automated pipeline' },
          ].map(s => (
            <div key={s.label} className="stat-item">
              <span className="stat-val">{s.val}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Everything automated</h2>
            <p>Four AI models, one seamless pipeline</p>
          </div>
          <div className="features-grid">
            {features.map(f => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon" style={{ '--ic': f.color }}>
                  {f.icon}
                </div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-header">
            <h2>How it works</h2>
            <p>Four steps from raw footage to ready-to-post</p>
          </div>
          <div className="steps-grid">
            {steps.map((s, i) => (
              <div key={s.num} className="step-card">
                <div className="step-num">{s.num}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
                {i < steps.length - 1 && <div className="step-arrow">→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta-section">
        <div className="container cta-inner">
          <div className="cta-glow" />
          <Upload size={32} strokeWidth={1.5} style={{ color: 'var(--accent)', marginBottom: 16 }} />
          <h2>Ready to repurpose your content?</h2>
          <p>Drop in any video and let the AI do the heavy lifting.</p>
          <Link to="/process" className="btn-hero" style={{ marginTop: 24 }}>
            Upload your first video <ChevronRight size={16} />
          </Link>
        </div>
      </section>

      <style>{`
        /* Hero */
        .hero-section {
          position: relative; overflow: hidden;
          padding: 100px 0 80px; text-align: center;
        }
        .hero-content { position: relative; z-index: 1; }
        .hero-glow {
          position: absolute; top: -20%; left: 50%; transform: translateX(-50%);
          width: 700px; height: 700px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(255,59,107,0.12) 0%, transparent 70%);
          pointer-events: none;
        }
        .hero-badge {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(255,59,107,0.1); border: 1px solid rgba(255,59,107,0.25);
          color: var(--accent2); font-size: 12px; font-family: var(--font-mono);
          letter-spacing: 0.04em; padding: 5px 14px; border-radius: 100px;
          margin-bottom: 28px;
        }
        .hero-title {
          font-size: clamp(44px, 8vw, 80px);
          font-weight: 800; letter-spacing: -0.04em;
          line-height: 1.0; margin-bottom: 24px;
        }
        .gradient-text {
          background: linear-gradient(90deg, var(--accent) 0%, var(--purple) 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero-sub {
          font-size: 18px; color: var(--muted); max-width: 540px;
          margin: 0 auto 36px; line-height: 1.7;
        }
        .hero-cta { display: flex; flex-direction: column; align-items: center; gap: 14px; }
        .btn-hero {
          display: inline-flex; align-items: center; gap: 8px;
          background: var(--accent); color: #fff; text-decoration: none;
          font-family: var(--font-head); font-size: 16px; font-weight: 600;
          padding: 14px 28px; border-radius: 12px; transition: all 0.2s;
          border: none; cursor: pointer;
        }
        .btn-hero:hover { opacity: 0.88; transform: translateY(-2px); }
        .hero-note { font-size: 13px; color: var(--muted2); }

        /* Stats */
        .stats-bar {
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
          background: var(--bg2); padding: 24px 0;
        }
        .stats-inner {
          display: flex; justify-content: space-around; flex-wrap: wrap; gap: 24px;
        }
        .stat-item { text-align: center; }
        .stat-val {
          display: block; font-family: var(--font-head);
          font-size: 32px; font-weight: 800; color: var(--accent);
          letter-spacing: -0.03em;
        }
        .stat-label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; }

        /* Sections */
        .section { padding: 80px 0; }
        .section-dark { background: var(--bg2); }
        .section-header { text-align: center; margin-bottom: 52px; }
        .section-header h2 { font-size: clamp(28px, 4vw, 42px); font-weight: 700; letter-spacing: -0.03em; margin-bottom: 10px; }
        .section-header p { color: var(--muted); font-size: 16px; }

        /* Features */
        .features-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px;
        }
        .feature-card {
          background: var(--bg2); border: 1px solid var(--border);
          border-radius: var(--radius-lg); padding: 28px;
          transition: border-color 0.2s, transform 0.2s;
        }
        .feature-card:hover { border-color: var(--border2); transform: translateY(-3px); }
        .feature-icon {
          width: 42px; height: 42px; border-radius: 10px; display: flex;
          align-items: center; justify-content: center; margin-bottom: 18px;
          background: color-mix(in srgb, var(--ic) 15%, transparent);
          color: var(--ic);
        }
        .feature-card h3 { font-size: 16px; font-weight: 600; margin-bottom: 10px; letter-spacing: -0.01em; }
        .feature-card p { color: var(--muted); font-size: 14px; line-height: 1.6; }

        /* Steps */
        .steps-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 0; position: relative;
        }
        .step-card {
          padding: 32px 28px; border: 1px solid var(--border);
          position: relative; background: var(--bg);
        }
        .step-card:first-child { border-radius: var(--radius) 0 0 var(--radius); }
        .step-card:last-child  { border-radius: 0 var(--radius) var(--radius) 0; }
        .step-num {
          font-family: var(--font-mono); font-size: 11px; color: var(--accent);
          background: rgba(255,59,107,0.1); border: 1px solid rgba(255,59,107,0.2);
          display: inline-block; padding: 3px 9px; border-radius: 6px; margin-bottom: 16px;
        }
        .step-card h3 { font-size: 18px; font-weight: 700; margin-bottom: 10px; }
        .step-card p { font-size: 14px; color: var(--muted); line-height: 1.6; }
        .step-arrow {
          position: absolute; right: -12px; top: 50%; transform: translateY(-50%);
          font-size: 18px; color: var(--muted2); z-index: 2;
          background: var(--bg); padding: 4px 2px;
        }

        /* CTA */
        .cta-section { padding: 80px 0; }
        .cta-inner {
          position: relative; overflow: hidden;
          background: var(--bg2); border: 1px solid var(--border);
          border-radius: var(--radius-lg); padding: 64px 40px;
          text-align: center; display: flex; flex-direction: column; align-items: center;
        }
        .cta-glow {
          position: absolute; top: -50%; left: 50%; transform: translateX(-50%);
          width: 500px; height: 300px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(255,59,107,0.1) 0%, transparent 70%);
          pointer-events: none;
        }
        .cta-inner h2 { font-size: 36px; font-weight: 800; letter-spacing: -0.03em; margin-bottom: 12px; position: relative; }
        .cta-inner p { color: var(--muted); font-size: 16px; position: relative; }
      `}</style>
    </main>
  );
}
