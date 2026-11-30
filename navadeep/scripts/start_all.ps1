Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "   AIOps Sentinel: Kubernetes Anomaly Detection Framework" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir

Write-Host "[1/2] Starting Python AIOps Machine Learning Engine on http://localhost:8000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$RootDir\aiops_backend'; python -m uvicorn app:app --host 0.0.0.0 --port 8000 --reload"

Write-Host "[2/2] Starting Vite React Web Dashboard on http://localhost:5173..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$RootDir\project'; npm run dev"

Write-Host ""
Write-Host "Services started!" -ForegroundColor Yellow
Write-Host "  -> Web Dashboard:   http://localhost:5173" -ForegroundColor White
Write-Host "  -> ML API Docs:     http://localhost:8000/docs" -ForegroundColor White
Write-Host "  -> Anomaly Injector: python scripts/inject_anomaly.py --help" -ForegroundColor White
Write-Host "======================================================================" -ForegroundColor Cyan
