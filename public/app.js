// =========================================================
// 8-Bit Pastel Game Boy Color Countdown App
// =========================================================

const els = {
  title: document.getElementById('countdown-title'),
  targetDisplay: document.getElementById('target-date-display'),
  days: document.getElementById('cd-days'),
  hours: document.getElementById('cd-hours'),
  mins: document.getElementById('cd-mins'),
  secs: document.getElementById('cd-secs'),
  stage: document.getElementById('pixel-stage'),
  girlActor: document.getElementById('girl-actor'),
  boyActor: document.getElementById('boy-actor'),
  girlLabel: document.getElementById('girl-label'),
  boyLabel: document.getElementById('boy-label'),
  girlCanvas: document.getElementById('girl-canvas'),
  boyCanvas: document.getElementById('boy-canvas'),
  reunionHeart: document.getElementById('reunion-heart'),
  reunionHeartCanvas: document.getElementById('reunion-heart-canvas'),
  progressFill: document.getElementById('progress-fill'),
  progressPct: document.getElementById('progress-pct'),
  dialogueText: document.getElementById('dialogue-text'),
  floatingHearts: document.getElementById('floating-hearts'),
  explosionCanvas: document.getElementById('explosion-canvas'),

  // Buttons & Modal
  openSettingsBtn: document.getElementById('open-settings-btn'),
  closeSettingsBtn: document.getElementById('close-settings-btn'),
  cancelSettingsBtn: document.getElementById('cancel-settings-btn'),
  previewReunionBtn: document.getElementById('preview-reunion-btn'),
  copyLinkBtn: document.getElementById('copy-link-btn'),
  btnA: document.getElementById('btn-a'),
  btnB: document.getElementById('btn-b'),
  modal: document.getElementById('settings-modal'),
  form: document.getElementById('settings-form'),
  inputTitle: document.getElementById('input-title'),
  inputGirlName: document.getElementById('input-girl-name'),
  inputBoyName: document.getElementById('input-boy-name'),
  inputTargetTime: document.getElementById('input-target-time'),
};

let state = {
  title: 'Until we meet next',
  girlName: 'Her',
  boyName: 'Him',
  startTime: Date.now(),
  targetTime: Date.now() + 3 * 24 * 60 * 60 * 1000,
};

let isReunited = false;
let isPreviewing = false;
let spriteFrame = 0;
let typewriterTimer = null;
let heartDataURLs = [];

// ---------------------------------------------------------
// 1. Pixel Sprite Rendering
// ---------------------------------------------------------
function initSprites() {
  const heartColors = ['#FF6B8B', '#FF9EBB', '#C8B6FF', '#FFE066', '#8EE4D2'];
  heartDataURLs = heartColors.map((c) => window.Sprites.createHeartDataURL(c, 3));

  window.Sprites.drawPixelGrid(els.reunionHeartCanvas, window.Sprites.HEART_GRID, 4, '#FF6B8B');
  renderCharacters();

  setInterval(() => {
    spriteFrame = spriteFrame === 0 ? 1 : 0;
    renderCharacters();
  }, 420);
}

function renderCharacters() {
  const girlGrid = spriteFrame === 0 ? window.Sprites.GIRL_FRAME_1 : window.Sprites.GIRL_FRAME_2;
  const boyGrid = spriteFrame === 0 ? window.Sprites.BOY_FRAME_1 : window.Sprites.BOY_FRAME_2;
  window.Sprites.drawPixelGrid(els.girlCanvas, girlGrid, 4);
  window.Sprites.drawPixelGrid(els.boyCanvas, boyGrid, 4);
}

