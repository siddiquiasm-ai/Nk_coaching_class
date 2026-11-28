@echo off
title N,K_Coaching_Class - Public Share Link (Cloudflare Tunnel)
cd /d "%~dp0"
echo Ensuring website server is running on port 3456...
powershell -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 3456 -State Listen -ErrorAction SilentlyContinue)) { Start-Process -FilePath 'node' -ArgumentList 'server.js' -WorkingDirectory '%~dp0' -WindowStyle Minimized }"
timeout /t 2 /nobreak >nul
echo.
echo Opening public HTTPS link for your friends and students...
echo Copy the https://....trycloudflare.com URL printed below (keep this window open while sharing):
echo.
"%~dp0cloudflared.exe" tunnel --url http://127.0.0.1:3456
pause
