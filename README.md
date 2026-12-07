# LogHawk AI

**Offline, Human-in-the-Loop (HITL) AI-Assisted SOC & SIEM Prototype** for log monitoring, deterministic threat detection, MITRE ATT&CK enrichment, and local LLM-assisted incident triage.

Built as the engineering implementation alongside the research paper *"LLM-Assisted SIEM Alert Analysis and Incident Response"* (Sanskar Shinde, BSc in Cybersecurity & Digital Science, MAEER MIT Arts, Commerce & Science College).

---

## Key Features

- **Multi-Format Log Parsing & Continuous Monitoring** — Supports Apache Common, Apache Combined, Nginx, JSON, and auto-detected log streams ([`app/parser/`](app/parser), [`backend/app/services/log_collector.py`](backend/app/services/log_collector.py)) with thread-safe offset tracking and non-blocking `asyncio.to_thread` polling.
- **Deterministic Threat Detection** — Fast regex and stateful time-window rules for SQL injection, XSS, path traversal, command injection, SSH brute-forcing, suspicious PowerShell execution, SMB admin-share access, and sensitive endpoint probing (`/.env`, `/.git/config`).
- **MITRE ATT&CK Enrichment** — Automatically maps detected threats to MITRE ATT&CK techniques and tactics (`T1190`, `T1110`, `T1059`, etc.) and aggregates coverage metrics.
- **Local LLM Triage (Optional, Offline via Ollama)** — Uses `qwen2.5:7b` locally via Ollama ([`backend/app/services/ai_service.py`](backend/app/services/ai_service.py)) with zero external API calls, truncated log evidence wrapped in explicit untrusted-data boundaries (`START/END OF UNTRUSTED EVIDENCE`), and Pydantic structured JSON validation.
- **SQLite WAL Persistence & Attacker Risk Scoring** — Stores incidents, attacker threat scores, notification history, and AI conversations in SQLite with WAL mode enabled.
- **Web Dashboard, Textual TUI & Windows Desktop Mode** — React 19 + TypeScript + Tailwind + Recharts web UI served by FastAPI, a Textual terminal dashboard ([`app/dashboard/dashboard.py`](app/dashboard/dashboard.py)), and a `pywebview` desktop launcher ([`launcher.py`](launcher.py)).

---

## Architecture

```text
Raw Logs (Apache / Nginx / JSON)
        │
        ▼
  Log Parser & Collector (thread-safe offset tailing)
        │
        ▼
  Deterministic Detection Engine (regex + threshold rules)
        │
        ▼
  MITRE ATT&CK Enrichment & SQLite (WAL) Persistence
        │
        ├──► FastAPI REST API (/api/v1/*) ──► React 19 + TypeScript UI
        ├──► Textual TUI Dashboard
        └──► Optional Local Ollama (qwen2.5:7b) ──► Structured HITL Analysis
```

---

## Tech Stack

- **Backend & Core Pipeline:** Python 3.10+, FastAPI, Uvicorn, SQLAlchemy 2.0, SQLite (WAL), Pydantic v2, Textual
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, Recharts, Lucide Icons
- **Local AI (Optional):** Ollama (`qwen2.5:7b`)
- **Desktop Packaging (Windows):** PyInstaller (`launcher.spec`), `pywebview`, Inno Setup (`installer.iss`)
- **Testing:** `pytest` (71 unit & integration tests)

---

## Quick Start

### 1. Clone & Configure Environment

```bash
git clone https://github.com/sanskar1926/LogHawk-AI.git
cd LogHawk-AI
cp .env.example .env
```

On Windows PowerShell:

```powershell
.\scripts\setup.ps1
```

On Linux / macOS:

```bash
bash scripts/setup.sh
```

### 2. Build the Frontend

```bash
cd frontend
npm install
npm run build
cd ..
```

### 3. Run the Application

**Start the FastAPI backend + built React UI:**

```bash
# Windows: .venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
# Linux/macOS: .venv/bin/python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

Then open **`http://127.0.0.1:8000`** in your browser (API docs at `http://127.0.0.1:8000/docs`).

**Or run the CLI pipeline demo / live attack simulator:**

```bash
# Run core pipeline demo
python main.py

# Inject simulated attack logs into data/logs/server.log (while backend is running, or via UI "Simulate Attack")
python tools/generate_logs.py
```

**Optional — Enable Local AI Copilot (Ollama):**

1. Install [Ollama](https://ollama.com/) and pull the default model:
   ```bash
   ollama pull qwen2.5:7b
   ollama serve
   ```
2. LogHawk AI runs normally without Ollama in standard SIEM mode; when Ollama is active on `http://127.0.0.1:11434`, the **AI Copilot** features activate automatically.

---

## Running Tests

```bash
pytest -v tests backend/tests
```

Frontend lint & TypeScript production build:

```bash
cd frontend
npm run lint
npm run build
```

---

## Project Structure

```text
LogHawk-AI/
├── app/                    # Core parsers, regex detectors, MITRE mapper, ORM models, Textual TUI
├── backend/                # FastAPI app, REST routes, continuous log monitor, AI & analytics services
├── frontend/               # React 19 + TypeScript + Vite web application
├── tests/                  # Core unit & integration test suite
├── backend/tests/          # Backend API, AI guardrail, ingestion & offset tests
├── tools/                  # Sample log & attack generator
├── scripts/                # Cross-platform venv setup scripts
├── launcher.py             # Windows desktop launcher (FastAPI + Ollama + pywebview)
├── launcher.spec           # PyInstaller spec for standalone distribution
└── installer.iss           # Inno Setup Windows installer script
```

---

## License

MIT — see [LICENSE](LICENSE).
