import sys
import os
import traceback

print(f"Python: {sys.version}")
print(f"Frozen: {getattr(sys, 'frozen', False)}")
print(f"_MEIPASS: {getattr(sys, '_MEIPASS', 'N/A')}")
print(f"sys.executable: {sys.executable}")
print(f"CWD: {os.getcwd()}")

steps = [
    ("import time", "time"),
    ("import socket", "socket"),
    ("import threading", "threading"),
    ("import subprocess", "subprocess"),
    ("import urllib", "urllib"),
    ("import urllib.request", "urllib.request"),
    ("import urllib.error", "urllib.error"),
    ("import urllib.parse", "urllib.parse"),
    ("import json", "json"),
    ("import ctypes", "ctypes"),
    ("import winreg", "winreg"),
    ("import uvicorn", "uvicorn"),
    ("import webview", "webview"),
]

all_ok = True
for name, mod in steps:
    try:
        __import__(mod)
        print(f"  OK: {name}")
    except Exception:
        print(f"  FAIL: {name}")
        traceback.print_exc()
        all_ok = False

# Test backend import separately
print("\n--- Testing backend import ---")
try:
    from backend.app.main import app
    print("  OK: from backend.app.main import app")
except Exception:
    print("  FAIL: from backend.app.main import app")
    traceback.print_exc()
    all_ok = False

if all_ok:
    print("\nAll imports succeeded.")
else:
    print("\nSome imports failed - see above.")
    sys.exit(1)