// ---------------------------------------------------------
// 2. Floating 8-Bit Background Hearts
// ---------------------------------------------------------
function spawnFloatingHeart(burst = false) {
  if (!heartDataURLs.length) return;
  const img = document.createElement('img');
  img.src = heartDataURLs[Math.floor(Math.random() * heartDataURLs.length)];
  img.className = 'floating-heart';
  img.alt = '';

  const size = burst ? 22 + Math.random() * 18 : 16 + Math.random() * 16;
  const leftPct = Math.random() * 96;
  const duration = burst ? 4.5 + Math.random() * 3 : 7 + Math.random() * 6;
  const sway = (Math.random() - 0.5) * 70;

  img.style.width = `${size}px`;
  img.style.height = 'auto';
  img.style.left = `${leftPct}%`;
  img.style.animationDuration = `${duration}s`;
  img.style.setProperty('--sway', `${sway}px`);

  els.floatingHearts.appendChild(img);
  setTimeout(() => img.remove(), duration * 1000 + 200);
}

function startFloatingHearts() {
  for (let i = 0; i < 6; i++) {
    setTimeout(() => spawnFloatingHeart(false), i * 500);
  }
  setInterval(() => spawnFloatingHeart(false), 1100);
}

// ---------------------------------------------------------
// 3. Reunion Pixel Hearts Explosion (Canvas Particle System)
// ---------------------------------------------------------
const explosionParticles = [];
let explosionRunning = false;

function resizeExplosionCanvas() {
  els.explosionCanvas.width = window.innerWidth;
  els.explosionCanvas.height = window.innerHeight;
}

function drawMiniPixelHeart(ctx, x, y, size, color, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = color;
  const s = size / 5;
  // Crisp 5x5 pixel heart
  const pts = [
    [1, 0], [3, 0],
    [0, 1], [1, 1], [2, 1], [3, 1], [4, 1],
    [0, 2], [1, 2], [2, 2], [3, 2], [4, 2],
    [1, 3], [2, 3], [3, 3],
    [2, 4],
  ];
  for (const [px, py] of pts) {
    ctx.fillRect(Math.round(x + (px - 2) * s), Math.round(y + (py - 2) * s), Math.ceil(s), Math.ceil(s));
  }
  ctx.restore();
}

function triggerHeartExplosion() {
  resizeExplosionCanvas();
  const rect = els.stage.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  const colors = ['#FF6B8B', '#FF9EBB', '#C8B6FF', '#FFE066', '#8EE4D2'];

  for (let i = 0; i < 65; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * 8.5;
    explosionParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3.5,
      size: 10 + Math.random() * 14,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      decay: 0.009 + Math.random() * 0.012,
    });
  }

  if (!explosionRunning) {
    explosionRunning = true;
    requestAnimationFrame(stepExplosion);
  }
}

function stepExplosion() {
  const ctx = els.explosionCanvas.getContext('2d');
  ctx.clearRect(0, 0, els.explosionCanvas.width, els.explosionCanvas.height);

  for (let i = explosionParticles.length - 1; i >= 0; i--) {
    const p = explosionParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.14; // gentle gravity
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      explosionParticles.splice(i, 1);
    } else {
      drawMiniPixelHeart(ctx, p.x, p.y, p.size, p.color, p.alpha);
    }
  }

  if (explosionParticles.length > 0) {
    requestAnimationFrame(stepExplosion);
  } else {
    explosionRunning = false;
  }
}

// ---------------------------------------------------------
// 4. Pokémon-Style Typewriter Dialogue
// ---------------------------------------------------------
function typeDialogue(message) {
  if (typewriterTimer) clearInterval(typewriterTimer);
  els.dialogueText.textContent = '';
  let idx = 0;
  typewriterTimer = setInterval(() => {
    idx += 1;
    els.dialogueText.textContent = message.slice(0, idx);
    if (idx >= message.length) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
    }
  }, 28);
}

