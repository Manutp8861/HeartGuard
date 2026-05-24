@echo off
echo ========================================
echo   HeartGuard - Starting All Services
echo ========================================

echo.
echo [1/3] Starting ML Service on port 8001...
start "ML Service" cmd /k "cd /d %~dp0ml-service && python -m uvicorn main:app --host 0.0.0.0 --port 8001"

echo Waiting for ML Service to start...
timeout /t 4 /nobreak >nul

echo.
echo [2/3] Starting Backend on port 4000...
start "Backend" cmd /k "cd /d %~dp0backend && npm start"

echo Waiting for Backend to start...
timeout /t 4 /nobreak >nul

echo.
echo [3/3] Starting Frontend on port 5173...
start "Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo Waiting for Frontend to start...
timeout /t 5 /nobreak >nul

echo.
echo ========================================
echo   All services started!
echo   Open: http://localhost:5173
echo ========================================

start "" "http://localhost:5173"

echo.
echo Press any key to exit this window...
pause >nul
