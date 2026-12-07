import os
import sys

# Resolve log directory (writable AppData location when frozen, project folder in dev)
_exe_dir = os.path.dirname(os.path.abspath(sys.executable if getattr(sys, 'frozen', False) else __file__))
if getattr(sys, 'frozen', False):
    _log_dir = os.path.join(os.environ.get("APPDATA", _exe_dir), "LogHawk AI", "logs")
else:
    _log_dir = _exe_dir
os.makedirs(_log_dir, exist_ok=True)
sys.stdout = open(os.path.join(_log_dir, "launcher_stdout.log"), "w", buffering=1)
sys.stderr = open(os.path.join(_log_dir, "launcher_stderr.log"), "w", buffering=1)

import time
import socket
import threading
import subprocess
import urllib.request
import urllib.error
import uvicorn
import subprocess
import json
import webview
from backend.app.main import app

OLLAMA_PATH = os.path.expandvars(r"%LOCALAPPDATA%\Programs\Ollama\ollama.exe")
OLLAMA_MODELS_DIR = os.environ.get("OLLAMA_MODELS") or (r"D:\ollama" if os.path.isdir(r"D:\ollama") else "")

import ctypes
import winreg

# Single Instance Lock for Windows
def get_lock(process_name):
    kernel32 = ctypes.windll.kernel32
    mutex = kernel32.CreateMutexW(None, False, process_name)
    last_error = kernel32.GetLastError()
    if last_error == 183: # ERROR_ALREADY_EXISTS
        return False
    # Keep a reference so it's not garbage collected
    get_lock._mutex = mutex
    return True

# ---------------------------------------------------------------------------
# WebView2 Runtime detection (official Microsoft client ID)
# ---------------------------------------------------------------------------
WEBVIEW2_CLIENT_ID = "{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"

def _read_pv_from_key(root, sub_key):
    """Return the 'pv' version string or None if key/value missing."""
    try:
        with winreg.OpenKey(root, sub_key, 0, winreg.KEY_READ) as key:
            pv, _ = winreg.QueryValueEx(key, "pv")
            return pv
    except OSError:
        return None

def is_webview2_available() -> bool:
    """Check both HKLM (WOW64) and HKCU for a valid WebView2 version.
    Returns True only when a non‑zero version string is found.
    """
    # 64‑bit HKLM path (WOW6432Node)
    hk_lm_path = f"SOFTWARE\\WOW6432Node\\Microsoft\\EdgeUpdate\\Clients\\{WEBVIEW2_CLIENT_ID}"
    pv = _read_pv_from_key(winreg.HKEY_LOCAL_MACHINE, hk_lm_path)
    if pv and pv != "0.0.0.0":
        return True
    # HKCU path (user‑specific install)
    hk_cu_path = f"Software\\Microsoft\\EdgeUpdate\\Clients\\{WEBVIEW2_CLIENT_ID}"
    pv = _read_pv_from_key(winreg.HKEY_CURRENT_USER, hk_cu_path)
    if pv and pv != "0.0.0.0":
        return True
    return False

# The JS API exposed to startup.html
class Api:
    def __init__(self):
        self.window = None

    def set_window(self, window):
        self.window = window

def run_fastapi():
    # Uvicorn run blocking in thread
    # We must restrict to 127.0.0.1 for security
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="error")

def check_url(url):
    try:
        urllib.request.urlopen(url, timeout=2)
        return True
    except:
        return False

