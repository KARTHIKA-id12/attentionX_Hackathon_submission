import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Zap } from 'lucide-react';


export default function Navbar() {
  const { pathname } = useLocation();
  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="nav-logo">
          <Zap size={18} fill="currentColor" />
          <span>AttentionX</span>
        </Link>
        <div className="nav-links">
          <Link to="/" className={pathname === '/' ? 'active' : ''}>Home</Link>
          <Link to="/process" className={pathname === '/process' ? 'active' : ''}>New Project</Link>
        </div>
        <Link to="/process" className="btn-primary btn-sm">
          Upload Video
        </Link>
      </div>
      <style>{`
        .navbar {
          position: sticky; top: 0; z-index: 100;
          border-bottom: 1px solid var(--border);
          background: rgba(8,8,15,0.85);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
        }
        .navbar-inner {
          display: flex; align-items: center; gap: 32px;
          height: 60px;
        }
        .nav-logo {
          display: flex; align-items: center; gap: 8px;
          font-family: var(--font-head); font-size: 18px; font-weight: 700;
          color: var(--text); text-decoration: none; letter-spacing: -0.02em;
        }
        .nav-logo svg { color: var(--accent); }
        .nav-links {
          display: flex; gap: 4px; flex: 1;
        }
        .nav-links a {
          color: var(--muted); text-decoration: none; font-size: 14px;
          padding: 6px 14px; border-radius: 8px; transition: all 0.15s;
        }
        .nav-links a:hover, .nav-links a.active {
          color: var(--text); background: var(--bg3);
        }
        .btn-primary {
          background: var(--accent); color: #fff; text-decoration: none;
          font-family: var(--font-body); font-weight: 500; font-size: 14px;
          padding: 8px 18px; border-radius: 8px; transition: opacity 0.15s;
          white-space: nowrap;
        }
        .btn-primary:hover { opacity: 0.85; }
        .btn-sm { padding: 7px 16px; font-size: 13px; }
      `}</style>
    </nav>
  );
}
