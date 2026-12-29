@echo off
rem Start the MetroScope website locally on Windows.
cd /d "%~dp0"
where node >nul 2>nul
if not errorlevel 1 (
  node scripts/preview.cjs
  pause
  exit /b
)
where py >nul 2>nul
if not errorlevel 1 (
  start "" http://127.0.0.1:8173/
  py -m http.server 8173 --bind 127.0.0.1
  exit /b
)
start "" index.html
