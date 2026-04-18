#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────────────────────
# AttentionX — Local Dev Launcher
# Usage: ./start.sh
# ──────────────────────────────────────────────────────────────────────────────

set -e

# Colours
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
info()  { echo -e "${CYAN}[AttentionX]${NC} $1"; }
ok()    { echo -e "${GREEN}[✓]${NC} $1"; }
warn()  { echo -e "${YELLOW}[!]${NC} $1"; }
error() { echo -e "${RED}[✗]${NC} $1"; exit 1; }

info "Starting AttentionX development environment…"

# ── Check dependencies ──────────────────────────────────────────────────────
command -v python3 >/dev/null 2>&1 || error "python3 not found. Install Python 3.11+"
command -v node    >/dev/null 2>&1 || error "node not found. Install Node.js 18+"
command -v ffmpeg  >/dev/null 2>&1 || error "ffmpeg not found. Run: sudo apt install ffmpeg  OR  brew install ffmpeg"

# ── Backend setup ───────────────────────────────────────────────────────────
info "Setting up backend…"
cd backend

if [ ! -f ".env" ]; then
  cp .env.example .env
  warn ".env created from template. Please add your GEMINI_API_KEY to backend/.env"
fi

if [ ! -d "venv" ]; then
  python3 -m venv venv
  ok "Virtual environment created"
fi

source venv/bin/activate
pip install -q -r requirements.txt
ok "Backend dependencies installed"

# Start FastAPI in background
uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
ok "Backend started on http://localhost:8000 (PID $BACKEND_PID)"

cd ..

# ── Frontend setup ──────────────────────────────────────────────────────────
info "Setting up frontend…"
cd frontend

if [ ! -d "node_modules" ]; then
  npm install --silent
  ok "Frontend dependencies installed"
fi

# Start React dev server in background
npm start &
FRONTEND_PID=$!
ok "Frontend starting on http://localhost:3000 (PID $FRONTEND_PID)"

cd ..

# ── Done ────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}══════════════════════════════════════${NC}"
echo -e "${GREEN}  AttentionX is running!${NC}"
echo -e "${GREEN}══════════════════════════════════════${NC}"
echo -e "  Frontend : ${CYAN}http://localhost:3000${NC}"
echo -e "  API      : ${CYAN}http://localhost:8000${NC}"
echo -e "  API docs : ${CYAN}http://localhost:8000/docs${NC}"
echo ""
echo -e "  Press ${RED}Ctrl+C${NC} to stop both servers"
echo ""

# Wait and clean up on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; info 'Stopped.'" EXIT
wait
