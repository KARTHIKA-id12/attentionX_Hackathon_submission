# ⚡ AttentionX — Automated Content Repurposing Engine

> **AttentionX AI Hackathon · UnsaidTalks × AttentionX**

Turn a single 60-minute lecture, podcast, or workshop into a week's worth of viral short-form content — fully automated with multimodal AI.

---

## 🎬 Demo Video

> **[▶ Watch the demo on Google Drive](https://drive.google.com/your-link-here)**

---

## 🚀 What It Does

AttentionX takes a long-form video and runs it through a 6-stage AI pipeline:

| Stage | Tool | What it does |
|-------|------|-------------|
| 🎵 Audio extraction | FFmpeg | Strips clean mono 16kHz audio |
| 📝 Transcription | OpenAI Whisper | Word-level timestamps for every sentence |
| 📊 Energy peaks | Librosa | Finds loudest, most passionate moments |
| 🤖 Moment ranking | Gemini 1.5 Flash | Reads the transcript and picks viral-worthy segments |
| ✂️ Smart crop | MediaPipe + MoviePy | Face-tracks speaker and crops to 9:16 vertical |
| 💬 Captions | MoviePy | Word-highlight karaoke captions + hook headline overlay |

**Output:** Download-ready 9:16 MP4 clips with burnt-in captions and AI-generated hook headlines.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│              React Frontend                  │
│   Upload → Live progress → Clip download     │
└────────────────────┬────────────────────────┘
                     │ REST API (axios)
┌────────────────────▼────────────────────────┐
│           FastAPI Backend (Python)           │
│   /upload  /status/:id  /download/:id/:n    │
└────────────────────┬────────────────────────┘
                     │ Background job
┌────────────────────▼────────────────────────┐
│            VideoProcessor Pipeline           │
│  FFmpeg → Whisper → Librosa → Gemini        │
│         → MediaPipe → MoviePy               │
└─────────────────────────────────────────────┘
```

---

## ⚙️ Tech Stack

**Backend**
- Python 3.11 + FastAPI + Uvicorn
- OpenAI Whisper (local, `base` model)
- Google Gemini 1.5 Flash API
- Librosa (audio energy analysis)
- MediaPipe (face detection & tracking)
- MoviePy (video editing, caption burning)
- FFmpeg (audio extraction)
- SciPy (signal smoothing)

**Frontend**
- React 18 + React Router v6
- react-dropzone (file upload UX)
- Axios (HTTP + upload progress)
- Lucide React (icons)
- Pure CSS (no UI framework — bespoke dark-mode design)

---

## 🛠️ Setup & Run

### Prerequisites

- Python 3.11+
- Node.js 18+
- FFmpeg installed (`sudo apt install ffmpeg` or `brew install ffmpeg`)
- Google Gemini API key (free tier works)

### 1. Clone the repo

```bash
git clone https://github.com/your-username/attentionx.git
cd attentionx
```

### 2. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set your Gemini API key
cp .env.example .env
# Edit .env and add: GEMINI_API_KEY=your_key_here

# Run
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

API docs at: http://localhost:8000/docs

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

Opens at: http://localhost:3000

---

## 🔑 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes | Google AI Studio API key |

Get a free key at: https://aistudio.google.com/

---

## 📁 Project Structure

```
attentionx/
├── backend/
│   ├── main.py          # FastAPI routes
│   ├── processor.py     # Full AI pipeline
│   ├── models.py        # Pydantic data models
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/
│   └── src/
│       ├── pages/
│       │   ├── HomePage.js    # Landing page
│       │   ├── ProcessPage.js # Upload + settings
│       │   └── ResultsPage.js # Live progress + downloads
│       └── components/
│           └── Navbar.js
└── README.md
```

---

## 🎯 Evaluation Criteria Checklist

| Criterion | Implementation |
|-----------|---------------|
| **Impact (20%)** | Full end-to-end pipeline: upload → AI analysis → vertical clips with captions |
| **Innovation (20%)** | Gemini 1.5 Flash reads transcripts for semantic virality scoring + Librosa energy peaks combined |
| **Technical Execution (20%)** | Clean FastAPI backend, async processing, background jobs, Pydantic models, modular processor |
| **User Experience (25%)** | React SPA, real-time progress polling, drag-and-drop upload, one-click download per clip |
| **Presentation (15%)** | Demo video linked above |

---

## 🌐 Deployment

### Backend (Railway / Render)

```bash
# Set env var GEMINI_API_KEY in your cloud dashboard
# Start command:
uvicorn main:app --host 0.0.0.0 --port $PORT
```

### Frontend (Vercel / Netlify)

```bash
# Set env var:
REACT_APP_API_URL=https://your-backend-url.railway.app

npm run build
# Deploy the /build folder
```

---

## 📜 License

MIT © 2026 — Built for the AttentionX AI Hackathon by UnsaidTalks
