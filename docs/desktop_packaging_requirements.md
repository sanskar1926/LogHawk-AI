# LogHawk AI - Final Desktop Packaging Requirements

## Overview
The final LogHawk AI product must be packaged as a seamless, standalone Windows desktop application (`LogHawk AI.exe`). The end-user must not be required to manually start backend services, web servers, log monitors, or AI processes. 

## Final User Experience
1. User double-clicks `LogHawk AI.exe`.
2. The Startup Manager initializes application configuration.
3. Validates required directories and SQLite database.
4. Programmatically starts and verifies the FastAPI backend.
5. Programmatically starts and verifies the Continuous Log Monitor service.
6. Detects Ollama installation (`http://127.0.0.1:11434`), starts Ollama if necessary, and verifies the local Qwen model (`qwen2.5:7b` in `D:\ollama`).
7. Once internal services report healthy, the desktop GUI (React) is launched.
8. Background services remain running transparently while the application is open.

## Architecture
The application will use a single desktop launcher/process supervisor model:
- **Wrapper Technology**: Tauri, Electron, or an equivalent lightweight Windows desktop wrapper.
- **Process Supervisor**: A central manager that owns and tracks child processes (FastAPI, Log Collector, Ollama, UI).
- **Graceful Shutdown**: The launcher must cleanly stop owned background processes (backend, collector) upon exit without blindly killing unrelated system processes.
- **Single Instance**: The launcher must detect existing instances to prevent duplicate bindings to the backend port.

## Error Handling & First-Run
- **Critical Failures**: If the backend or database fails to load, present a clear startup diagnostic screen. Do not silently close.
- **Non-Critical Failures**: If Ollama or the local AI model is missing, mark AI as unavailable but allow core SIEM functionality to proceed.
- **First-Run Checks**: Present a setup screen instead of crashing if required assets are missing.

## Security & Configuration
- **No Developer Commands**: Users will never run `uvicorn`, `npm`, `python`, or set environment variables manually.
- **No Hardcoded Secrets**: Configuration must use a manageable, packaged `.env` or config file architecture.
- **Local Binding**: FastAPI and internal services should strictly bind to `127.0.0.1` unless explicitly requested.
- **Safe Command Execution**: The process supervisor must not execute arbitrary commands derived from log data or AI responses. 
- **Separation of Data**: Packaged binary files must remain separate from user application data (e.g., `Program Files/LogHawk AI` vs. `%AppData%/LogHawk AI/database`).

*Note: This document serves as the architectural constraint guiding current development. Actual packaging implementation is deferred until explicitly requested.*