// ---------------------------------------------------------
// 5. Countdown & Character Walking Logic
// ---------------------------------------------------------
function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function formatTargetDate(ts) {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function updateCharacterPositions(progress) {
  // Clamp progress 0..1
  const p = Math.max(0, Math.min(1, progress));
  const stageWidth = els.stage.clientWidth || 600;
  const actorWidth = 64;

  // Start near edges (4% padding), meet in the center side-by-side
  const startOffset = Math.max(12, stageWidth * 0.04);
  const centerMeetOffset = Math.max(startOffset, stageWidth / 2 - actorWidth - 2);
  const currentOffset = startOffset + (centerMeetOffset - startOffset) * p;

  els.girlActor.style.left = `${currentOffset}px`;
  els.boyActor.style.right = `${currentOffset}px`;
}

function applyStateToUI() {
  els.title.textContent = state.title;
  els.girlLabel.textContent = state.girlName;
  els.boyLabel.textContent = state.boyName;
  els.targetDisplay.textContent = `Meeting on ${formatTargetDate(state.targetTime)}`;
}

function enterReunionMode() {
  if (isReunited) return;
  isReunited = true;
  els.days.textContent = '00';
  els.hours.textContent = '00';
  els.mins.textContent = '00';
  els.secs.textContent = '00';
  els.progressFill.style.width = '100%';
  els.progressPct.textContent = '100%';

  updateCharacterPositions(1);
  els.girlActor.classList.remove('walking');
  els.boyActor.classList.remove('walking');
  els.girlActor.classList.add('reunited');
  els.boyActor.classList.add('reunited');
  els.reunionHeart.classList.remove('hidden');

  triggerHeartExplosion();
  for (let i = 0; i < 10; i++) {
    setTimeout(() => spawnFloatingHeart(true), i * 120);
  }

  typeDialogue(`★ ${state.girlName} & ${state.boyName} finally met! ★\nIt's super effective! ♥`);
}

function exitReunionMode() {
  isReunited = false;
  els.girlActor.classList.remove('reunited');
  els.boyActor.classList.remove('reunited');
  els.girlActor.classList.add('walking');
  els.boyActor.classList.add('walking');
  els.reunionHeart.classList.add('hidden');
  typeDialogue(`${state.girlName} and ${state.boyName} are walking toward each other... ♥`);
}

function tick() {
  if (isPreviewing) return;

  const now = Date.now();
  const remaining = state.targetTime - now;

  if (remaining <= 0) {
    enterReunionMode();
    return;
  }

  if (isReunited) {
    exitReunionMode();
  }

  const totalSec = Math.floor(remaining / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  els.days.textContent = days > 0 ? String(days * 1000) : '00';
  els.hours.textContent = pad2(hours);
  els.mins.textContent = pad2(mins);
  els.secs.textContent = pad2(secs);

  const totalSpan = Math.max(1000, state.targetTime - state.startTime);
  const elapsed = Math.max(0, now - state.startTime);
  const progress = Math.min(1, elapsed / totalSpan);

  updateCharacterPositions(progress);
  const pct = Math.round(progress * 100);
  els.progressFill.style.width = `${pct}%`;
  els.progressPct.textContent = `${pct}%`;
}

// ---------------------------------------------------------
// 6. Server Sync & Settings Modal
// ---------------------------------------------------------
function readStateFromURL() {
  const params = new URLSearchParams(window.location.search);
  const target = Number(params.get('target'));
  if (!Number.isFinite(target) || target <= 0) return null;
  const start = Number(params.get('start'));
  return {
    title: params.get('title') || 'Until we meet next',
    girlName: params.get('girl') || 'Her',
    boyName: params.get('boy') || 'Him',
    startTime: Number.isFinite(start) && start > 0 ? start : Date.now(),
    targetTime: target,
  };
}

function buildShareURL(st) {
  const url = new URL(window.location.href);
  url.searchParams.set('title', st.title);
  url.searchParams.set('girl', st.girlName);
  url.searchParams.set('boy', st.boyName);
  url.searchParams.set('start', String(st.startTime));
  url.searchParams.set('target', String(st.targetTime));
  return url.toString();
}

async function loadState() {
  const urlState = readStateFromURL();
  if (urlState) {
    state = urlState;
    localStorage.setItem('countdown_state', JSON.stringify(state));
  } else {
    try {
      const res = await fetch('/api/countdown');
      if (res.ok) {
        state = await res.json();
        localStorage.setItem('countdown_state', JSON.stringify(state));
      }
    } catch {
      const saved = localStorage.getItem('countdown_state');
      if (saved) {
        try { state = JSON.parse(saved); } catch {}
      }
    }
  }
  applyStateToUI();
  els.girlActor.classList.add('walking');
  els.boyActor.classList.add('walking');
  typeDialogue(`${state.girlName} and ${state.boyName} are walking toward each other... ♥`);
  tick();
}

async function saveState(newState) {
  state = newState;
  localStorage.setItem('countdown_state', JSON.stringify(state));
  try {
    window.history.replaceState({}, '', buildShareURL(state));
  } catch {}
  try {
    const res = await fetch('/api/countdown', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
    if (res.ok) {
      state = await res.json();
    }
  } catch {
    // Static hosting (e.g. GitHub Pages): URL + localStorage is the source of truth
  }
  isPreviewing = false;
  els.previewReunionBtn.textContent = 'PREVIEW ♥';
  applyStateToUI();
  exitReunionMode();
  tick();
}

function toDatetimeLocalValue(ts) {
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function openSettings() {
  els.inputTitle.value = state.title;
  els.inputGirlName.value = state.girlName;
  els.inputBoyName.value = state.boyName;
  els.inputTargetTime.value = toDatetimeLocalValue(state.targetTime);
  els.modal.classList.remove('hidden');
}

function closeSettings() {
  els.modal.classList.add('hidden');
}

els.openSettingsBtn.addEventListener('click', openSettings);
els.btnA.addEventListener('click', openSettings);
els.closeSettingsBtn.addEventListener('click', closeSettings);
els.cancelSettingsBtn.addEventListener('click', closeSettings);

els.modal.addEventListener('click', (e) => {
  if (e.target === els.modal) closeSettings();
});

els.btnB.addEventListener('click', () => {
  for (let i = 0; i < 6; i++) {
    setTimeout(() => spawnFloatingHeart(true), i * 80);
  }
});

els.previewReunionBtn.addEventListener('click', () => {
  if (!isPreviewing) {
    isPreviewing = true;
    els.previewReunionBtn.textContent = 'BACK ↺';
    enterReunionMode();
  } else {
    isPreviewing = false;
    els.previewReunionBtn.textContent = 'PREVIEW ♥';
    exitReunionMode();
    tick();
  }
});

els.copyLinkBtn.addEventListener('click', async () => {
  const shareUrl = buildShareURL(state);
  try {
    await navigator.clipboard.writeText(shareUrl);
    els.copyLinkBtn.textContent = 'COPIED ♥';
    setTimeout(() => { els.copyLinkBtn.textContent = 'COPY LINK'; }, 1800);
  } catch {
    window.prompt('Copy this shareable countdown link:', shareUrl);
  }
});

els.form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const targetMs = new Date(els.inputTargetTime.value).getTime();
  if (Number.isNaN(targetMs)) return;

  await saveState({
    title: els.inputTitle.value.trim() || 'Until we meet next',
    girlName: els.inputGirlName.value.trim() || 'Her',
    boyName: els.inputBoyName.value.trim() || 'Him',
    startTime: Date.now(),
    targetTime: targetMs,
  });
  closeSettings();
});

window.addEventListener('resize', () => {
  resizeExplosionCanvas();
  if (isReunited) {
    updateCharacterPositions(1);
  } else {
    tick();
  }
});

// ---------------------------------------------------------
// 7. Boot
// ---------------------------------------------------------
initSprites();
startFloatingHearts();
loadState();
setInterval(tick, 250);
