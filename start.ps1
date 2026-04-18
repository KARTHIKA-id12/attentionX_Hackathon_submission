Write-Host "Starting AttentionX development environment..." -ForegroundColor Cyan

# Check if Python is available
if (-not (Get-Command "python" -ErrorAction SilentlyContinue)) {
    Write-Host "python not found. Install Python 3.11+" -ForegroundColor Red
    exit 1
}

if (-not (Get-Command "npm" -ErrorAction SilentlyContinue)) {
    Write-Host "npm not found. Install Node.js 18+" -ForegroundColor Red
    exit 1
}

# Backend Setup
Write-Host "Setting up backend..." -ForegroundColor Cyan
Set-Location .\backend

if (-not (Test-Path ".env")) {
    Copy-Item .env.example .env
    Write-Host ".env created from template." -ForegroundColor Yellow
}

if (-not (Test-Path "venv")) {
    python -m venv venv
    Write-Host "Virtual environment created" -ForegroundColor Green
}

# Activate venv and install dependencies
. .\venv\Scripts\Activate.ps1
pip install -q -r requirements.txt
Write-Host "Backend dependencies installed" -ForegroundColor Green

# Start FastAPI in background job
$BackendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    . .\venv\Scripts\Activate.ps1
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload
}
Write-Host "Backend started on http://localhost:8000" -ForegroundColor Green

Set-Location ..

# Frontend Setup
Write-Host "Setting up frontend..." -ForegroundColor Cyan
Set-Location .\frontend

if (-not (Test-Path "node_modules")) {
    npm install --silent
    Write-Host "Frontend dependencies installed" -ForegroundColor Green
}

# Start React dev server in background job
$FrontendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    $env:PORT="3000"
    npm start
}
Write-Host "Frontend starting on http://localhost:3000" -ForegroundColor Green

Set-Location ..

Write-Host "`n======================================" -ForegroundColor Green
Write-Host "  AttentionX is running!" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
Write-Host "  Frontend : http://localhost:3000" -ForegroundColor Cyan
Write-Host "  API      : http://localhost:8000" -ForegroundColor Cyan
Write-Host "  API docs : http://localhost:8000/docs`n" -ForegroundColor Cyan
Write-Host "Use the browser to access the frontend." -ForegroundColor Yellow

# Wait loop so it stays running
try {
    while($true) { Start-Sleep -Seconds 1 }
} finally {
    Write-Host "Stopping servers..." -ForegroundColor Yellow
    Stop-Job $BackendJob
    Stop-Job $FrontendJob
    Remove-Job $BackendJob
    Remove-Job $FrontendJob
}
