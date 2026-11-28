@echo off
title N,K_Coaching_Class BY Nasreen Miss - Server Launcher
cd /d "%~dp0"
echo Starting N,K_Coaching_Class secure website server...
powershell -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 3456 -State Listen -ErrorAction SilentlyContinue)) { Start-Process -FilePath 'node' -ArgumentList 'server.js' -WorkingDirectory '%~dp0' -WindowStyle Minimized }"
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:3456"
echo Website opened at http://127.0.0.1:3456
exit /b 0
