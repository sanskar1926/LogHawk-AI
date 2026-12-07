# LogHawk AI

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/Tests-71%20Passed-2EA44F)](#testing--verification)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**LogHawk AI** is an **offline-first, Human-in-the-Loop (HITL) AI-assisted SOC & SIEM platform** for real-time log monitoring, deterministic threat detection, MITRE ATT&CK enrichment, attacker risk scoring, and optional local LLM incident triage.

Built independently from scratch alongside the research paper:
> **Sanskar Shinde**, *"LLM-Assisted SIEM Alert Analysis and Incident Response"* ([LinkedIn Research Post](https://lnkd.in/p/dsF3f-3q)).

---

## Table of Contents

- [Why LogHawk AI?](#why-loghawk-ai)
- [Architecture](#architecture)
- [Key Features](#key-features)
- [Detection Coverage & MITRE ATT&CK Mapping](#detection-coverage--mitre-attck-mapping)
- [Security & Reliability Design](#security--reliability-design)
- [Download & Quick Start (Users)](#download--quick-start-users)
- [Optional: Enable Local AI Copilot (Ollama)](#optional-enable-local-ai-copilot-ollama)
- [Building the Windows Desktop App & Installer](#building-the-windows-desktop-app--installer)
- [REST API Overview](#rest-api-overview)
- [Testing & Verification](#testing--verification)
- [Research-to-Production Roadmap](#research-to-production-roadmap)
- [Author & License](#author--license)

---

## Why LogHawk AI?

Modern SIEM platforms generate hundreds to thousands of alerts daily, driving analyst **alert fatigue** and slow investigation latency. Sending raw server logs to third-party cloud LLM APIs introduces privacy, compliance, and prompt-injection risks.

**LogHawk AI** solves this by:
1. Keeping **detection 100% deterministic** (regex + stateful time-window rules) so alerts never depend on LLM availability.
2. Enriching every incident with **MITRE ATT&CK** techniques/tactics and storing it in local **SQLite (WAL)**.
3. Using a **local LLM (`qwen2.5:7b` via Ollama)** strictly as an optional **Human-in-the-Loop triage assistant**—never executing autonomous destructive actions and never sending telemetry outside your machine.

---

## Architecture

```mermaid
flowchart LR
    A["Log Sources<br/>(Apache / Nginx / JSON)"] --> B["Log Parser &<br/>Thread-Safe Collector"]
    B --> C["Deterministic Detection<br/>(Regex + Time-Window Rules)"]
    C --> D["MITRE ATT&CK Enrichment<br/>& Risk Scoring"]
    D --> E[("SQLite (WAL Mode)<br/>Incidents, Profiles, AI Chats")]
    E --> F["FastAPI REST API<br/>(/api/v1/*)"]
    F --> G["React 19 + TypeScript<br/>SOC Dashboard"]
    E --> H["Textual TUI<br/>Dashboard"]
    F <--> I["Optional Local Ollama<br/>(qwen2.5:7b, Untrusted-Data Delimiters)"]
```

---

## Key Features

- **Real-Time & Multi-Format Log Ingestion:** Parses Apache Common, Apache Combined, Nginx, JSON, and auto-detected logs ([`app/parser/`](app/parser)); tails live log files continuously using `asyncio.to_thread()` with persistent byte-offset tracking and a `threading.Lock`.
- **SOC Web Dashboard (React 19 + TypeScript):**
  - **Dashboard:** KPIs (Critical/High/Medium/Low, Open/Resolved, Today's Incidents), severity distribution, and live activity feed.
  - **Incident Explorer:** Paginated search, filtering by severity/status/attack type, sorting, and raw-log inspection drawer.
  - **Live Monitoring:** Real-time stream status, raw log tail viewer, start/stop controls, and one-click **Simulate Attack** testing.
  - **MITRE ATT&CK Matrix:** Interactive tactic/technique coverage matrix, observed counts, critical alerts, and technique details drawer.
  - **Threat Intelligence:** Top attacker IPs, risk scores, IOC intelligence table, and distribution charts.
  - **Notifications Center:** Severity metrics, read/unread filtering, and bulk mark-as-read actions.
  - **AI Copilot:** Persistent multi-turn incident triage conversations powered by local Ollama (`qwen2.5:7b`).
- **Textual Terminal UI & Desktop Mode:** Includes a terminal dashboard ([`app/dashboard/dashboard.py`](app/dashboard/dashboard.py)) and a Windows desktop wrapper ([`launcher.py`](launcher.py)) using Edge WebView2 (`pywebview`) with automatic browser fallback.

---

## Detection Coverage & MITRE ATT&CK Mapping

### 1. Core Pipeline Rules ([`app/detectors/rules.json`](app/detectors/rules.json) & [`mitre_mapping.json`](app/threat_intelligence/mitre_mapping.json))

| Rule ID | Threat Name | Severity | MITRE Technique | Tactic |
| :--- | :--- | :--- | :--- | :--- |
| `SQLI001` | SQL Injection | `HIGH` | `T1190` — Exploit Public-Facing Application | Initial Access |
| `XSS001` | Cross-Site Scripting (XSS) | `MEDIUM` | `T1189` — Drive-by Compromise | Initial Access |
| `PATH001` | Path Traversal | `HIGH` | `T1006` — Direct Volume Access | Collection |
| `CMDI001` | Command Injection | `CRITICAL` | `T1059` — Command and Scripting Interpreter | Execution |
| `SENSITIVE001` | Sensitive File Access | `HIGH` | `T1005` — Data from Local System | Collection |

### 2. Backend Streaming Rules ([`backend/app/services/detection_engine.py`](backend/app/services/detection_engine.py))

| Rule ID | Detection | Severity | MITRE Technique | Tactic |
| :--- | :--- | :--- | :--- | :--- |
| `RULE-001` | Repeated SSH failed login (5+ in 5 min) | `High` | `T1110` — Brute Force | Credential Access |
| `RULE-002` | Successful login after repeated failures | `Critical` | `T1078` — Valid Accounts | Initial Access |
| `RULE-003` | Suspicious PowerShell execution | `High` | `T1059.001` — PowerShell | Execution |
| `RULE-004` | SQL injection pattern | `High` | `T1190` — Exploit Public-Facing Application | Initial Access |
| `RULE-005` | Path traversal pattern | `High` | `T1190` — Exploit Public-Facing Application | Initial Access |
| `RULE-006` | Command injection pattern | `Critical` | `T1059.004` — Unix Shell | Execution |
| `RULE-007` | Suspicious privilege escalation (`www-data` `sudo`) | `Critical` | `T1548.003` — Sudo and Sudo Caching | Privilege Escalation |
| `RULE-008` | SMB access to `ADMIN$` share | `High` | `T1021.002` — SMB/Windows Admin Shares | Lateral Movement |
| `RULE-009` | High-privilege login from external IP | `High` | `T1078` — Valid Accounts | Initial Access |
| `RULE-010` | Sensitive endpoint probing (`/.env`, `/.git/config`, etc.) | `Medium` | `T1083` — File and Directory Discovery | Discovery |

---

## Security & Reliability Design

- **Prompt-Injection Defense ([`ai_service.py`](backend/app/services/ai_service.py)):** Log evidence is truncated at 2,000 characters and wrapped inside explicit `--- START/END OF UNTRUSTED EVIDENCE ---` delimiters with system instructions forbidding execution of log-embedded commands, validated via Pydantic (`AIStructuredContent`) with safe JSON fallback.
- **SQLite Concurrency ([`session.py`](backend/app/database/session.py)):** Configured with `PRAGMA journal_mode=WAL`, `PRAGMA synchronous=NORMAL`, and `busy_timeout=30000` to prevent lock contention between live log ingestion and API requests.
- **Thread-Safe Offset Tailing:** `LogCollector` uses a `threading.Lock` around file seeking and `.offset` persistence, while `ContinuousLogMonitor` offloads blocking I/O via `asyncio.to_thread()`.
- **Localhost Binding:** The desktop launcher binds FastAPI strictly to `127.0.0.1:8000` and routes frozen runtime logs to `%APPDATA%\LogHawk AI\logs` to avoid `Program Files` permission errors.

---

## Download & Quick Start (Users)

### Prerequisites
- **Python 3.10+**
- **Node.js 18+ & npm** (to build the React frontend)
- *(Optional)* **Ollama** with `qwen2.5:7b` for AI Copilot triage

### Step 1 — Download the Repository

**Using Git:**
```bash
git clone https://github.com/sanskar1926/LogHawk-AI.git
cd LogHawk-AI
```
*(Or click **Code → Download ZIP** on GitHub, extract the folder, and open a terminal inside `LogHawk-AI`.)*

### Step 2 — Configure Environment & Install Python Dependencies

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
.\scripts\setup.ps1
```

**Linux / macOS:**
```bash
cp .env.example .env
bash scripts/setup.sh
```

### Step 3 — Build the Frontend

```bash
cd frontend
npm install
npm run build
cd ..
```

### Step 4 — Start LogHawk AI

**Run the Web Dashboard & API:**
```powershell
# Windows
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```
```bash
# Linux / macOS
.venv/bin/python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```
Open **`http://127.0.0.1:8000`** in your browser (interactive OpenAPI docs available at `http://127.0.0.1:8000/docs`).

**Generate Simulated Attacks to Watch Live Detection:**
- Click **Simulate Attack** inside the Dashboard or **Live Monitoring** page, **or** run:
  ```bash
  python tools/generate_logs.py
  ```

**Run the Core CLI Demo or Textual TUI:**
```bash
python main.py
```

---

## Optional: Enable Local AI Copilot (Ollama)

LogHawk AI runs normally in **Standard SIEM Mode** without Ollama. To enable local AI incident analysis:

1. Install [Ollama](https://ollama.com/).
2. Pull the default model and start the local server:
   ```bash
   ollama pull qwen2.5:7b
   ollama serve
   ```
3. Check `http://127.0.0.1:8000/api/v1/investigation/status` or open **AI Copilot** in the UI — it connects automatically to `http://127.0.0.1:11434`.

---

## Building the Windows Desktop App & Installer

To package LogHawk AI into a standalone Windows executable (`dist\LogHawk AI\LogHawk AI.exe`) and Inno Setup installer:

1. Build the frontend first (`cd frontend && npm run build`).
2. Run PyInstaller using [`launcher.spec`](launcher.spec):
   ```powershell
   .\.venv\Scripts\python.exe -m PyInstaller launcher.spec --noconfirm
   ```
3. *(Optional)* Compile [`installer.iss`](installer.iss) using Inno Setup 6 to produce `dist\LogHawk_AI_Installer.exe`.

---

## REST API Overview

| Method & Path | Description |
| :--- | :--- |
| `GET /health` | Service health and version check |
| `GET /api/v1/dashboard` | Aggregated KPIs and severity counts |
| `GET /api/v1/incidents` | Paginated, searchable, filterable incident list |
| `GET /api/v1/incidents/{id}` | Detailed incident metadata, timeline, and raw log |
| `GET /api/v1/live-monitoring/` | Stream status, recent alerts, and live distributions |
| `POST /api/v1/live-monitoring/start` / `stop` | Control background continuous log monitor |
| `GET /api/v1/live-monitoring/raw-logs` | Tail recent raw lines from `server.log` |
| `POST /api/v1/live-monitoring/simulate-attack` | Inject sample attack wave and trigger detection |
| `GET /api/v1/mitre` & `/techniques/{id}` | MITRE ATT&CK matrix, coverage, and technique details |
| `GET /api/v1/threat-intel` | Top attacker profiles, risk scores, IOCs, and distribution |
| `GET/PATCH /api/v1/notifications/*` | Alert notifications list, details, and mark-as-read |
| `GET/POST/DELETE /api/v1/investigation/*` | Ollama status, AI conversations, and incident analysis |

---

## Testing & Verification

Run all **71** unit & integration tests (core pipeline + backend API/AI/ingestion/offset tracking):
```bash
pytest -v tests backend/tests
```

Run frontend lint (`oxlint`) and TypeScript + Vite production build:
```bash
cd frontend
npm run lint
npm run build
```

---

## Research-to-Production Roadmap

Planned next milestones aligned with the research paper:
- **RAG & Vector Embeddings:** Ground LLM triage against indexed MITRE ATT&CK / NIST playbooks.
- **Confidence Thresholding (`>= 0.7`):** Surface low-confidence AI summaries explicitly for analyst verification.
- **Analyst Triage Mutations:** `PATCH /api/v1/incidents/{id}` to resolve or mark false positives from the UI.
- **Unified Rule Engine & Backend Settings:** Consolidate `app/detectors/` and `backend/app/services/detection_engine.py`, and persist Settings via backend API.
- **Empirical Benchmarking:** Measure MTTR reduction, TTP mapping accuracy, and hallucination rates on labeled datasets.

---

## Author & License

- **Creator & Copyright Holder:** Sanskar Shinde *(BSc in Cybersecurity & Digital Science, MAEER MIT Arts, Commerce & Science College — independently built from scratch)*
- **License:** [MIT](LICENSE) — `Copyright (c) 2026 Sanskar Shinde` *(all rights and license held solely by the author)*