def startup_sequence(window, api):
    api.set_window(window)
    
    def update_ui(step, status, message):
        if os.environ.get("HEADLESS_TEST") == "1":
            print(f"[{step}] {status}: {message}")
            return
        try:
            window.evaluate_js(f"updateStep('{step}', '{status}', '{message}')")
        except Exception as e:
            print(f"UI update failed: {e}")

    # Step 1: Env/Config
    update_ui("env", "running", "Initializing directories...")
    time.sleep(0.5)
    update_ui("env", "done", "Directories initialized.")

    # Step 2: Database
    update_ui("db", "running", "Checking database...")
    # It gets checked automatically on backend startup
    time.sleep(0.5)
    update_ui("db", "done", "Database ready.")

    # Step 3: Ollama
    update_ui("ollama", "running", "Detecting Ollama service...")
    ollama_running = check_url("http://127.0.0.1:11434/")
    ollama_process = None
    
    if ollama_running:
        update_ui("ollama", "done", "Ollama is already running.")
    else:
        if os.path.exists(OLLAMA_PATH):
            update_ui("ollama", "running", "Starting local Ollama...")
            env = os.environ.copy()
            if OLLAMA_MODELS_DIR:
                env["OLLAMA_MODELS"] = OLLAMA_MODELS_DIR
            try:
                creationflags = subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0
                ollama_process = subprocess.Popen([OLLAMA_PATH, "serve"], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=creationflags)
                # Wait for ollama to start
                for _ in range(15):
                    if check_url("http://127.0.0.1:11434/"):
                        ollama_running = True
                        break
                    time.sleep(1)
                
                if ollama_running:
                    update_ui("ollama", "done", "Ollama started.")
                else:
                    update_ui("ollama", "error", "Failed to start Ollama.")
            except Exception as e:
                update_ui("ollama", "error", f"Error starting Ollama: {e}")
        else:
            update_ui("ollama", "warning", "Ollama not installed. AI features disabled.")

    # Step 4: Qwen Model
    update_ui("qwen", "running", "Checking local Qwen model...")
    if ollama_running:
        try:
            req = urllib.request.Request("http://127.0.0.1:11434/api/tags")
            response = urllib.request.urlopen(req, timeout=5)
            import json
            data = json.loads(response.read().decode())
            models = [m["name"] for m in data.get("models", [])]
            if "qwen2.5:7b" in models:
                update_ui("qwen", "done", "Qwen 2.5 7B verified.")
            else:
                update_ui("qwen", "warning", "Qwen 2.5 7B not found. AI unavailable.")
        except Exception:
            update_ui("qwen", "error", "Failed to check models.")
    else:
        update_ui("qwen", "error", "Skipped: Ollama is not running.")

    # Step 5: Backend
    update_ui("backend", "running", "Starting FastAPI backend...")
    fastapi_thread = threading.Thread(target=run_fastapi, daemon=True)
    fastapi_thread.start()

    # Wait for FastAPI
    backend_ready = False
    for _ in range(30):
        if check_url("http://127.0.0.1:8000/health"):
            backend_ready = True
            break
        time.sleep(1)
        
    if backend_ready:
        update_ui("backend", "done", "Backend is ready.")
        update_ui("monitor", "done", "Log Monitor started automatically.")
        time.sleep(1)
        # Load main app via JS navigation to avoid UI thread restrictions
        window.evaluate_js("window.location.href='http://127.0.0.1:8000/'")
    else:
        update_ui("backend", "error", "Critical Failure: Backend failed to start.")

    return ollama_process

if __name__ == '__main__':
    try:
        import traceback
        if not get_lock('loghawk_ai_instance'):
            sys.exit("LogHawk AI is already running.")

        # Disable system argv to avoid uvicorn conflicts
        sys.argv = [sys.argv[0]]

        # Step 1: Start FastAPI backend immediately
        print("Starting FastAPI backend...")
        fastapi_thread = threading.Thread(target=run_fastapi, daemon=True)
        fastapi_thread.start()

        # Step 2: Check/start Ollama in parallel
        ollama_running = check_url("http://127.0.0.1:11434/")
        ollama_process = None
        if not ollama_running and os.path.exists(OLLAMA_PATH):
            env = os.environ.copy()
            if OLLAMA_MODELS_DIR:
                env["OLLAMA_MODELS"] = OLLAMA_MODELS_DIR
            try:
                creationflags = subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0
                ollama_process = subprocess.Popen([OLLAMA_PATH, "serve"], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=creationflags)
                for _ in range(10):
                    if check_url("http://127.0.0.1:11434/"):
                        ollama_running = True
                        break
                    time.sleep(0.5)
            except Exception:
                pass

        # Step 3: Wait for FastAPI backend ready
        for _ in range(30):
            if check_url("http://127.0.0.1:8000/health"):
                print("Backend ready at http://127.0.0.1:8000")
                break
            time.sleep(0.5)

        def on_closing():
            if ollama_process:
                try:
                    subprocess.run(["taskkill", "/F", "/T", "/PID", str(ollama_process.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                except Exception:
                    try:
                        ollama_process.terminate()
                    except Exception:
                        pass

        if os.environ.get("HEADLESS_TEST") == "1":
            print("Running in headless test mode...")
            while True:
                time.sleep(1)
        else:
            # Step 4: Open desktop application window using Edge Chromium
            try:
                window = webview.create_window(
                    'LogHawk AI',
                    url='http://127.0.0.1:8000/',
                    width=1280,
                    height=800,
                    min_size=(800, 600),
                )
                window.events.closing += on_closing
                webview.start(gui='edgechromium')
            except Exception as gui_err:
                print(f"GUI window initialization notice: {gui_err}. Running in system browser...")
                import webbrowser
                webbrowser.open("http://127.0.0.1:8000/")
                while True:
                    time.sleep(1)
    except Exception as e:
        with open(os.path.join(_log_dir, "launcher_error.log"), "w") as f:
            f.write(traceback.format_exc())
