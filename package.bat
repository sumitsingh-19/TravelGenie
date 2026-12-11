@echo off
setlocal enabledelayedexpansion
title Packaging TravelGenie
echo ========================================================
echo               Packaging TravelGenie Project
echo ========================================================
echo.

:: Resolve directory paths
set "BASE_DIR=%~dp0"
pushd "%BASE_DIR%.."
set "ROOT_DIR=%CD%"
popd

echo [1/3] Building frontend production bundle...
if exist "%BASE_DIR%client\package.json" (
    pushd "%BASE_DIR%client"
    call npm run build
    popd
)

echo.
echo [2/3] Creating clean codebase shareable ZIP...
if exist "%ROOT_DIR%\TravelGenie-Shareable.zip" del /f /q "%ROOT_DIR%\TravelGenie-Shareable.zip"
pushd "%BASE_DIR%"
tar -a -c -f "%ROOT_DIR%\TravelGenie-Shareable.zip" --exclude="node_modules" --exclude="dist" --exclude=".git" *
popd

if exist "%ROOT_DIR%\TG Documentation\TG 1.0\TravelGenie" (
    copy /y "%ROOT_DIR%\TravelGenie-Shareable.zip" "%ROOT_DIR%\TG Documentation\TG 1.0\TravelGenie\TravelGenie-Shareable.zip" >nul
)

echo.
echo [3/3] Creating complete project archive (Code + Documentation)...
if exist "%ROOT_DIR%\TravelGenie_Project.zip" del /f /q "%ROOT_DIR%\TravelGenie_Project.zip"
pushd "%ROOT_DIR%"
tar -a -c -f "TravelGenie_Project.zip" --exclude="node_modules" --exclude=".git" --exclude="TG 1.0" --exclude="*.png" --exclude="*.zip" TravelGenie "TG Documentation" generate_*.py *.txt
copy /y "TravelGenie_Project.zip" "%USERPROFILE%\Desktop\TravelGenie.zip" >nul
popd

echo.
echo ========================================================
echo   Packaging Complete!
echo.
echo   1. Codebase Shareable ZIP:
echo      %ROOT_DIR%\TravelGenie-Shareable.zip
echo.
echo   2. Complete Project Archive:
echo      %ROOT_DIR%\TravelGenie_Project.zip
echo      %USERPROFILE%\Desktop\TravelGenie.zip
echo ========================================================
echo.
pause
