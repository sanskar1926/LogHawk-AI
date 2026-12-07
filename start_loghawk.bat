@echo off
title LogHawk AI Launcher
echo ========================================================
echo   Starting LogHawk AI Platform
echo ========================================================
echo.
echo [1/2] Checking Local AI (Ollama + Qwen 2.5 7B)...
set OLLAMA_EXE=%LOCALAPPDATA%\Programs\Ollama\ollama.exe
if not defined OLLAMA_MODELS if exist "D:\ollama" set OLLAMA_MODELS=D:\ollama

curl -s -m 2 http://127.0.0.1:11434/api/tags >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    if exist "%OLLAMA_EXE%" (
        echo Starting background Ollama engine...
        start "" /min "%OLLAMA_EXE%" serve
        ping -n 3 127.0.0.1 >nul
    ) else (
        echo Ollama not detected. Starting in Standard SIEM Mode...
    )
) else (
    echo Ollama service is already active.
)

echo [2/3] Launching LogHawk AI Desktop Application...
taskkill /F /IM "LogHawk AI.exe" 2>nul
if exist "%~dp0dist\LogHawk AI\LogHawk AI.exe" (
    start "" "%~dp0dist\LogHawk AI\LogHawk AI.exe"
) else (
    start "" "%~dp0.venv\Scripts\python.exe" "%~dp0launcher.py"
)

echo [3/3] Opening LogHawk AI Dashboard in browser...
ping -n 3 127.0.0.1 >nul
start http://127.0.0.1:8000/

echo.
echo ========================================================
echo   LogHawk AI is ready!
echo   Application URL: http://127.0.0.1:8000
echo ========================================================

