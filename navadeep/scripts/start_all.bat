@echo off
echo ======================================================================
echo    AIOps Sentinel: Kubernetes Anomaly Detection Framework
echo ======================================================================
echo.

echo [1/3] Starting Python AIOps Machine Learning Engine on port 8000...
start "AIOps Backend (FastAPI + Isolation Forest)" cmd /k "cd ..\aiops_backend && python -m uvicorn app:app --host 0.0.0.0 --port 8000 --reload"

echo [2/3] Starting Vite React Web Dashboard on port 5173...
start "AIOps Web Dashboard (React + Vite)" cmd /k "cd ..\project && npm run dev"

echo.
echo ======================================================================
echo    All services are launching!
echo    - Web Dashboard:     http://localhost:5173
echo    - Python API Docs:   http://localhost:8000/docs
echo    - Telemetry Stream:  http://localhost:8000/api/telemetry/live
echo ======================================================================
echo.
pause
