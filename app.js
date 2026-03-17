/* ============================================
   PRANK APP — app.js
   All interaction, camera, analytics, FX
   ============================================ */

'use strict';

// ── State ──
let cameraStream = null;
let fakeProgressInterval = null;
let analyticsData = JSON.parse(localStorage.getItem('prankStats') || '{"yes":0,"no":0}');

// ── Screen Manager ──
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = '';
  });
  const target = document.getElementById(id);
  if (target) target.classList.add('active');
}

// ── Analytics ──
function trackClick(choice) {
  analyticsData[choice]++;
  try {
    localStorage.setItem('prankStats', JSON.stringify(analyticsData));
  } catch (e) { /* storage unavailable */ }
  console.log(`[Prank Analytics] YES: ${analyticsData.yes} | NO: ${analyticsData.no}`);
}

// ── YES Handler ──
function handleYes() {
  trackClick('yes');
  playSound('success');
  showScreen('screen-yes');
  launchConfetti();
  startCountdown();
}

// ── NO Handler ──
function handleNo() {
  trackClick('no');
  playSound('alert');
  showScreen('screen-no');
  startCamera();
  startFakeProgress();
}

// ── Camera ──
async function startCamera() {
  const video = document.getElementById('camera-feed');
  const errorDiv = document.getElementById('camera-error');
  const canvas = document.getElementById('snapshot-canvas');

  // Check browser support
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showCameraError(errorDiv, '📷 Camera not supported in this browser');
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });

    cameraStream = stream;
    video.srcObject = stream;
    video.style.display = 'block';
    errorDiv.classList.add('hidden');

    // Auto-snapshot after 2 seconds for "evidence" text
    setTimeout(() => takeSnapshot(video, canvas), 2000);

  } catch (err) {
    handleCameraError(err, errorDiv, video);
  }
}

function handleCameraError(err, errorDiv, video) {
  video.style.display = 'none';
  errorDiv.classList.remove('hidden');

  const messages = {
    NotAllowedError: '🚫 Camera blocked — but we still got you 😈',
    NotFoundError: '📷 No camera found — but your IP is logged 👀',
    NotReadableError: '⚠️ Camera in use by another app',
    OverconstrainedError: '📷 Camera not compatible',
    default: '📷 Camera unavailable — evidence collected anyway 📝'
  };

  errorDiv.innerHTML = `<span>${messages[err.name] || messages.default}</span>`;

  // Still show the caught screen text naturally
  const subtitle = document.getElementById('caught-subtitle');
  if (subtitle) subtitle.textContent = 'You've been flagged. Your location has been noted.';
}

function showCameraError(errorDiv, msg) {
  errorDiv.classList.remove('hidden');
  errorDiv.innerHTML = `<span>${msg}</span>`;
}

function takeSnapshot(video, canvas) {
  if (!cameraStream) return;
  try {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    // We have the snapshot in memory — could display it, but we keep it subtle
    console.log('[Prank] Snapshot taken (purely local, never uploaded)');
  } catch (e) { /* ignore */ }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }
}

// ── Fake Progress Bar ──
function startFakeProgress() {
  const bar = document.getElementById('fake-bar');
  const label = document.getElementById('fake-label');
  let pct = 0;

  const messages = [
    'Initializing facial recognition...',
    'Scanning biometric data...',
    'Cross-referencing database...',
    'Uploading evidence... ',
    'Notifying authorities...',
    'Upload complete ✓'
  ];

  fakeProgressInterval = setInterval(() => {
    const increment = pct < 60 ? Math.random() * 4 + 1 : Math.random() * 1.5;
    pct = Math.min(pct + increment, 100);
    bar.style.width = pct + '%';

    const msgIndex = Math.floor((pct / 100) * (messages.length - 1));
    label.textContent = messages[msgIndex] + (pct < 100 ? ` ${Math.floor(pct)}%` : '');

    if (pct >= 100) {
      clearInterval(fakeProgressInterval);
      label.textContent = '✓ Evidence uploaded to secure server';
    }
  }, 180);
}

// ── Confetti ──
function launchConfetti() {
  const container = document.getElementById('confetti');
  if (!container) return;
  container.innerHTML = '';

  const colors = ['#ff3a3a','#ffb800','#00ff88','#00aaff','#ff69b4','#fff'];

  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration: ${1.5 + Math.random() * 2}s;
      animation-delay: ${Math.random() * 0.8}s;
      transform: rotate(${Math.random() * 360}deg);
      width: ${6 + Math.random() * 6}px;
      height: ${10 + Math.random() * 8}px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
    `;
    container.appendChild(piece);
  }
}

// ── Countdown timer (YES screen) ──
function startCountdown() {
  const el = document.getElementById('timer');
  if (!el) return;
  // It already says "10 years" — just a static joke, no need for real countdown
}

// ── Sound Effects (Web Audio API — no external files needed) ──
function playSound(type) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    if (type === 'success') {
      // Happy jingle: C E G
      const notes = [523, 659, 784];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.18, ctx.currentTime + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.4);
        osc.start(ctx.currentTime + i * 0.12);
        osc.stop(ctx.currentTime + i * 0.12 + 0.4);
      });
    }

    if (type === 'alert') {
      // Ominous beep
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    }
  } catch (e) {
    // Audio unavailable — silent fallback
  }
}

// ── Restart ──
function restart() {
  stopCamera();
  clearInterval(fakeProgressInterval);

  // Reset fake bar
  const bar = document.getElementById('fake-bar');
  const label = document.getElementById('fake-label');
  if (bar) bar.style.width = '0%';
  if (label) label.textContent = 'Uploading evidence... 0%';

  // Reset camera
  const video = document.getElementById('camera-feed');
  if (video) { video.srcObject = null; video.style.display = 'block'; }
  const errDiv = document.getElementById('camera-error');
  if (errDiv) errDiv.classList.add('hidden');

  showScreen('screen-question');
}

// ── NO button: move away from cursor (classic prank UX) ──
function initNoButtonDodge() {
  const btn = document.getElementById('btn-no');
  if (!btn) return;

  let dodgeCount = 0;
  const MAX_DODGES = 3; // After 3 dodges, let them click it

  btn.addEventListener('mousemove', (e) => {
    if (dodgeCount >= MAX_DODGES) return;

    const rect = btn.getBoundingClientRect();
    const card = document.getElementById('main-card');
    const cardRect = card.getBoundingClientRect();

    // Move button within card bounds
    const newX = Math.random() * (cardRect.width - rect.width);
    const newY = (cardRect.height * 0.72) + Math.random() * 20;

    btn.style.position = 'absolute';
    btn.style.left = newX + 'px';
    btn.style.top = newY + 'px';
    btn.style.width = rect.width + 'px';

    dodgeCount++;
  });
}

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  initNoButtonDodge();

  // Log share link hint in console (for fun)
  console.log('%c😈 PRANK APP LOADED', 'color: #ff3a3a; font-size: 18px; font-weight: bold;');
  console.log('%cStats: YES clicks: ' + analyticsData.yes + ' | NO clicks: ' + analyticsData.no, 'color: #ffb800;');
});
