import React from 'react';

/**
 * ProgressBar
 * Props:
 *   value      — 0–100
 *   label      — text shown above the bar
 *   sublabel   — smaller text on the right (e.g. percentage)
 *   color      — CSS colour string (defaults to var(--accent))
 *   animated   — boolean, adds shimmer animation while < 100
 */
export default function ProgressBar({
  value = 0,
  label,
  sublabel,
  color,
  animated = true,
}) {
  const pct = Math.min(100, Math.max(0, value));

  return (
    <div className="pb-wrap">
      {(label || sublabel) && (
        <div className="pb-header">
          {label  && <span className="pb-label">{label}</span>}
          {sublabel && <span className="pb-sub">{sublabel}</span>}
        </div>
      )}
      <div className="pb-track">
        <div
          className={`pb-fill ${animated && pct < 100 ? 'pb-animated' : ''}`}
          style={{ width: `${pct}%`, '--bar-color': color || 'var(--accent)' }}
        />
      </div>

      <style>{`
        .pb-wrap { width: 100%; }
        .pb-header {
          display: flex; justify-content: space-between; align-items: baseline;
          margin-bottom: 8px;
        }
        .pb-label { font-size: 14px; font-weight: 500; }
        .pb-sub {
          font-family: var(--font-mono); font-size: 13px; color: var(--accent);
        }
        .pb-track {
          height: 6px; background: var(--bg3); border-radius: 3px; overflow: hidden;
        }
        .pb-fill {
          height: 100%; border-radius: 3px;
          background: linear-gradient(90deg, var(--bar-color), color-mix(in srgb, var(--bar-color) 70%, var(--purple)));
          transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }
        @keyframes shimmer {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
        .pb-animated::after {
          content: '';
          position: absolute; top: 0; left: 0;
          width: 25%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          animation: shimmer 1.6s infinite;
        }
      `}</style>
    </div>
  );
}
