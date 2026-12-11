@echo off
title TravelGenie Server Stopper
echo ========================================================
echo             Stopping TravelGenie Servers
echo ========================================================
echo.
echo Stopping any active processes on port 5000 (Backend)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000') do taskkill /f /pid %%a >nul 2>&1

echo Stopping any active processes on port 5173 (Frontend)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173') do taskkill /f /pid %%a >nul 2>&1

echo.
echo ========================================================
echo   TravelGenie servers stopped successfully!
echo ========================================================
echo.
timeout /t 3
