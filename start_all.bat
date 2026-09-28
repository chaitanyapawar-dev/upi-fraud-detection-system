@echo off
echo ========================================================
echo   Starting UPI Fraud Detection System (Backend + UI)
echo ========================================================

echo [1/2] Starting FastAPI Backend on http://localhost:8000 ...
start "UPI Backend API" cmd /k "cd backend && venv\Scripts\activate && uvicorn src.api.main:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 3 /nobreak >nul

echo [2/2] Starting React Frontend on http://localhost:5173 ...
start "UPI Frontend Dashboard" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo  System is running!
echo  - Frontend Dashboard: http://localhost:5173
echo  - Backend API:        http://localhost:8000
echo  - API Docs (Swagger): http://localhost:8000/docs
echo ========================================================
pause
