@echo off
title TravelGenie Launcher
echo ========================================================
echo               Launching TravelGenie
echo ========================================================
echo.
echo [1/2] Starting Backend Server on port 5000...
start "TravelGenie Backend (Port 5000)" cmd /k "cd server && npm run dev"

echo [2/2] Starting Frontend Vite App on port 5173...
start "TravelGenie Frontend (Port 5173)" cmd /k "cd client && npm run dev"

echo.
echo ========================================================
echo  Both servers have been launched in separate terminals!
echo   - Backend:  http://localhost:5000
echo   - Frontend: http://localhost:5173
echo ========================================================
echo.
echo Opening TravelGenie in your default browser in 3 seconds...
timeout /t 3 >nul
start http://localhost:5173
