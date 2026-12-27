@echo off
setlocal
title CR7 - The Ronaldo Archive
cd /d "%~dp0"
where node.exe >nul 2>&1
if not errorlevel 1 (
  node scripts\serve.js --open
  if not errorlevel 1 exit /b 0
)
where py.exe >nul 2>&1
if not errorlevel 1 (
  py -3 scripts\preview.py --open
  if not errorlevel 1 exit /b 0
)
where python.exe >nul 2>&1
if not errorlevel 1 (
  python scripts\preview.py --open
  if not errorlevel 1 exit /b 0
)
echo.
echo Could not start the site. Install Node.js LTS from https://nodejs.org/
echo Then reopen Start-Windows.cmd or run npm start from this folder.
pause
