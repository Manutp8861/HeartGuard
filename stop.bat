@echo off
echo ========================================
echo   HeartGuard - Stopping All Services
echo ========================================

echo.
echo Stopping Backend (Node.js on port 4000)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :4000') do taskkill /F /PID %%a 2>nul

echo Stopping ML Service (Python on port 8001)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8001') do taskkill /F /PID %%a 2>nul

echo Stopping Frontend (Vite on port 5173)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173') do taskkill /F /PID %%a 2>nul

echo.
echo ========================================
echo   All services stopped!
echo ========================================
echo.
pause
