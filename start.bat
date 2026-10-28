@echo off
title TaskOS Full-Stack Launcher
echo ==========================================
echo    Starting TaskOS Full-Stack Platform
echo ==========================================

:: 1. Start FastAPI backend in a separate terminal window
echo Starting FastAPI Backend on http://localhost:8000 ...
start "SemOS Backend API" cmd /k "cd /d %~dp0backend && (pip install -r requirements.txt) && (python -m uvicorn main:app --reload --port 8000 || py -m uvicorn main:app --reload --port 8000)"

:: 2. Wait 2 seconds for backend initialization
timeout /t 2 /nobreak >nul

:: 3. Start Vite frontend
echo Starting Vite Frontend on http://localhost:5173 ...
cd /d "%~dp0frontend"
npm.cmd run dev
