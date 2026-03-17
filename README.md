# 😈 Prank App — Caught You

A web-based prank with YES/NO interaction, camera access, and fake system alerts.

## Project Structure

```
prank-app/
├── index.html     # 3-screen layout (question / yes / caught)
├── style.css      # Full visual design — terminal/system-alert aesthetic
├── app.js         # All logic: camera, sound, confetti, analytics, dodge button
├── vercel.json    # Deployment config with security headers
└── README.md
```

## Features
- ✅ YES → confetti + success screen
- 🚨 NO → camera access + fake scanning progress
- 🔊 Web Audio API sound effects (no external files)
- 🎯 NO button dodges your cursor (3 times, then lets you click)
- 📊 Click analytics stored in localStorage
- 📷 Graceful camera error handling (denied / no camera / unsupported)
- 📱 Mobile responsive
- ⚡ Zero dependencies — pure HTML/CSS/JS

## Deploy to Vercel

### Option A — Vercel CLI (recommended)
```bash
npm i -g vercel
cd prank-app
vercel
# Follow prompts — deploy in 30 seconds
```

### Option B — Vercel Dashboard (drag & drop)
1. Go to https://vercel.com/new
2. Click "Deploy without Git"
3. Drag the entire `prank-app/` folder into the upload zone
4. Click Deploy — done in ~10 seconds

### Option C — GitHub Integration
1. Push this folder to a GitHub repo
2. Go to https://vercel.com/new
3. Import your repo
4. No build settings needed — it's a static site
5. Click Deploy

## Privacy Note
The camera feed is **never uploaded**. Everything is local.
The snapshot canvas captures one frame for the "evidence" joke — it stays in memory and is discarded on restart.

## Analytics
Click data is stored in `localStorage` under `prankStats`.
View in browser console: `JSON.parse(localStorage.getItem('prankStats'))`
