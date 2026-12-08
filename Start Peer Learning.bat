@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install Node.js 22.13 or newer, then try again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing project dependencies...
  call npm install
  if errorlevel 1 (
    echo Dependency installation failed.
    pause
    exit /b 1
  )
)

start "Peer Learning server" /D "%~dp0" cmd /k "npm run dev:legacy"

echo Starting Peer Learning. The site will open in a few seconds.
timeout /t 5 /nobreak >nul
start "" http://localhost:5173
