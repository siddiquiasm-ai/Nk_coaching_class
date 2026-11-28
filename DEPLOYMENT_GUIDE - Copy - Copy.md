# N,K_Coaching_Class BY = Nasreen Miss — Deployment & Usage Guide

## 1. Starting Locally (1-Click)
Double-click **`Start_NK_Coaching_Website.bat`** inside `nk-notes-platform\`.
It starts the hardened Node server on port `3456` (if not already running) and opens **`http://127.0.0.1:3456`** in your browser.

## 2. Admin Access & Security
- Click **Upload Notes** (top-right) to open the Admin Lock gate.
- Password: **`8767638037`**
- Features protecting your platform:
  - Server-side salted `scrypt` verification (`crypto.timingSafeEqual`) — zero passcodes in HTML/JS.
  - 5 wrong password tries trigger a 15-minute IP rate-limit lockout.
  - Signed `HttpOnly; SameSite=Strict` cookie + per-session `X-CSRF-Token`.
  - PDF uploads require valid `%PDF-` file header bytes (`<= 25 MB`).

## 3. Sharing with Students Online (Free / 24x7 Options)
- **Quick Live Share from Your PC (Cloudflare Tunnel)**:
  ```powershell
  cloudflared tunnel --url http://127.0.0.1:3456
  ```
  Share the generated `https://*.trycloudflare.com` HTTPS URL with students on WhatsApp.
- **24/7 Cloud Hosting (Render / Railway)**:
  1. Push `nk-notes-platform/` to a private repository.
  2. Set the host start command to `node server.js` and mount persistent disk for `/app/uploads` & `/app/data`.
  3. Generate your `NK_ADMIN_HASH` once cleanly via:
     ```powershell
     node -e "const c=require('crypto'); console.log(c.scryptSync('8767638037','nk_nasreen_miss_salt_v2_2026',64).toString('hex'))"
     ```
     and set it as environment variable `NK_ADMIN_HASH` on the hosting provider.
