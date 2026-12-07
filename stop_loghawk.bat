@echo off
title Stop LogHawk AI
echo ========================================================
echo   Stopping LogHawk AI Services...
echo ========================================================
echo.
taskkill /F /IM "LogHawk AI.exe" 2>nul
taskkill /F /IM "msedgewebview2.exe" 2>nul
taskkill /F /IM "ollama.exe" 2>nul
taskkill /F /IM "llama-server.exe" 2>nul
echo All LogHawk AI and Ollama background processes stopped.
echo.
pause
