@echo off
title LogHawk AI - Live Attack Simulation
echo ========================================================
echo   LogHawk AI - Real-time Attack Simulation Engine
echo ========================================================
echo.
echo Select simulation mode:
echo   [1] Trigger 1 Attack Wave (10 attacks) - Quick Test
echo   [2] Start Continuous Live Attack Stream - For Live Demo
echo.
set /p choice="Enter choice [1 or 2, default is 1]: "

if "%choice%"=="2" (
    echo.
    echo Starting continuous attack stream (Press Ctrl+C to stop)...
    echo.
    "%~dp0.venv\Scripts\python.exe" "%~dp0tools\generate_logs.py" --continuous
) else (
    echo.
    echo Triggering single attack wave...
    echo.
    "%~dp0.venv\Scripts\python.exe" "%~dp0tools\generate_logs.py"
    echo.
    echo ========================================================
    echo   Attack wave injected! Check LogHawk AI in real-time.
    echo ========================================================
    pause
)

