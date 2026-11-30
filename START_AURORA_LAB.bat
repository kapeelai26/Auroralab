@echo off
cd /d "%~dp0"
title Aurora Lab
if not exist "package.json" (
  echo ERROR: package.json is missing. Please extract the complete Aurora_Lab folder.
  pause
  exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js is not installed. Install Node.js 18 or newer, then reopen this file.
  pause
  exit /b 1
)
if not exist "node_modules" (
  echo Installing Aurora Lab dependencies for the first run...
  call npm install
  if errorlevel 1 (
    echo Dependency installation failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)
echo Starting Aurora Lab...
call npm start
pause
