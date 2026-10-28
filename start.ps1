# TaskOS Full-Stack Launcher (PowerShell)
# Launches both the FastAPI backend and the Vite frontend

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "   Starting TaskOS Full-Stack Platform   " -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
if (-not $ScriptDir) { $ScriptDir = Get-Location }

# 1. Resolve Python executable (prefer installed Python 3.13 over WindowsApps stub)
$PythonCmd = "python"
if (Test-Path "$env:LOCALAPPDATA\Programs\Python\Python313\python.exe") {
    $PythonCmd = "$env:LOCALAPPDATA\Programs\Python\Python313\python.exe"
}

# 2. Start FastAPI backend in a separate terminal window
Write-Host "Starting FastAPI Backend on http://localhost:8000 ..." -ForegroundColor Green
$BackendCmd = "cd '$ScriptDir\backend'; & '$PythonCmd' -m pip install -r requirements.txt; & '$PythonCmd' -m uvicorn main:app --reload --port 8000"
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $BackendCmd

# 3. Wait 2 seconds for backend to initialize
Start-Sleep -Seconds 2

# 4. Start Vite frontend in the current terminal window
Write-Host "Starting Vite Frontend on http://localhost:5173 ..." -ForegroundColor Yellow
Set-Location "$ScriptDir\frontend"
npm.cmd run dev

