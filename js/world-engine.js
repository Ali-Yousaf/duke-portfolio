/* ==========================================================================
   Dukeelabs — Expanded Drivable 3D Playable Portfolio World Engine
   Bigger 72-unit studio playground: 9 arcade booths, turbo boost strips,
   aerial stunt rings, giant soccer pitch & goal, 10-pin bowling alley,
   3-tier smashable block pyramids, 16 collectible stars, and live itch.io
   drive-up game windows.
   ========================================================================== */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { WORLD_CONFIG, WORLD_BOOTHS } from './world-games-config.js';

/* ---------- Optional Subtle Web Audio Synth ---------- */
class StudioAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }
  playChime(base = 523.25) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [base, base * 1.25, base * 1.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.001, now + i * 0.055);
      gain.gain.linearRampToValueAtTime(0.055, now + i * 0.055 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.055 + 0.24);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.26);
    });
  }
  playFanfare() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.001, now + i * 0.075);
      gain.gain.linearRampToValueAtTime(0.075, now + i * 0.075 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.075 + 0.36);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.38);
    });
  }
  playBoost() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.26);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.048, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.3);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }
  playHorn() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [330, 415.3].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    });
  }
  playPop(pitch = 1) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.11);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }
}

/* ---------- Procedural Canvas Texture Helpers ---------- */
function createGroundTexture() {
  const size = 2048;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  const worldSpan = WORLD_CONFIG.groundSize; // 220
  const toPx = (v) => ((v + worldSpan / 2) / worldSpan) * size;
  const scalePx = (v) => (v / worldSpan) * size;

  // Base warm studio paper-sandstone ground
  ctx.fillStyle = '#EFE0C6';
  ctx.fillRect(0, 0, size, size);

  // Subtle architectural drafting grid
  ctx.strokeStyle = 'rgba(22, 17, 31, 0.05)';
  ctx.lineWidth = 2;
  const step = scalePx(5);
  for (let p = 0; p <= size; p += step) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Warm outer parkland apron outside main lot ring
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, size, size);
  ctx.arc(toPx(0), toPx(2), scalePx(68.5), 0, Math.PI * 2, true);
  ctx.fillStyle = '#E1C9A6';
  ctx.fill();
  ctx.restore();

  // ---- East Meadow: Painted Mini Soccer Pitch (neatly inside SE meadow) ----
  ctx.save();
  ctx.translate(toPx(17.8), toPx(17.4));
  ctx.rotate(0.58);
  const pw = scalePx(15.5);
  const ph = scalePx(11.0);
  ctx.fillStyle = '#1D8A50';
  ctx.beginPath();
  ctx.roundRect(-pw / 2, -ph / 2, pw, ph, scalePx(1.0));
  ctx.fill();
  ctx.strokeStyle = '#FFF8EE';
  ctx.lineWidth = scalePx(0.3);
  ctx.strokeRect(-pw / 2 + scalePx(0.7), -ph / 2 + scalePx(0.7), pw - scalePx(1.4), ph - scalePx(1.4));
  ctx.beginPath();
  ctx.moveTo(0, -ph / 2 + scalePx(0.7));
  ctx.lineTo(0, ph / 2 - scalePx(0.7));
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, scalePx(2.3), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // ---- West Meadow: Painted Wood Bowling Lane ----
  ctx.save();
  ctx.translate(toPx(-18.8), toPx(15.6));
  ctx.rotate(-0.35);
  const lw = scalePx(6.4);
  const lh = scalePx(16.5);
  ctx.fillStyle = '#D9A66A';
  ctx.beginPath();
  ctx.roundRect(-lw / 2, -lh / 2, lw, lh, scalePx(0.7));
  ctx.fill();
  ctx.strokeStyle = '#16111F';
  ctx.lineWidth = scalePx(0.28);
  ctx.strokeRect(-lw / 2, -lh / 2, lw, lh);
  ctx.strokeStyle = 'rgba(22, 17, 31, 0.14)';
  ctx.lineWidth = scalePx(0.12);
  for (let x = -lw / 2 + scalePx(1.1); x < lw / 2; x += scalePx(1.1)) {
    ctx.beginPath();
    ctx.moveTo(x, -lh / 2);
    ctx.lineTo(x, lh / 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#F25C24';
  ctx.fillRect(-lw / 2, -lh / 2 + scalePx(2.5), lw, scalePx(0.45));
  ctx.restore();

  // ---- Main Expanded Ring Boulevard ----
  const drawRoadRing = (strokeStyle, widthWorld, dashWorld = null) => {
    ctx.save();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = scalePx(widthWorld);
    if (dashWorld) ctx.setLineDash(dashWorld.map(scalePx));
    ctx.beginPath();
    ctx.ellipse(toPx(0), toPx(2), scalePx(33.5), scalePx(32.5), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  drawRoadRing('#FFF8EE', 10.6);
  drawRoadRing('#16111F', 9.7);
  drawRoadRing('#261E36', 8.9);
  drawRoadRing('#FFCA28', 0.34, [2.1, 1.8]);

  // ---- Grand Cross Avenues ----
  const drawBoulevard = (x1, z1, x2, z2, w) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#FFF8EE';
    ctx.lineWidth = scalePx(w + 1.3);
    ctx.beginPath();
    ctx.moveTo(toPx(x1), toPx(z1));
    ctx.lineTo(toPx(x2), toPx(z2));
    ctx.stroke();

    ctx.strokeStyle = '#261E36';
    ctx.lineWidth = scalePx(w);
    ctx.beginPath();
    ctx.moveTo(toPx(x1), toPx(z1));
    ctx.lineTo(toPx(x2), toPx(z2));
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 202, 40, 0.72)';
    ctx.lineWidth = scalePx(0.28);
    ctx.setLineDash([scalePx(1.8), scalePx(1.6)]);
    ctx.beginPath();
    ctx.moveTo(toPx(x1), toPx(z1));
    ctx.lineTo(toPx(x2), toPx(z2));
    ctx.stroke();
    ctx.restore();
  };

  drawBoulevard(0, -35, 0, 40, 6.8);
  drawBoulevard(-40, -1, 40, -1, 6.2);

  // ---- Central Grand Plaza Medallion at (0, 0) ----
  const cx = toPx(0);
  const cz = toPx(0);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cz, scalePx(10.4), 0, Math.PI * 2);
  ctx.fillStyle = '#FFF8EE';
  ctx.fill();
  ctx.lineWidth = scalePx(0.5);
  ctx.strokeStyle = '#16111F';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cz, scalePx(8.6), 0, Math.PI * 2);
  ctx.fillStyle = '#F25C24';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cz, scalePx(6.4), 0, Math.PI * 2);
  ctx.fillStyle = '#16111F';
  ctx.fill();

  ctx.fillStyle = '#FFF4E4';
  ctx.font = `900 ${Math.round(scalePx(1.9))}px Impact, Arial Black, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DUKEELABS', cx, cz - scalePx(0.8));

  ctx.fillStyle = '#FFCA28';
  ctx.font = `700 ${Math.round(scalePx(0.82))}px monospace`;
  ctx.fillText('PLAYGROUND · 3D', cx, cz + scalePx(1.35));
  ctx.restore();

  // ---- Painted Gold Road Directional Chevrons ----
  const drawChevron = (x, z, rot = 0) => {
    ctx.save();
    ctx.translate(toPx(x), toPx(z));
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(255, 202, 40, 0.85)';
    ctx.lineWidth = scalePx(0.4);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const w = scalePx(1.35);
    const h = scalePx(0.95);
    ctx.beginPath();
    ctx.moveTo(-w, h);
    ctx.lineTo(0, -h);
    ctx.lineTo(w, h);
    ctx.stroke();
    ctx.restore();
  };

  drawChevron(0, -24, 0);
  drawChevron(0, -26.5, 0);
  drawChevron(0, 17, 0);
  drawChevron(0, 19.5, 0);
  drawChevron(-24, -1, -Math.PI / 2);
  drawChevron(24, -1, Math.PI / 2);

  // ---- Painted Parking Bay Outlines Under Each Booth Pad ----
  WORLD_BOOTHS.forEach((b) => {
    const padX = b.x + Math.sin(b.rotY) * 5.8;
    const padZ = b.z + Math.cos(b.rotY) * 5.8;
    ctx.save();
    ctx.translate(toPx(padX), toPx(padZ));
    ctx.rotate(-b.rotY);
    ctx.fillStyle = 'rgba(22, 17, 31, 0.22)';
    const w = scalePx(5.6);
    const h = scalePx(4.5);
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = b.accent;
    ctx.lineWidth = scalePx(0.32);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createMarqueeTexture(booth) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#16111F';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = booth.accent;
  ctx.fillRect(0, 0, c.width, 16);
  ctx.fillRect(0, c.height - 10, c.width, 10);

  const pillText = booth.playable ? '★ PLAY IN BROWSER' : (booth.kind === 'studio' ? '★ ABOUT & CONTACT' : '★ DESKTOP MULTIPLAYER');
  ctx.font = '700 20px monospace';
  const pillW = ctx.measureText(pillText).width + 26;
  ctx.fillStyle = booth.playable ? '#FFCA28' : '#FFF4E4';
  ctx.beginPath();
  ctx.roundRect((c.width - pillW) / 2, 24, pillW, 30, 8);
  ctx.fill();

  ctx.fillStyle = '#16111F';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pillText, c.width / 2, 39);

  ctx.fillStyle = '#FFF4E4';
  const fontSize = booth.shortTitle.length > 14 ? 42 : 50;
  ctx.font = `900 ${fontSize}px Impact, "Arial Black", sans-serif`;
  ctx.fillText(booth.shortTitle, c.width / 2, 98);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createLetterTileTexture(letter, bgHex, fgHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#16111F';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 238, 238);

  ctx.fillStyle = fgHex;
  ctx.font = '900 164px Impact, "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 128, 138);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRampTexture(colorHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  const colorMap = {
    0xF25C24: '#F25C24',
    0xFFCA28: '#FFCA28',
    0x2447E5: '#2447E5',
    0x5B2BE0: '#5B2BE0'
  };
  ctx.fillStyle = colorMap[colorHex] || '#F25C24';
  ctx.fillRect(0, 0, 256, 256);

  const isDarkBg = colorHex === 0x2447E5 || colorHex === 0x5B2BE0;
  ctx.fillStyle = isDarkBg ? '#FFCA28' : '#16111F';
  for (let y = 24; y < 240; y += 64) {
    ctx.beginPath();
    ctx.moveTo(42, y + 36);
    ctx.lineTo(128, y);
    ctx.lineTo(214, y + 36);
    ctx.lineTo(214, y + 54);
    ctx.lineTo(128, y + 18);
    ctx.lineTo(42, y + 54);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBoostPadTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#16111F';
  ctx.fillRect(0, 0, 256, 256);

  // Electric Mint & Duke Gold glowing speed chevrons
  for (let i = 0; i < 4; i++) {
    const y = i * 64 + 8;
    ctx.fillStyle = i % 2 === 0 ? '#2FE0A8' : '#FFCA28';
    ctx.beginPath();
    ctx.moveTo(34, y + 40);
    ctx.lineTo(128, y + 4);
    ctx.lineTo(222, y + 40);
    ctx.lineTo(222, y + 58);
    ctx.lineTo(128, y + 22);
    ctx.lineTo(34, y + 58);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoccerBallTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#FFF8EE';
  ctx.fillRect(0, 0, 512, 256);

  // Stylized studio soccer patches in Deep Ink & Persimmon
  const patches = [
    [64, 64, '#16111F'], [192, 64, '#F25C24'], [320, 64, '#16111F'], [448, 64, '#F25C24'],
    [128, 128, '#16111F'], [256, 128, '#16111F'], [384, 128, '#16111F'], [0, 128, '#16111F'], [512, 128, '#16111F'],
    [64, 192, '#F25C24'], [192, 192, '#16111F'], [320, 192, '#F25C24'], [448, 192, '#16111F']
  ];
  patches.forEach(([px, py, col]) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rx = px + Math.cos(a) * 28;
      const ry = py + Math.sin(a) * 28;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.fill();
  });

  // Bold studio stripe equator
  ctx.strokeStyle = 'rgba(22, 17, 31, 0.25)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(512, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArchBannerTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 180;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#16111F';
  ctx.fillRect(0, 0, 1024, 180);

  ctx.fillStyle = '#F25C24';
  ctx.fillRect(0, 0, 1024, 22);
  ctx.fillStyle = '#FFCA28';
  ctx.fillRect(0, 158, 1024, 22);

  ctx.fillStyle = '#FFF4E4';
  ctx.font = '900 72px Impact, "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WELCOME TO DUKEELABS', 512, 94);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSignpostTexture(line1, line2, accent) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#16111F';
  ctx.fillRect(0, 0, 512, 160);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 22, 160);

  ctx.fillStyle = '#FFCA28';
  ctx.font = '900 44px Impact, "Arial Black", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(line1, 44, 58);

  ctx.fillStyle = '#FFF4E4';
  ctx.font = '700 30px monospace';
  ctx.fillText(line2, 44, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------- Main World Engine ---------- */
class DukeWorldEngine {
  constructor() {
    this.canvas = document.getElementById('world-canvas');
    this.audio = new StudioAudio();

    // State
    this.isPaused = false;
    this.cameraMode = 'chase';
    this.activeBooth = null;
    this.openBoothData = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.rafId = null;
    this.welcomeDismissed = false;

    // Fun Playground State
    this.score = 0;
    this.starsCollected = 0;
    this.goalsScored = 0;
    this.toastTimer = null;

    // Input
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false,
      boost: false,
      brake: false
    };

    // Car physics state
    this.car = {
      x: WORLD_CONFIG.spawn.x,
      y: 0,
      z: WORLD_CONFIG.spawn.z,
      vy: 0,
      yaw: WORLD_CONFIG.spawn.yaw,
      speed: 0,
      steer: 0,
      wheelSpin: 0,
      roll: 0,
      pitch: 0,
      grounded: true,
      onRamp: false,
      turboTimer: 0,
      airTime: 0
    };

    // Camera smooth state
    this.camPos = new THREE.Vector3(0, 12, 37);
    this.camLook = new THREE.Vector3(0, 1.5, 16);

    // Collections
    this.booths = [];
    this.staticColliders = [];
    this.dynamicProps = [];
    this.bowlingPins = [];
    this.bowlingResetTimer = 0;
    this.bowlingStrikeAwarded = false;
    this.stuntRings = [];
    this.boostPadTex = null;
    this.boostCooldown = 0;
    this.stars = [];
    this.soccerBall = null;
    this.goalResetTimer = 0;
    this.particles = [];
    this.skidMarks = [];
    this.skidIndex = 0;
    this.skidTimer = 0;

    this.initDOM();
    if (!this.initThree()) {
      this.showWebGLFallback();
      return;
    }

    this.buildWorld();
    this.buildCar();
    this.buildParticles();
    this.bindInputs();
    this.buildQuickTeleportList();
    this.exposeDebugAPI();

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  initDOM() {
    this.el = {
      prompt: document.getElementById('booth-prompt'),
      promptThumb: document.getElementById('prompt-thumb'),
      promptBadge: document.getElementById('prompt-badge'),
      promptTitle: document.getElementById('prompt-title'),
      promptDesc: document.getElementById('prompt-desc'),
      promptPlayBtn: document.getElementById('prompt-play-btn'),
      promptPlayLabel: document.getElementById('prompt-play-label'),
      speedReadout: document.getElementById('speed-readout'),
      starsReadout: document.getElementById('stars-readout'),
      scoreReadout: document.getElementById('score-readout'),
      trickToast: document.getElementById('trick-toast'),
      welcomePill: document.getElementById('welcome-pill'),
      welcomeClose: document.getElementById('welcome-close'),
      teleportToggle: document.getElementById('teleport-toggle'),
      teleportPanel: document.getElementById('teleport-panel'),
      teleportList: document.getElementById('teleport-list'),
      resetCarBtn: document.getElementById('reset-car-btn'),
      camToggleBtn: document.getElementById('cam-toggle-btn'),
      camToggleLabel: document.getElementById('cam-toggle-label'),
      muteBtn: document.getElementById('mute-btn'),
      gwBackdrop: document.getElementById('game-window-backdrop'),
      gwDot: document.getElementById('gw-dot'),
      gwTitle: document.getElementById('gw-title'),
      gwBadge: document.getElementById('gw-badge'),
      gwFullscreenBtn: document.getElementById('gw-fullscreen-btn'),
      gwItchLink: document.getElementById('gw-itch-link'),
      gwGithubLink: document.getElementById('gw-github-link'),
      gwBackBtn: document.getElementById('gw-back-btn'),
      gwStage: document.getElementById('gw-stage'),
      gwHint: document.getElementById('gw-hint'),
      gwStatus: document.getElementById('gw-status'),
      fallback: document.getElementById('webgl-fallback'),
      fallbackGrid: document.getElementById('fallback-grid')
    };
  }

  initThree() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      return false;
    }

    if (!this.renderer || !this.renderer.getContext()) return false;

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#F5E4CB');
    this.scene.fog = new THREE.Fog('#F5E4CB', 78, 178);

    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.4, 280);
    this.camera.position.copy(this.camPos);

    const hemi = new THREE.HemisphereLight('#FFF8EC', '#D6B896', 1.18);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight('#FFF5E0', 1.85);
    this.sunLight.position.set(26, 42, 24);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 6;
    this.sunLight.shadow.camera.far = 130;
    const d = 42;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const rim = new THREE.DirectionalLight('#B8C8FF', 0.45);
    rim.position.set(-34, 18, -28);
    this.scene.add(rim);

    this.textureLoader = new THREE.TextureLoader();

    window.addEventListener('resize', () => {
      if (!this.renderer) return;
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    return true;
  }

  /* ---------- HUD Score & Trick Toast ---------- */
  addScore(points, toastLabel = null, celebrate = false) {
    this.score += points;
    if (this.el.scoreReadout) {
      this.el.scoreReadout.textContent = String(this.score);
    }
    if (toastLabel) {
      this.showToast(toastLabel, celebrate);
    }
  }

  showToast(text, celebrate = false) {
    if (!this.el.trickToast) return;
    this.el.trickToast.textContent = text;
    this.el.trickToast.classList.toggle('is-celebrate', celebrate);
    this.el.trickToast.classList.add('is-visible');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.el.trickToast.classList.remove('is-visible');
    }, celebrate ? 2300 : 1550);
  }

  burstConfetti(x, y, z, count = 18) {
    const colors = [0xFFCA28, 0xF25C24, 0x2FE0A8, 0x2447E5, 0xFFF4E4];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 3.5 + Math.random() * 6.5;
      this.spawnParticle(
        x + (Math.random() - 0.5) * 1.2,
        y + Math.random() * 0.8,
        z + (Math.random() - 0.5) * 1.2,
        Math.cos(angle) * spd,
        4.2 + Math.random() * 5.2,
        Math.sin(angle) * spd,
        colors[i % colors.length],
        0.75 + Math.random() * 0.45,
        1.15
      );
    }
  }

  /* ---------- Build Expanded Studio World ---------- */
  buildWorld() {
    const groundGeo = new THREE.PlaneGeometry(WORLD_CONFIG.groundSize, WORLD_CONFIG.groundSize);
    const groundMat = new THREE.MeshStandardMaterial({
      map: createGroundTexture(),
      roughness: 0.92,
      metalness: 0.02
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 9 Interactive Game & Studio Booths
    WORLD_BOOTHS.forEach((data) => this.buildBooth(data));

    // Giant DUKEELABS Skyline Monument + Welcome Gate Arch + Wayfinding Signposts
    this.buildStudioMonument();
    this.buildWelcomeArch();
    this.buildWayfindingSigns();

    // Launch Ramps + Aerial Stunt Rings
    WORLD_CONFIG.ramps.forEach((r) => this.buildRamp(r));

    // Animated Turbo Boost Pads
    this.buildBoostPads();

    // Mini Rocket League Soccer Pitch + Goal + Giant Ball
    this.buildSoccerZone();

    // Collectible Floating Stars
    this.buildStars();

    // Perimeter Bollards, Streetlamps, Pines & Distant Hills
    this.buildPerimeterAndScenery();

    // Knockable Props: Cones, 3-Tier Block Pyramids & 10-Pin Bowling Alley
    this.spawnKnockableProps();
  }

  buildBooth(data) {
    const group = new THREE.Group();
    group.position.set(data.x, 0, data.z);
    group.rotation.y = data.rotY;

    const inkMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.55, metalness: 0.15 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xFFF4E4, roughness: 0.6 });
    const accentMat = new THREE.MeshStandardMaterial({ color: data.accentHex, roughness: 0.42, metalness: 0.08 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xFFCA28, roughness: 0.35, metalness: 0.2 });

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.45, 4.0), inkMat);
    plinth.position.set(0, 0.225, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(7.0, 5.2, 3.0), inkMat);
    body.position.set(0, 3.0, -0.2);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    [-3.62, 3.62].forEach((sx) => {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.65, 3.45), accentMat);
      cheek.position.set(sx, 3.15, -0.08);
      cheek.castShadow = true;
      group.add(cheek);
    });

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(6.35, 3.9, 0.24), creamMat);
    bezel.position.set(0, 3.15, 1.32);
    bezel.castShadow = true;
    group.add(bezel);

    const screenMat = new THREE.MeshBasicMaterial({ color: 0x221B30 });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 3.45), screenMat);
    screen.position.set(0, 3.15, 1.46);
    group.add(screen);

    this.textureLoader.load(
      data.cover,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        screenMat.map = tex;
        screenMat.color.setHex(0xffffff);
        screenMat.needsUpdate = true;
      },
      undefined,
      () => {}
    );

    const ledge = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 1.0), accentMat);
    ledge.position.set(0, 1.08, 1.6);
    ledge.castShadow = true;
    group.add(ledge);

    [-1.4, -0.8, 0.9, 1.45].forEach((bx, idx) => {
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 0.14, 12),
        idx % 2 === 0 ? goldMat : creamMat
      );
      btn.position.set(bx, 1.35, 1.78);
      group.add(btn);
    });

    const marqueeBox = new THREE.Mesh(new THREE.BoxGeometry(7.25, 1.55, 0.55), inkMat);
    marqueeBox.position.set(0, 6.25, 0.95);
    marqueeBox.rotation.x = 0.16;
    marqueeBox.castShadow = true;
    group.add(marqueeBox);

    const marqueeFace = new THREE.Mesh(
      new THREE.PlaneGeometry(6.95, 1.35),
      new THREE.MeshBasicMaterial({ map: createMarqueeTexture(data) })
    );
    marqueeFace.position.set(0, 6.25, 1.24);
    marqueeFace.rotation.x = 0.16;
    group.add(marqueeFace);

    const topper = this.createBoothTopper(data.topper, accentMat, goldMat, creamMat, inkMat);
    topper.position.set(0, 7.95, 0);
    group.add(topper);

    this.scene.add(group);

    // Parking Pad right in front of booth
    const padDist = 5.8;
    const padX = data.x + Math.sin(data.rotY) * padDist;
    const padZ = data.z + Math.cos(data.rotY) * padDist;

    const padGroup = new THREE.Group();
    padGroup.position.set(padX, 0.04, padZ);
    padGroup.rotation.y = data.rotY;

    const padFloor = new THREE.Mesh(
      new THREE.BoxGeometry(4.9, 0.08, 3.9),
      new THREE.MeshStandardMaterial({ color: 0x1E172C, roughness: 0.85 })
    );
    padFloor.receiveShadow = true;
    padGroup.add(padFloor);

    const rimMat = new THREE.MeshBasicMaterial({ color: data.accentHex });
    const railLongGeo = new THREE.BoxGeometry(5.15, 0.12, 0.24);
    const railShortGeo = new THREE.BoxGeometry(0.24, 0.12, 4.15);
    [
      [0, 0.06, -1.96, railLongGeo],
      [0, 0.06, 1.96, railLongGeo],
      [-2.46, 0.06, 0, railShortGeo],
      [2.46, 0.06, 0, railShortGeo]
    ].forEach(([rx, ry, rz, geo]) => {
      const bar = new THREE.Mesh(geo, rimMat);
      bar.position.set(rx, ry, rz);
      padGroup.add(bar);
    });

    const beaconMat = new THREE.MeshStandardMaterial({
      color: data.playable ? 0xFFCA28 : 0xFFF4E4,
      emissive: data.playable ? 0xB87B0A : 0x332211,
      emissiveIntensity: 0.45,
      roughness: 0.3
    });
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), beaconMat);
    beacon.position.set(0, 1.9, 0);
    beacon.castShadow = true;
    padGroup.add(beacon);

    this.scene.add(padGroup);

    this.staticColliders.push({ x: data.x, z: data.z, radius: 4.0 });

    this.booths.push({
      data,
      group,
      topper,
      padGroup,
      padX,
      padZ,
      padRadius: 3.45,
      rimMat,
      beacon,
      beaconMat,
      baseColor: new THREE.Color(data.accentHex),
      activeColor: new THREE.Color(0xFFCA28)
    });
  }

  createBoothTopper(type, accentMat, goldMat, creamMat, inkMat) {
    const g = new THREE.Group();
    if (type === 'cube') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), accentMat);
      box.castShadow = true;
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1.22, 1.22, 1.22)),
        new THREE.LineBasicMaterial({ color: 0xFFCA28 })
      );
      g.add(box, edges);
    } else if (type === 'ring') {
      const torus = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.22, 12, 24), accentMat);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 14), goldMat);
      torus.castShadow = true;
      g.add(torus, core);
    } else if (type === 'blades') {
      [-0.6, 0.6].forEach((rot) => {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.55, 0.14), creamMat);
        blade.rotation.z = rot;
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.22), goldMat);
        hilt.position.y = -0.45;
        hilt.rotation.z = rot;
        blade.castShadow = true;
        g.add(blade, hilt);
      });
    } else if (type === 'gem') {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), accentMat);
      gem.scale.set(0.85, 1.25, 0.85);
      gem.castShadow = true;
      g.add(gem);
    } else if (type === 'wings') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 0.85), goldMat);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.55), creamMat);
      wingL.position.set(-0.7, 0.1, 0);
      wingL.rotation.z = 0.28;
      const wingR = wingL.clone();
      wingR.position.x = 0.7;
      wingR.rotation.z = -0.28;
      g.add(body, wingL, wingR);
    } else if (type === 'twinboxes') {
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.72), goldMat);
      b1.position.set(-0.46, 0.15, 0);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.72), inkMat);
      b2.position.set(0.46, -0.15, 0);
      g.add(b1, b2);
    } else if (type === 'die') {
      const die = new THREE.Mesh(new THREE.DodecahedronGeometry(0.74, 0), accentMat);
      die.castShadow = true;
      g.add(die);
    } else if (type === 'grid') {
      [-0.28, 0.28].forEach((offset) => {
        const v = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.16), creamMat);
        v.position.x = offset;
        const h = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 0.16), goldMat);
        h.position.y = offset;
        g.add(v, h);
      });
    } else {
      const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.78, 0), goldMat);
      const s2 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.12, 10, 24), accentMat);
      s2.rotation.x = Math.PI / 2;
      g.add(s1, s2);
    }
    return g;
  }

  buildStudioMonument() {
    const monument = new THREE.Group();
    monument.position.set(0, 0, -56);
    monument.scale.setScalar(1.32);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(24.5, 1.2, 2.8),
      new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.7 })
    );
    base.position.y = 0.6;
    base.castShadow = true;
    base.receiveShadow = true;
    monument.add(base);

    const letters = 'DUKEELABS'.split('');
    const tileW = 2.25;
    const gap = 0.28;
    const totalW = letters.length * tileW + (letters.length - 1) * gap;

    letters.forEach((ch, idx) => {
      const isAlt = idx % 2 === 0;
      const bg = isAlt ? '#F25C24' : '#FFCA28';
      const fg = isAlt ? '#FFF4E4' : '#16111F';
      const faceTex = createLetterTileTexture(ch, bg, fg);
      const sideMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.55 });
      const frontMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.42 });

      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(tileW, 2.85, 0.85),
        [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
      );
      const lx = -totalW / 2 + tileW / 2 + idx * (tileW + gap);
      tile.position.set(lx, 2.58, 0);
      tile.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.03;
      tile.castShadow = true;
      monument.add(tile);
    });

    this.scene.add(monument);
    for (let cx = -14; cx <= 14; cx += 4.5) {
      this.staticColliders.push({ x: cx, z: -56, radius: 2.8 });
    }
  }

  buildWelcomeArch() {
    // Drive-under Welcome Gate right in front of spawn on Grand Ave (z = 13.5)
    const arch = new THREE.Group();
    arch.position.set(0, 0, 13.5);

    const inkMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.55 });
    const brandMat = new THREE.MeshStandardMaterial({ color: 0xF25C24, roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xFFCA28, roughness: 0.35 });

    [-5.4, 5.4].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 6.2, 0.95), inkMat);
      pillar.position.set(px, 3.1, 0);
      pillar.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 1.2), brandMat);
      cap.position.set(px, 6.3, 0);
      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), goldMat);
      finial.position.set(px, 6.95, 0);
      arch.add(pillar, cap, finial);
      this.staticColliders.push({ x: px, z: 13.5, radius: 0.72 });
    });

    const beam = new THREE.Mesh(new THREE.BoxGeometry(11.8, 1.45, 0.65), inkMat);
    beam.position.set(0, 5.75, 0);
    beam.castShadow = true;
    arch.add(beam);

    const bannerMat = new THREE.MeshBasicMaterial({ map: createArchBannerTexture() });
    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 1.25), bannerMat);
    frontFace.position.set(0, 5.75, 0.35);
    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 1.25), bannerMat);
    backFace.position.set(0, 5.75, -0.35);
    backFace.rotation.y = Math.PI;
    arch.add(frontFace, backFace);

    this.scene.add(arch);
  }

  buildWayfindingSigns() {
    // Helpful chunky 3D studio signs neatly flanking avenues (clear of ramp approaches!)
    const signs = [
      { x: -10.8, z: -10.2, rotY: 0.52, l1: '← OVERDRIVE & BOX 2D', l2: 'ARCADE WEST · BOWLING ↓', accent: '#F25C24' },
      { x: 10.8, z: -10.2, rotY: -0.52, l1: 'BLADE & DUNGEON →', l2: 'ARCADE EAST · SOCCER ↓', accent: '#2447E5' },
      { x: -8.6, z: 13.5, rotY: 0.25, l1: '← 🎳 BOWLING LANE', l2: 'KNOCK ALL 10 PINS!', accent: '#FFCA28' },
      { x: 8.6, z: 13.5, rotY: -0.25, l1: '⚽ SOCCER PITCH →', l2: 'SCORE IN THE GOAL!', accent: '#187846' }
    ];

    const postMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.6 });
    signs.forEach((s) => {
      const g = new THREE.Group();
      g.position.set(s.x, 0, s.z);
      g.rotation.y = s.rotY;

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.7, 8), postMat);
      pole.position.y = 1.35;
      pole.castShadow = true;

      const board = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.15, 0.18), postMat);
      board.position.y = 2.6;
      board.castShadow = true;

      const faceMat = new THREE.MeshBasicMaterial({ map: createSignpostTexture(s.l1, s.l2, s.accent) });
      const front = new THREE.Mesh(new THREE.PlaneGeometry(3.46, 1.02), faceMat);
      front.position.set(0, 2.6, 0.1);
      const back = new THREE.Mesh(new THREE.PlaneGeometry(3.46, 1.02), faceMat);
      back.position.set(0, 2.6, -0.1);
      back.rotation.y = Math.PI;

      g.add(pole, board, front, back);
      this.scene.add(g);
      this.staticColliders.push({ x: s.x, z: s.z, radius: 0.45 });
    });
  }

  buildRamp(r) {
    const rampGroup = new THREE.Group();
    rampGroup.position.set(r.x, 0, r.z);
    rampGroup.rotation.y = r.yaw;

    const shape = new THREE.Shape();
    shape.moveTo(-r.length / 2, 0);
    shape.lineTo(r.length / 2, 0);
    shape.lineTo(r.length / 2, r.height);
    shape.closePath();

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: r.width, bevelEnabled: false });
    extrudeGeo.rotateY(Math.PI / 2);
    extrudeGeo.translate(-r.width / 2, 0, 0);

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.7 });
    const wedge = new THREE.Mesh(extrudeGeo, bodyMat);
    wedge.castShadow = true;
    wedge.receiveShadow = true;
    rampGroup.add(wedge);

    const slopeLen = Math.hypot(r.length, r.height);
    const slopeAngle = Math.atan2(r.height, r.length);
    const deck = new THREE.Mesh(
      new THREE.PlaneGeometry(r.width - 0.18, slopeLen),
      new THREE.MeshStandardMaterial({ map: createRampTexture(r.color), roughness: 0.45 })
    );
    deck.position.set(0, r.height / 2 + 0.02, 0);
    deck.rotation.x = -Math.PI / 2 + slopeAngle;
    deck.receiveShadow = true;
    rampGroup.add(deck);

    this.scene.add(rampGroup);

    // Suspended Glowing Aerial Stunt Ring ahead of ramp lip!
    if (r.hasRing) {
      const forwardDist = r.length * 0.5 + 3.8;
      // Ramp lip points along local -Z -> world (-sin(yaw), -cos(yaw))
      const rx = r.x - Math.sin(r.yaw) * forwardDist;
      const rz = r.z - Math.cos(r.yaw) * forwardDist;
      const ry = r.height + 1.85;

      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xFFCA28,
        emissive: 0xB87B0A,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.35
      });
      const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.24, 12, 32), ringMat);
      ringMesh.position.set(rx, ry, rz);
      ringMesh.rotation.y = r.yaw;
      ringMesh.castShadow = true;
      this.scene.add(ringMesh);

      this.stuntRings.push({
        mesh: ringMesh,
        mat: ringMat,
        x: rx,
        y: ry,
        z: rz,
        radius: 3.1,
        cooldown: 0,
        flash: 0
      });
    }
  }

  buildBoostPads() {
    this.boostPadTex = createBoostPadTexture();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.55 });
    const stripMat = new THREE.MeshBasicMaterial({ map: this.boostPadTex });

    WORLD_CONFIG.boostPads.forEach((pad) => {
      const g = new THREE.Group();
      g.position.set(pad.x, 0.04, pad.z);
      g.rotation.y = pad.yaw;

      const frame = new THREE.Mesh(new THREE.BoxGeometry(pad.width + 0.45, 0.07, pad.length + 0.45), frameMat);
      const top = new THREE.Mesh(new THREE.PlaneGeometry(pad.width, pad.length), stripMat);
      top.rotation.x = -Math.PI / 2;
      top.position.y = 0.045;
      g.add(frame, top);
      this.scene.add(g);
    });
  }

  buildSoccerZone() {
    const cfg = WORLD_CONFIG.soccer;
    const goalCfg = cfg.goal;

    // 3D Goal Frame
    const goalGroup = new THREE.Group();
    goalGroup.position.set(goalCfg.x, 0, goalCfg.z);
    goalGroup.rotation.y = goalCfg.yaw;

    const postMat = new THREE.MeshStandardMaterial({ color: 0xFFF8EE, roughness: 0.38 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xFFCA28, roughness: 0.3 });
    const netMat = new THREE.MeshStandardMaterial({
      color: 0x2FE0A8,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide
    });

    const hw = goalCfg.width / 2;
    const h = goalCfg.height;
    const d = goalCfg.depth;

    // Front uprights + crossbar (mouth faces local +Z)
    [-hw, hw].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, h, 10), postMat);
      post.position.set(px, h / 2, 0);
      post.castShadow = true;
      const backPost = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, h, 10), goldMat);
      backPost.position.set(px, h / 2, -d);
      const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, d), goldMat);
      sideBar.position.set(px, h, -d / 2);
      goalGroup.add(post, backPost, sideBar);
    });

    const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, goalCfg.width + 0.4, 10), postMat);
    crossbar.rotation.z = Math.PI / 2;
    crossbar.position.set(0, h, 0);
    crossbar.castShadow = true;
    goalGroup.add(crossbar);

    // Back & side nets
    const backNet = new THREE.Mesh(new THREE.PlaneGeometry(goalCfg.width, h), netMat);
    backNet.position.set(0, h / 2, -d);
    const topNet = new THREE.Mesh(new THREE.PlaneGeometry(goalCfg.width, d), netMat);
    topNet.rotation.x = Math.PI / 2;
    topNet.position.set(0, h, -d / 2);
    const leftNet = new THREE.Mesh(new THREE.PlaneGeometry(d, h), netMat);
    leftNet.rotation.y = Math.PI / 2;
    leftNet.position.set(-hw, h / 2, -d / 2);
    const rightNet = leftNet.clone();
    rightNet.position.x = hw;
    goalGroup.add(backNet, topNet, leftNet, rightNet);

    // Glowing goal line strip
    const line = new THREE.Mesh(
      new THREE.PlaneGeometry(goalCfg.width, 0.35),
      new THREE.MeshBasicMaterial({ color: 0x2FE0A8 })
    );
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.05, 0);
    goalGroup.add(line);

    this.scene.add(goalGroup);

    // Colliders on the 2 front goalposts so car & ball bounce off posts realistically!
    [-hw, hw].forEach((lx) => {
      const wx = goalCfg.x + lx * Math.cos(goalCfg.yaw);
      const wz = goalCfg.z - lx * Math.sin(goalCfg.yaw);
      this.staticColliders.push({ x: wx, z: wz, radius: 0.45 });
    });

    // Giant Studio Soccer Ball
    const ballR = 1.75;
    const ballMesh = new THREE.Mesh(
      new THREE.SphereGeometry(ballR, 24, 18),
      new THREE.MeshStandardMaterial({ map: createSoccerBallTexture(), roughness: 0.42 })
    );
    ballMesh.position.set(cfg.ballSpawn.x, ballR, cfg.ballSpawn.z);
    ballMesh.castShadow = true;
    ballMesh.receiveShadow = true;
    this.scene.add(ballMesh);

    this.soccerBall = {
      mesh: ballMesh,
      x: cfg.ballSpawn.x,
      y: ballR,
      z: cfg.ballSpawn.z,
      vx: 0,
      vy: 0,
      vz: 0,
      radius: ballR,
      scored: false
    };
  }

  buildStars() {
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xFFCA28,
      emissive: 0xC47D00,
      emissiveIntensity: 0.5,
      roughness: 0.25,
      metalness: 0.35
    });
    const haloMat = new THREE.MeshBasicMaterial({ color: 0xFFF4E4, transparent: true, opacity: 0.65 });

    WORLD_CONFIG.stars.forEach(([x, y, z], idx) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);

      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), starMat);
      core.castShadow = true;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.08, 8, 20), haloMat);
      halo.rotation.x = Math.PI / 2;
      g.add(core, halo);
      this.scene.add(g);

      this.stars.push({
        mesh: g,
        x,
        baseY: y,
        z,
        phase: idx * 0.7,
        collected: false
      });
    });

    if (this.el.starsReadout) {
      this.el.starsReadout.textContent = `★ 0/${this.stars.length}`;
    }
  }

  buildPerimeterAndScenery() {
    const lotR = 68.5;
    const postCount = 64;
    const postGeo = new THREE.CylinderGeometry(0.36, 0.4, 1.25, 10);
    const inkMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.6 });
    const brandMat = new THREE.MeshStandardMaterial({ color: 0xF25C24, roughness: 0.5 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xFFCA28, roughness: 0.4 });
    const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xFFF7D1 });

    for (let i = 0; i < postCount; i++) {
      const a = (i / postCount) * Math.PI * 2;
      const px = Math.cos(a) * lotR;
      const pz = 2 + Math.sin(a) * lotR;

      const post = new THREE.Mesh(postGeo, i % 3 === 0 ? brandMat : (i % 3 === 1 ? goldMat : inkMat));
      post.position.set(px, 0.62, pz);
      post.castShadow = true;
      this.scene.add(post);
    }

    // Stylized Studio Streetlamps lining the outer boulevard ring
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.26;
      const lx = Math.cos(a) * 39.2;
      const lz = 2 + Math.sin(a) * 38.2;
      // Avoid overlapping any booth
      const tooClose = WORLD_BOOTHS.some((b) => Math.hypot(b.x - lx, b.z - lz) < 9.5);
      if (tooClose) continue;

      const lamp = new THREE.Group();
      lamp.position.set(lx, 0, lz);
      lamp.rotation.y = -a + Math.PI / 2;

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.2, 8), inkMat);
      pole.position.y = 2.6;
      pole.castShadow = true;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1.3), inkMat);
      arm.position.set(0, 5.15, 0.55);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), lampBulbMat);
      bulb.position.set(0, 4.92, 1.08);
      lamp.add(pole, arm, bulb);
      this.scene.add(lamp);
      this.staticColliders.push({ x: lx, z: lz, radius: 0.45 });
    }

    // Lush low-poly pine forest around outer park perimeter
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5E3A22, roughness: 0.9 });
    const foliageA = new THREE.MeshStandardMaterial({ color: 0x187846, roughness: 0.78 });
    const foliageB = new THREE.MeshStandardMaterial({ color: 0x22995C, roughness: 0.78 });
    const hillMat = new THREE.MeshStandardMaterial({ color: 0xDFC5A0, roughness: 0.95 });

    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2 + (i % 2) * 0.04;
      const dist = 72 + (i % 4) * 5.2;
      const tx = Math.cos(a) * dist;
      const tz = 2 + Math.sin(a) * dist;
      const scale = 0.95 + (i % 4) * 0.28;

      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);
      tree.scale.setScalar(scale);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 1.5, 7), trunkMat);
      trunk.position.y = 0.75;
      trunk.castShadow = true;
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.75, 3.0, 7), i % 2 === 0 ? foliageA : foliageB);
      c1.position.y = 2.6;
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 7), i % 2 === 0 ? foliageB : foliageA);
      c2.position.y = 4.2;
      c2.castShadow = true;

      tree.add(trunk, c1, c2);
      this.scene.add(tree);
    }

    // Distant sculpted sandstone hills framing the horizon
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.15;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(16 + (i % 3) * 5, 14, 10), hillMat);
      hill.scale.set(1.5, 0.44, 1.25);
      hill.position.set(Math.cos(a) * 102, -2.0, 2 + Math.sin(a) * 102);
      this.scene.add(hill);
    }
  }

  spawnKnockableProps() {
    this.dynamicProps.forEach((p) => this.scene.remove(p.mesh));
    this.dynamicProps = [];
    this.bowlingPins = [];
    this.bowlingStrikeAwarded = false;
    this.bowlingResetTimer = 0;

    const coneMat = new THREE.MeshStandardMaterial({ color: 0xF25C24, roughness: 0.45 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xFFF4E4, roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xFFCA28, roughness: 0.42 });
    const inkMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.55 });
    const cobaltMat = new THREE.MeshStandardMaterial({ color: 0x2447E5, roughness: 0.45 });
    const violetMat = new THREE.MeshStandardMaterial({ color: 0x5B2BE0, roughness: 0.45 });

    const addProp = (mesh, x, z, radius, baseY, mass = 1, kind = 'prop', startY = baseY) => {
      mesh.position.set(x, startY, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
      const item = {
        mesh,
        kind,
        x,
        y: startY,
        z,
        originX: x,
        originZ: z,
        baseY,
        vx: 0,
        vy: 0,
        vz: 0,
        rotVelX: 0,
        rotVelZ: 0,
        radius,
        mass,
        sleeping: startY > baseY + 0.05,
        hitCooldown: 0
      };
      this.dynamicProps.push(item);
      if (kind === 'pin') this.bowlingPins.push(item);
      return item;
    };

    // Traffic cones flanking Grand Ave & ramps
    const conePositions = [
      [-8.5, 16], [8.5, 16],
      [-9.5, -10], [9.5, -10],
      [-23, 2], [23, 2],
      [-15, -26], [15, -26],
      [-14, 30], [14, 30]
    ];
    conePositions.forEach(([x, z]) => {
      const cone = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.9), inkMat);
      base.position.y = -0.46;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.0, 8), coneMat);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.22, 8), stripeMat);
      band.position.y = 0.05;
      cone.add(base, tip, band);
      addProp(cone, x, z, 0.52, 0.54, 0.7);
    });

    // Two 3-Tier Smashable Studio Block Pyramids (NW & NE plaza edges)
    const blockMats = [coneMat, goldMat, cobaltMat, violetMat, stripeMat];
    const buildPyramid = (cx, cz, yaw) => {
      const size = 1.15;
      const layers = [
        { y: size * 0.5, offsets: [-size * 1.06, 0, size * 1.06] },
        { y: size * 1.52, offsets: [-size * 0.53, size * 0.53] },
        { y: size * 2.54, offsets: [0] }
      ];
      let idx = 0;
      layers.forEach((layer) => {
        layer.offsets.forEach((ox) => {
          const wx = cx + ox * Math.cos(yaw);
          const wz = cz - ox * Math.sin(yaw);
          const cube = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), blockMats[idx % blockMats.length]);
          addProp(cube, wx, wz, 0.65, size * 0.5, 1.0, 'pyramid', layer.y);
          idx++;
        });
      });
    };
    buildPyramid(-15, -17, 0.55);
    buildPyramid(15, -17, -0.55);

    // Full 10-Pin Studio Bowling Alley (West Meadow)
    this.spawnBowlingPins(stripeMat, coneMat);
  }

  spawnBowlingPins(stripeMat = null, coneMat = null) {
    // Clear existing pins if re-racking
    if (this.bowlingPins.length) {
      this.bowlingPins.forEach((p) => {
        this.scene.remove(p.mesh);
        const i = this.dynamicProps.indexOf(p);
        if (i !== -1) this.dynamicProps.splice(i, 1);
      });
      this.bowlingPins = [];
    }

    const sMat = stripeMat || new THREE.MeshStandardMaterial({ color: 0xFFF4E4, roughness: 0.4 });
    const cMat = coneMat || new THREE.MeshStandardMaterial({ color: 0xF25C24, roughness: 0.45 });

    const { originX, originZ, yaw } = WORLD_CONFIG.bowling;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);

    // Classic 1-2-3-4 triangle rack
    const layout = [
      [0, 0],
      [-0.75, 1.18], [0.75, 1.18],
      [-1.5, 2.36], [0, 2.36], [1.5, 2.36],
      [-2.25, 3.54], [-0.75, 3.54], [0.75, 3.54], [2.25, 3.54]
    ];

    layout.forEach(([lx, lz]) => {
      const wx = originX + lx * cos + lz * sin;
      const wz = originZ - lx * sin + lz * cos;

      const pin = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.31, 1.25, 10), sMat);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.18, 10), cMat);
      neck.position.y = 0.26;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 10, 10), sMat);
      head.position.y = 0.64;
      pin.add(body, neck, head);
      pin.position.set(wx, 0.64, wz);
      pin.castShadow = true;
      this.scene.add(pin);

      const item = {
        mesh: pin,
        kind: 'pin',
        x: wx,
        y: 0.64,
        z: wz,
        originX: wx,
        originZ: wz,
        baseY: 0.64,
        vx: 0,
        vy: 0,
        vz: 0,
        rotVelX: 0,
        rotVelZ: 0,
        radius: 0.42,
        mass: 0.65,
        sleeping: false,
        hitCooldown: 0
      };
      this.dynamicProps.push(item);
      this.bowlingPins.push(item);
    });

    this.bowlingStrikeAwarded = false;
    this.bowlingResetTimer = 0;
  }

  /* ---------- Build Stylized Drivable Studio Rover ---------- */
  buildCar() {
    this.carGroup = new THREE.Group();
    this.carBody = new THREE.Group();
    this.carGroup.add(this.carBody);

    const persimmonMat = new THREE.MeshStandardMaterial({ color: 0xF25C24, roughness: 0.36, metalness: 0.08 });
    const inkMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.52, metalness: 0.18 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xFFF4E4, roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xFFCA28, roughness: 0.3, metalness: 0.28 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x1E2642, roughness: 0.15, metalness: 0.55 });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xFFF7D1 });
    this.taillightMat = new THREE.MeshBasicMaterial({ color: 0x991B2A });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.46, 3.6), inkMat);
    chassis.position.set(0, 0.56, 0);
    chassis.castShadow = true;
    this.carBody.add(chassis);

    const tub = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.62, 3.25), persimmonMat);
    tub.position.set(0, 0.96, 0.02);
    tub.castShadow = true;
    this.carBody.add(tub);

    const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 1.25), creamMat);
    hoodStripe.position.set(0, 1.28, -0.95);
    this.carBody.add(hoodStripe);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.68, 1.52), creamMat);
    cabin.position.set(0, 1.56, 0.24);
    cabin.castShadow = true;
    this.carBody.add(cabin);

    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.5, 0.1), glassMat);
    frontGlass.position.set(0, 1.56, -0.5);
    frontGlass.rotation.x = -0.18;
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.44, 1.18), glassMat);
    sideGlass.position.set(0, 1.56, 0.24);
    this.carBody.add(frontGlass, sideGlass);

    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.1, 1.15), inkMat);
    rack.position.set(0, 1.94, 0.28);
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.24, 0.65), goldMat);
    cargo.position.set(-0.15, 2.08, 0.28);
    cargo.castShadow = true;
    this.carBody.add(rack, cargo);

    this.antennaPivot = new THREE.Group();
    this.antennaPivot.position.set(0.58, 1.92, 0.72);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 1.15, 6), inkMat);
    rod.position.y = 0.57;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), goldMat);
    tip.position.y = 1.18;
    this.antennaPivot.add(rod, tip);
    this.carBody.add(this.antennaPivot);

    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.24, 0.28), goldMat);
    frontBumper.position.set(0, 0.56, -1.86);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.24, 0.26), inkMat);
    rearBumper.position.set(0, 0.56, 1.84);
    this.carBody.add(frontBumper, rearBumper);

    [-0.62, 0.62].forEach((lx) => {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 12), headlightMat);
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(lx, 0.98, -1.62);
      this.carBody.add(lamp);
    });

    [-0.62, 0.62].forEach((lx) => {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.1), this.taillightMat);
      tail.position.set(lx, 0.98, 1.66);
      this.carBody.add(tail);
    });

    this.flameMat = new THREE.MeshBasicMaterial({ color: 0xFFCA28 });
    this.boostFlames = [-0.42, 0.42].map((fx) => {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.95, 8), this.flameMat);
      f.rotation.x = Math.PI / 2;
      f.position.set(fx, 0.56, 2.3);
      f.visible = false;
      this.carBody.add(f);
      return f;
    });

    const tireGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.38, 16);
    tireGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.41, 10);
    hubGeo.rotateZ(Math.PI / 2);

    this.frontWheelPivots = [];
    this.allWheels = [];

    [
      [-1.02, 0.46, -1.12, true],
      [1.02, 0.46, -1.12, true],
      [-1.02, 0.46, 1.12, false],
      [1.02, 0.46, 1.12, false]
    ].forEach(([wx, wy, wz, isFront]) => {
      const pivot = new THREE.Group();
      pivot.position.set(wx, wy, wz);
      const wheel = new THREE.Group();
      const tire = new THREE.Mesh(tireGeo, inkMat);
      tire.castShadow = true;
      const hub = new THREE.Mesh(hubGeo, goldMat);
      wheel.add(tire, hub);
      pivot.add(wheel);
      this.carGroup.add(pivot);
      this.allWheels.push(wheel);
      if (isFront) this.frontWheelPivots.push(pivot);
    });

    const shadowGeo = new THREE.CircleGeometry(1.78, 20);
    shadowGeo.rotateX(-Math.PI / 2);
    this.carDropShadow = new THREE.Mesh(
      shadowGeo,
      new THREE.MeshBasicMaterial({ color: 0x16111F, transparent: true, opacity: 0.26, depthWrite: false })
    );
    this.carDropShadow.position.set(this.car.x, 0.03, this.car.z);
    this.scene.add(this.carDropShadow);

    this.carGroup.position.set(this.car.x, 0, this.car.z);
    this.carGroup.rotation.y = this.car.yaw;
    this.scene.add(this.carGroup);
  }

  buildParticles() {
    const geo = new THREE.SphereGeometry(0.25, 7, 7);
    for (let i = 0; i < 96; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xFFF4E4, transparent: true, opacity: 0 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particles.push({ mesh, mat, life: 0, maxLife: 0.5, vx: 0, vy: 0, vz: 0, scale: 1 });
    }

    const skidGeo = new THREE.PlaneGeometry(0.32, 0.68);
    skidGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 64; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x16111F, transparent: true, opacity: 0, depthWrite: false });
      const mesh = new THREE.Mesh(skidGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.skidMarks.push({ mesh, mat, life: 0 });
    }
  }

  spawnParticle(x, y, z, vx, vy, vz, colorHex = 0xFFF4E4, maxLife = 0.45, scale = 1) {
    const p = this.particles.find((item) => item.life <= 0);
    if (!p) return;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.scale = scale;
    p.mat.color.setHex(colorHex);
    p.mat.opacity = 0.8;
    p.mesh.position.set(x, y, z);
    p.mesh.scale.setScalar(scale * 0.5);
    p.mesh.visible = true;
  }

  spawnSkid(x, z, yaw) {
    const s = this.skidMarks[this.skidIndex];
    this.skidIndex = (this.skidIndex + 1) % this.skidMarks.length;
    s.life = 3.2;
    s.mat.opacity = 0.28;
    s.mesh.position.set(x, 0.035, z);
    s.mesh.rotation.y = yaw;
    s.mesh.visible = true;
  }

  /* ---------- Inputs, UI & Playable Game Window ---------- */
  bindInputs() {
    const setKey = (code, pressed) => {
      if (this.isPaused) return;
      switch (code) {
        case 'KeyW': case 'ArrowUp': this.keys.up = pressed; break;
        case 'KeyS': case 'ArrowDown': this.keys.down = pressed; break;
        case 'KeyA': case 'ArrowLeft': this.keys.left = pressed; break;
        case 'KeyD': case 'ArrowRight': this.keys.right = pressed; break;
        case 'ShiftLeft': case 'ShiftRight': this.keys.boost = pressed; break;
        case 'Space': this.keys.brake = pressed; break;
        default: break;
      }
    };

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && !this.isPaused) {
        e.preventDefault();
      }

      if (e.code === 'Escape') {
        if (this.openBoothData) { this.closeGameWindow(); return; }
        if (this.el.teleportPanel.classList.contains('is-open')) {
          this.el.teleportPanel.classList.remove('is-open');
          return;
        }
      }

      if (this.isPaused) return;

      if (!this.welcomeDismissed && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        this.dismissWelcome();
      }

      if ((e.code === 'KeyE' || e.code === 'Enter') && this.activeBooth && !e.repeat) {
        e.preventDefault();
        this.openGameWindow(this.activeBooth.data);
        return;
      }

      if (e.code === 'KeyR' && !e.repeat) {
        this.resetCar(true);
        return;
      }

      if (e.code === 'KeyC' && !e.repeat) {
        this.toggleCameraMode();
        return;
      }

      if (e.code === 'KeyH' && !e.repeat) {
        this.audio.playHorn();
        if (this.car.grounded) this.car.vy = 3.2;
        return;
      }

      setKey(e.code, true);
    });

    window.addEventListener('keyup', (e) => setKey(e.code, false));
    window.addEventListener('blur', () => this.clearAllKeys());

    document.querySelectorAll('[data-touch-key]').forEach((btn) => {
      const k = btn.getAttribute('data-touch-key');
      const down = (ev) => {
        ev.preventDefault();
        if (this.isPaused) return;
        this.dismissWelcome();
        this.keys[k] = true;
        btn.classList.add('is-pressed');
      };
      const up = (ev) => {
        ev.preventDefault();
        this.keys[k] = false;
        btn.classList.remove('is-pressed');
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('pointerleave', up);
    });

    this.el.promptPlayBtn?.addEventListener('click', () => {
      if (this.activeBooth) this.openGameWindow(this.activeBooth.data);
    });

    this.el.welcomeClose?.addEventListener('click', () => this.dismissWelcome());
    this.el.resetCarBtn?.addEventListener('click', () => this.resetCar(true));
    this.el.camToggleBtn?.addEventListener('click', () => this.toggleCameraMode());

    this.el.muteBtn?.addEventListener('click', () => {
      this.audio.muted = !this.audio.muted;
      this.el.muteBtn.setAttribute('aria-pressed', String(this.audio.muted));
      this.el.muteBtn.querySelector('.mute-label').textContent = this.audio.muted ? 'SFX Off' : 'SFX On';
    });

    if (this.el.teleportToggle && this.el.teleportPanel) {
      this.el.teleportToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = this.el.teleportPanel.classList.toggle('is-open');
        this.el.teleportToggle.setAttribute('aria-expanded', String(isOpen));
      });
      document.addEventListener('click', (e) => {
        if (!this.el.teleportPanel.contains(e.target) && !this.el.teleportToggle.contains(e.target)) {
          this.el.teleportPanel.classList.remove('is-open');
          this.el.teleportToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    this.el.gwBackBtn?.addEventListener('click', () => this.closeGameWindow());
    this.el.gwBackdrop?.addEventListener('click', (e) => {
      if (e.target === this.el.gwBackdrop) this.closeGameWindow();
    });
    this.el.gwFullscreenBtn?.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        this.el.gwStage.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });
  }

  buildQuickTeleportList() {
    if (!this.el.teleportList) return;
    this.el.teleportList.innerHTML = '';

    WORLD_BOOTHS.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'teleport-item';
      btn.setAttribute('data-booth-id', b.id);
      btn.innerHTML = `
        <img class="teleport-thumb" src="${b.cover}" alt="">
        <span class="teleport-meta">
          <span class="teleport-name">${b.title}</span>
          <span class="teleport-sub">${b.badge}</span>
        </span>
        <span class="teleport-dot" style="background:${b.accent};"></span>
      `;
      btn.addEventListener('click', () => {
        this.el.teleportPanel.classList.remove('is-open');
        this.el.teleportToggle.setAttribute('aria-expanded', 'false');
        this.teleportToBooth(b.id);
      });
      this.el.teleportList.appendChild(btn);
    });
  }

  dismissWelcome() {
    this.welcomeDismissed = true;
    this.el.welcomePill?.classList.add('is-dismissed');
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'chase' ? 'iso' : 'chase';
    if (this.el.camToggleLabel) {
      this.el.camToggleLabel.textContent = this.cameraMode === 'chase' ? 'Chase Cam' : 'Iso Cam';
    }
  }

  clearAllKeys() {
    Object.keys(this.keys).forEach((k) => { this.keys[k] = false; });
    document.querySelectorAll('.touch-btn.is-pressed').forEach((b) => b.classList.remove('is-pressed'));
  }

  resetCar(alsoResetWorld = false) {
    this.car.x = WORLD_CONFIG.spawn.x;
    this.car.y = 0;
    this.car.z = WORLD_CONFIG.spawn.z;
    this.car.vy = 0;
    this.car.yaw = WORLD_CONFIG.spawn.yaw;
    this.car.speed = 0;
    this.car.steer = 0;
    this.car.turboTimer = 0;
    this.car.airTime = 0;
    this.car.grounded = true;

    if (alsoResetWorld) {
      this.spawnKnockableProps();
      this.resetSoccerBall();
    }
    this.burstConfetti(this.car.x, 0.7, this.car.z, 10);
  }

  resetSoccerBall() {
    if (!this.soccerBall) return;
    const sp = WORLD_CONFIG.soccer.ballSpawn;
    this.soccerBall.x = sp.x;
    this.soccerBall.y = this.soccerBall.radius;
    this.soccerBall.z = sp.z;
    this.soccerBall.vx = 0;
    this.soccerBall.vy = 0;
    this.soccerBall.vz = 0;
    this.soccerBall.scored = false;
    this.soccerBall.mesh.position.set(sp.x, this.soccerBall.radius, sp.z);
    this.goalResetTimer = 0;
  }

  teleportToBooth(boothId) {
    const booth = this.booths.find((b) => b.data.id === boothId);
    if (!booth) return;
    this.dismissWelcome();

    this.car.x = booth.padX;
    this.car.z = booth.padZ;
    this.car.y = 0.25;
    this.car.vy = 0;
    this.car.yaw = booth.data.rotY;
    this.car.speed = 0;
    this.car.steer = 0;
    this.car.turboTimer = 0;
    this.car.grounded = true;

    this.burstConfetti(this.car.x, 0.8, this.car.z, 10);
    this.audio.playChime();
  }

  /* ---------- Playable Game Window Lifecycle ---------- */
  openGameWindow(boothData) {
    if (!boothData) return;
    this.openBoothData = boothData;
    this.dismissWelcome();
    this.pauseForGame();

    this.el.gwDot.style.background = boothData.accent;
    this.el.gwTitle.textContent = boothData.title;
    this.el.gwBadge.textContent = boothData.badge;

    if (boothData.itchUrl) {
      this.el.gwItchLink.href = boothData.itchUrl;
      this.el.gwItchLink.hidden = false;
      this.el.gwItchLink.textContent = boothData.kind === 'studio' ? 'itch.io Profile ↗' : 'itch.io ↗';
    } else {
      this.el.gwItchLink.hidden = true;
    }

    if (boothData.githubUrl) {
      this.el.gwGithubLink.href = boothData.githubUrl;
      this.el.gwGithubLink.hidden = false;
    } else {
      this.el.gwGithubLink.hidden = true;
    }

    this.el.gwStage.innerHTML = '';

    if (boothData.playable && boothData.embedUrl) {
      this.el.gwStage.style.aspectRatio = boothData.aspect === '980 / 620' ? '980 / 636' : (boothData.aspect || '16 / 9');
      this.el.gwFullscreenBtn.hidden = false;
      this.el.gwHint.textContent = boothData.controlsHint || 'Click inside the game to focus controls';
      this.el.gwStatus.textContent = '3D World Paused · Live itch.io HTML5 Build';

      const loader = document.createElement('div');
      loader.className = 'game-loading-overlay';
      loader.innerHTML = `
        <img class="game-loading-thumb" src="${boothData.cover}" alt="">
        <div class="game-loading-bar"></div>
        <div class="game-loading-text">Loading ${boothData.title} from itch.io…</div>
      `;

      const iframe = document.createElement('iframe');
      iframe.className = 'game-iframe';
      iframe.src = boothData.embedUrl;
      iframe.title = `${boothData.title} playable embed`;
      iframe.allow = 'autoplay; fullscreen; gamepad; pointer-lock';
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('frameborder', '0');

      let revealed = false;
      const hideLoader = () => {
        if (revealed) return;
        revealed = true;
        loader.classList.add('is-hidden');
        setTimeout(() => loader.remove(), 320);
      };
      iframe.addEventListener('load', hideLoader);
      setTimeout(hideLoader, 4200);

      this.el.gwStage.appendChild(iframe);
      this.el.gwStage.appendChild(loader);
    } else if (boothData.kind === 'download') {
      this.el.gwStage.style.aspectRatio = '16 / 10';
      this.el.gwFullscreenBtn.hidden = true;
      this.el.gwHint.textContent = 'Desktop multiplayer build — download on itch.io or inspect source on GitHub';
      this.el.gwStatus.textContent = '3D World Paused · Showcase Card';

      const panel = document.createElement('div');
      panel.className = 'showcase-panel';
      panel.innerHTML = `
        <div><img class="showcase-art" src="${boothData.cover}" alt="${boothData.title}"></div>
        <div class="showcase-info">
          <h3>${boothData.title}</h3>
          <p>${boothData.tagline}</p>
          <div class="showcase-note">${boothData.note}</div>
          <div class="showcase-tags">${boothData.tags.map((t) => `<span class="showcase-tag">${t}</span>`).join('')}</div>
          <div class="showcase-links">
            <a class="hud-btn hud-btn--gold" href="${boothData.itchUrl}" target="_blank" rel="noopener">Download on itch.io ↗</a>
            ${boothData.githubUrl ? `<a class="hud-btn hud-btn--ink" href="${boothData.githubUrl}" target="_blank" rel="noopener">View Source on GitHub ↗</a>` : ''}
          </div>
          ${boothData.itchWidgetUrl ? `<iframe class="showcase-widget" src="${boothData.itchWidgetUrl}" title="${boothData.title} itch.io widget" frameborder="0"></iframe>` : ''}
        </div>
      `;
      this.el.gwStage.appendChild(panel);
    } else {
      this.el.gwStage.style.aspectRatio = '16 / 10';
      this.el.gwFullscreenBtn.hidden = true;
      this.el.gwHint.textContent = 'Lahore, Pakistan · Unity & C# · Available for freelance & studio work';
      this.el.gwStatus.textContent = '3D World Paused · Dukeelabs Studio Hub';

      const panel = document.createElement('div');
      panel.className = 'showcase-panel';
      panel.innerHTML = `
        <div><img class="showcase-art" src="${boothData.cover}" alt="Dukeelabs Studio Showcase"></div>
        <div class="showcase-info">
          <h3>Dukeelabs Studio</h3>
          <p>${boothData.tagline}</p>
          <p>Want the full editorial breakdown of all 18 builds, C++ SFML coursework, game jam postmortems, and Blender 3D pipeline case studies?</p>
          <div class="showcase-tags">${boothData.tags.map((t) => `<span class="showcase-tag">${t}</span>`).join('')}</div>
          <div class="showcase-links">
            <a class="hud-btn hud-btn--gold" href="mailto:aliyousaaf121@gmail.com">Email Duke</a>
            <a class="hud-btn hud-btn--brand" href="https://fiverr.com/ali_yousaf121" target="_blank" rel="noopener">Hire on Fiverr ↗</a>
            <a class="hud-btn" href="projects.html">All 18 Projects</a>
            <a class="hud-btn" href="game-jams.html">Game Jams</a>
            <a class="hud-btn" href="journal.html">Dev Journal</a>
            <a class="hud-btn" href="project-detail.html">3D Pipeline Case Study</a>
          </div>
        </div>
      `;
      this.el.gwStage.appendChild(panel);
    }

    this.el.gwBackdrop.classList.add('is-open');
    this.el.gwBackdrop.setAttribute('aria-hidden', 'false');
    this.el.prompt?.classList.remove('is-visible');
  }

  closeGameWindow() {
    if (!this.openBoothData) return;

    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }

    this.el.gwStage.querySelectorAll('iframe').forEach((frame) => {
      try { frame.src = 'about:blank'; } catch (_) {}
      frame.remove();
    });
    this.el.gwStage.innerHTML = '';

    this.el.gwBackdrop.classList.remove('is-open');
    this.el.gwBackdrop.setAttribute('aria-hidden', 'true');
    this.openBoothData = null;

    window.focus();
    this.resumeFromGame();
    if (this.activeBooth) this.el.prompt?.classList.add('is-visible');
  }

  pauseForGame() {
    this.isPaused = true;
    this.clearAllKeys();
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  resumeFromGame() {
    if (!this.isPaused) return;
    this.isPaused = false;
    this.clearAllKeys();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  /* ---------- Physics & Playground Simulation ---------- */
  stepPhysics(dt) {
    const c = this.car;

    // 1. Turbo pads & acceleration
    if (c.turboTimer > 0) c.turboTimer = Math.max(0, c.turboTimer - dt);
    if (this.boostCooldown > 0) this.boostCooldown = Math.max(0, this.boostCooldown - dt);

    // Animate scrolling boost pad chevrons
    if (this.boostPadTex) {
      this.boostPadTex.offset.y -= dt * 1.9;
    }

    // Check boost pads
    for (const pad of WORLD_CONFIG.boostPads) {
      const dx = c.x - pad.x;
      const dz = c.z - pad.z;
      if (Math.hypot(dx, dz) < 3.4 && c.y < 0.7 && this.boostCooldown <= 0) {
        c.turboTimer = 1.5;
        this.boostCooldown = 1.1;
        c.speed = Math.max(c.speed, 34);
        this.audio.playBoost();
        this.addScore(25, '⚡ TURBO BOOST! +25');
        this.burstConfetti(c.x, 0.5, c.z, 10);
      }
    }

    const isTurbo = c.turboTimer > 0;
    const isBoost = (this.keys.boost && this.keys.up) || isTurbo;
    const maxFwd = isTurbo ? 37.5 : (isBoost ? 30.5 : 22.0);
    const maxRev = -11.0;
    const accelRate = isTurbo ? 46 : (isBoost ? 38 : 26);
    const brakeRate = 38;

    if (this.keys.up || isTurbo) {
      c.speed += accelRate * dt;
    } else if (this.keys.down) {
      c.speed -= (c.speed > 0.5 ? brakeRate : 19) * dt;
    } else {
      c.speed *= Math.pow(0.085, dt);
      if (Math.abs(c.speed) < 0.08) c.speed = 0;
    }

    if (this.keys.brake) c.speed *= Math.pow(0.035, dt);
    c.speed = Math.max(maxRev, Math.min(maxFwd, c.speed));

    const braking = this.keys.down || this.keys.brake;
    this.taillightMat.color.setHex(braking ? 0xFF334B : 0x7A1826);

    this.flameMat.color.setHex(isTurbo ? 0x2FE0A8 : 0xFFCA28);
    this.boostFlames.forEach((f, idx) => {
      f.visible = isBoost && c.speed > 5;
      if (f.visible) {
        const pulse = (isTurbo ? 1.25 : 0.88) + Math.sin(this.elapsed * 45 + idx) * 0.3;
        f.scale.set(isTurbo ? 1.2 : 1, pulse, isTurbo ? 1.2 : 1);
      }
    });

    // 2. Steering
    const steerInput = (this.keys.left ? 1 : 0) - (this.keys.right ? 1 : 0);
    c.steer += (steerInput * 0.52 - c.steer) * Math.min(1, dt * 11);

    const speedFactor = Math.min(1, Math.abs(c.speed) / 4.2);
    const reverseSign = c.speed >= -0.05 ? 1 : -1;
    const driftBonus = this.keys.brake ? 1.42 : 1.0;
    c.yaw += c.steer * 2.85 * speedFactor * reverseSign * driftBonus * dt;

    const dirX = -Math.sin(c.yaw);
    const dirZ = -Math.cos(c.yaw);
    c.x += dirX * c.speed * dt;
    c.z += dirZ * c.speed * dt;

    // 3. Ramps & Airtime Physics
    let rampGroundY = 0;
    let targetPitch = -((this.keys.up ? 1 : 0) - (this.keys.down ? 1 : 0)) * 0.035;
    let onAnyRamp = false;

    for (const r of WORLD_CONFIG.ramps) {
      const dx = c.x - r.x;
      const dz = c.z - r.z;
      const cos = Math.cos(r.yaw);
      const sin = Math.sin(r.yaw);
      const localX = dx * cos - dz * sin;
      const localZ = dx * sin + dz * cos;

      if (Math.abs(localX) < r.width * 0.55 && Math.abs(localZ) < r.length * 0.52) {
        const t = Math.max(0, Math.min(1, (r.length / 2 - localZ) / r.length));
        const h = t * r.height;
        if (c.y <= h + 0.5) {
          rampGroundY = Math.max(rampGroundY, h);
          onAnyRamp = true;
          targetPitch = 0.22 * Math.sign(Math.cos(c.yaw - r.yaw));
          if (t > 0.8 && Math.abs(c.speed) > 9.5 && c.vy < 4.5) {
            c.vy = Math.min(10.8, Math.abs(c.speed) * 0.42);
            c.grounded = false;
            this.audio.playPop(1.35);
          }
        }
      }
    }

    c.onRamp = onAnyRamp;
    if (!c.grounded || c.y > rampGroundY + 0.02) {
      c.airTime += dt;
      c.vy -= 21 * dt;
      c.y += c.vy * dt;
      if (c.y <= rampGroundY) {
        if (c.airTime > 0.62) {
          this.addScore(50, '✈ BIG AIR! +50');
          this.audio.playChime(659.25);
        }
        if (c.vy < -3.5) {
          for (let i = 0; i < 8; i++) {
            this.spawnParticle(
              c.x + (Math.random() - 0.5) * 1.6,
              0.25,
              c.z + (Math.random() - 0.5) * 1.6,
              (Math.random() - 0.5) * 2.8,
              1.0 + Math.random() * 1.5,
              (Math.random() - 0.5) * 2.8,
              0xFFF4E4,
              0.44,
              1.05
            );
          }
        }
        c.y = rampGroundY;
        c.vy = 0;
        c.airTime = 0;
        c.grounded = true;
      }
    } else {
      c.y = rampGroundY;
      c.airTime = 0;
      c.grounded = true;
    }

    // 4. Aerial Stunt Rings Check
    for (const ring of this.stuntRings) {
      ring.mesh.rotation.z += dt * 0.9;
      if (ring.cooldown > 0) ring.cooldown -= dt;
      if (ring.flash > 0) {
        ring.flash = Math.max(0, ring.flash - dt * 2.2);
        ring.mat.emissiveIntensity = 0.55 + ring.flash * 1.6;
        ring.mesh.scale.setScalar(1 + ring.flash * 0.22);
      }
      const d = Math.hypot(c.x - ring.x, (c.y + 1.0) - ring.y, c.z - ring.z);
      if (d < ring.radius && ring.cooldown <= 0) {
        ring.cooldown = 2.0;
        ring.flash = 1.0;
        this.audio.playFanfare();
        this.burstConfetti(ring.x, ring.y, ring.z, 20);
        this.addScore(75, '🔥 RING JUMP! +75', true);
      }
    }

    // 5. Collectible Stars Check
    for (const s of this.stars) {
      if (s.collected) continue;
      s.mesh.rotation.y += dt * 2.4;
      s.mesh.position.y = s.baseY + Math.sin(this.elapsed * 3.0 + s.phase) * 0.28;
      const d = Math.hypot(c.x - s.x, (c.y + 1.0) - s.mesh.position.y, c.z - s.z);
      if (d < 2.55) {
        s.collected = true;
        s.mesh.visible = false;
        this.starsCollected++;
        if (this.el.starsReadout) {
          this.el.starsReadout.textContent = `★ ${this.starsCollected}/${this.stars.length}`;
        }
        this.burstConfetti(s.x, s.mesh.position.y, s.z, 16);
        if (this.starsCollected === this.stars.length) {
          this.audio.playFanfare();
          this.addScore(300, '🏆 ALL 16 STARS FOUND! +300', true);
        } else {
          this.audio.playChime(523.25 + this.starsCollected * 28);
          this.addScore(50, `★ STAR ${this.starsCollected} / ${this.stars.length}  +50`);
        }
      }
    }

    // 6. Soft circular perimeter boundary (radius 66 around (0, 2))
    const relX = c.x;
    const relZ = c.z - 2;
    const distCenter = Math.hypot(relX, relZ);
    const maxR = 66.2;
    if (distCenter > maxR) {
      const nx = relX / distCenter;
      const nz = relZ / distCenter;
      c.x = nx * maxR;
      c.z = 2 + nz * maxR;
      c.speed *= 0.45;
    }

    // 7. Static Colliders
    const carRadius = 1.44;
    for (const col of this.staticColliders) {
      const dx = c.x - col.x;
      const dz = c.z - col.z;
      const minD = col.radius + carRadius;
      const dist = Math.hypot(dx, dz);
      if (dist < minD && dist > 0.0001) {
        const push = minD - dist;
        c.x += (dx / dist) * push;
        c.z += (dz / dist) * push;
        c.speed *= 0.58;
      }
    }

    // 8. Giant Soccer Ball + Goal Detection
    this.stepSoccerBall(dt, dirX * c.speed, dirZ * c.speed, carRadius);

    // 9. Knockable Toy Props + Chain-Reaction Bowling & Pyramids
    this.stepDynamicProps(dt, dirX * c.speed, dirZ * c.speed, carRadius);

    // 10. Rover visual wheel spin, suspension, dust & skid marks
    c.wheelSpin -= c.speed * dt * 2.1;
    this.frontWheelPivots.forEach((p) => { p.rotation.y = c.steer; });
    this.allWheels.forEach((w) => { w.rotation.x = c.wheelSpin; });

    const targetRoll = -c.steer * Math.min(1, Math.abs(c.speed) / 10) * 0.14;
    c.roll += (targetRoll - c.roll) * Math.min(1, dt * 10);
    c.pitch += (targetPitch - c.pitch) * Math.min(1, dt * 10);

    this.carGroup.position.set(c.x, c.y, c.z);
    this.carGroup.rotation.y = c.yaw;
    this.carBody.rotation.z = c.roll;
    this.carBody.rotation.x = c.pitch;
    this.carBody.position.y = Math.sin(this.elapsed * 14) * (Math.abs(c.speed) > 0.5 ? 0.025 : 0.01);

    this.antennaPivot.rotation.x = Math.min(0.5, Math.max(-0.35, c.speed * 0.02));
    this.antennaPivot.rotation.z = -c.roll * 2.4;

    this.carDropShadow.position.set(c.x, 0.03, c.z);
    this.carDropShadow.scale.setScalar(Math.max(0.5, 1 - c.y * 0.1));

    this.skidTimer -= dt;
    if (c.grounded && Math.abs(c.speed) > 6.5 && this.skidTimer <= 0) {
      const rearX = c.x - dirX * 1.4;
      const rearZ = c.z - dirZ * 1.4;
      const sideX = Math.cos(c.yaw) * 0.72;
      const sideZ = -Math.sin(c.yaw) * 0.72;

      if (isBoost || (this.keys.brake && Math.abs(c.speed) > 5)) {
        this.spawnParticle(
          rearX + (Math.random() - 0.5) * 0.8,
          0.35,
          rearZ + (Math.random() - 0.5) * 0.8,
          -dirX * 1.8,
          1.0 + Math.random(),
          -dirZ * 1.8,
          isTurbo ? 0x2FE0A8 : (isBoost ? 0xFFCA28 : 0xFFF4E4),
          0.44,
          isTurbo ? 1.2 : 0.95
        );
      }

      if ((this.keys.brake || Math.abs(c.steer) > 0.36) && Math.abs(c.speed) > 9.0) {
        this.spawnSkid(rearX + sideX, rearZ + sideZ, c.yaw);
        this.spawnSkid(rearX - sideX, rearZ - sideZ, c.yaw);
      }
      this.skidTimer = 0.052;
    }

    // Update particles & skids
    for (const p of this.particles) {
      if (p.life > 0) {
        p.life -= dt;
        if (p.life <= 0) {
          p.mesh.visible = false;
        } else {
          const t = p.life / p.maxLife;
          p.vy -= 9.5 * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y = Math.max(0.12, p.mesh.position.y + p.vy * dt);
          p.mesh.position.z += p.vz * dt;
          p.mat.opacity = t * 0.78;
          p.mesh.scale.setScalar(p.scale * (1.25 - t * 0.55));
        }
      }
    }

    for (const s of this.skidMarks) {
      if (s.life > 0) {
        s.life -= dt;
        if (s.life <= 0) s.mesh.visible = false;
        else s.mat.opacity = Math.min(0.26, (s.life / 3.2) * 0.28);
      }
    }

    // Update speedometer
    if (this.el.speedReadout) {
      const kmh = Math.round(Math.abs(c.speed) * 3.4);
      this.el.speedReadout.textContent = `${String(kmh).padStart(2, '0')} KM/H`;
      this.el.speedReadout.classList.toggle('is-turbo', isTurbo);
    }
  }

  stepSoccerBall(dt, carVx, carVz, carRadius) {
    const b = this.soccerBall;
    if (!b) return;

    if (this.goalResetTimer > 0) {
      this.goalResetTimer -= dt;
      if (this.goalResetTimer <= 0) {
        this.resetSoccerBall();
        this.burstConfetti(b.x, b.y, b.z, 10);
      }
    }

    // Car kicking the ball!
    const dx = b.x - this.car.x;
    const dz = b.z - this.car.z;
    const minD = b.radius + carRadius;
    const dist = Math.hypot(dx, dz);
    if (dist < minD && dist > 0.001 && this.car.y < b.y + b.radius) {
      const nx = dx / dist;
      const nz = dz / dist;
      const overlap = minD - dist;
      b.x += nx * overlap;
      b.z += nz * overlap;

      const kickPower = Math.max(7.5, Math.abs(this.car.speed) * 1.48);
      b.vx = nx * kickPower + carVx * 0.48;
      b.vz = nz * kickPower + carVz * 0.48;
      b.vy = Math.min(9.5, 2.4 + Math.abs(this.car.speed) * 0.26);
      this.audio.playPop(0.75);
    }

    // Ball integration, gravity & bounce
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    b.vy -= 18 * dt;
    b.y += b.vy * dt;

    if (b.y <= b.radius) {
      b.y = b.radius;
      if (Math.abs(b.vy) > 1.6) {
        b.vy = -b.vy * 0.56;
        this.audio.playPop(0.65);
      } else {
        b.vy = 0;
      }
      const drag = Math.pow(0.28, dt);
      b.vx *= drag;
      b.vz *= drag;
    }

    // Bounce off lot perimeter
    const bd = Math.hypot(b.x, b.z - 2);
    if (bd > 65.5) {
      const nx = b.x / bd;
      const nz = (b.z - 2) / bd;
      b.x = nx * 65.5;
      b.z = 2 + nz * 65.5;
      const dot = b.vx * nx + b.vz * nz;
      b.vx -= 1.6 * dot * nx;
      b.vz -= 1.6 * dot * nz;
    }

    // Bounce off static booth colliders
    for (const col of this.staticColliders) {
      const cdx = b.x - col.x;
      const cdz = b.z - col.z;
      const cd = Math.hypot(cdx, cdz);
      const minC = col.radius + b.radius;
      if (cd < minC && cd > 0.001) {
        const nx = cdx / cd;
        const nz = cdz / cd;
        b.x += nx * (minC - cd);
        b.z += nz * (minC - cd);
        const dot = b.vx * nx + b.vz * nz;
        if (dot < 0) {
          b.vx -= 1.55 * dot * nx;
          b.vz -= 1.55 * dot * nz;
        }
      }
    }

    // True visual rolling rotation
    const horizSpeed = Math.hypot(b.vx, b.vz);
    if (horizSpeed > 0.08) {
      const axis = new THREE.Vector3(b.vz / horizSpeed, 0, -b.vx / horizSpeed);
      b.mesh.rotateOnWorldAxis(axis, (horizSpeed * dt) / b.radius);
    }
    b.mesh.position.set(b.x, b.y, b.z);

    // Goal detection (check ball center inside local goal box)
    if (!b.scored) {
      const g = WORLD_CONFIG.soccer.goal;
      const gdx = b.x - g.x;
      const gdz = b.z - g.z;
      const cos = Math.cos(g.yaw);
      const sin = Math.sin(g.yaw);
      const localX = gdx * cos - gdz * sin;
      const localZ = gdx * sin + gdz * cos;

      if (Math.abs(localX) < g.width * 0.48 && localZ < 0.15 && localZ > -g.depth && b.y < g.height) {
        b.scored = true;
        this.goalsScored++;
        this.goalResetTimer = 2.5;
        this.audio.playFanfare();
        this.burstConfetti(g.x, 2.2, g.z, 26);
        this.addScore(100, `⚽ GOAL!! (#${this.goalsScored}) +100`, true);
      }
    }
  }

  stepDynamicProps(dt, carVx, carVz, carRadius) {
    const c = this.car;

    // 1. Car vs Props
    for (const p of this.dynamicProps) {
      if (p.hitCooldown > 0) p.hitCooldown -= dt;

      const dx = p.x - c.x;
      const dz = p.z - c.z;
      const minD = p.radius + carRadius;
      const dist = Math.hypot(dx, dz);
      if (dist < minD && dist > 0.001 && Math.abs(c.y - (p.y - p.baseY)) < 2.2) {
        p.sleeping = false;
        // Wake nearby pyramid blocks when base gets struck!
        if (p.kind === 'pyramid') {
          this.dynamicProps.forEach((other) => {
            if (other.kind === 'pyramid' && Math.hypot(other.x - p.x, other.z - p.z) < 4.5) {
              other.sleeping = false;
            }
          });
        }
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = minD - dist;
        p.x += nx * overlap;
        p.z += nz * overlap;

        const impact = Math.max(6.2, Math.abs(c.speed) * 1.2) / p.mass;
        p.vx = nx * impact + carVx * 0.42;
        p.vz = nz * impact + carVz * 0.42;
        p.vy = Math.min(8.2, 2.4 + Math.abs(c.speed) * 0.25);
        p.rotVelX = (Math.random() - 0.5) * 12;
        p.rotVelZ = (Math.random() - 0.5) * 12;

        if (p.hitCooldown <= 0) {
          this.audio.playPop(p.kind === 'pin' ? 1.35 : (0.85 + Math.random() * 0.4));
          p.hitCooldown = 0.2;
        }
      }
    }

    // 2. Chain-reaction prop-to-prop impulses (makes bowling strikes & pyramid collapses feel awesome!)
    const n = this.dynamicProps.length;
    for (let i = 0; i < n; i++) {
      const a = this.dynamicProps[i];
      const aMoving = Math.abs(a.vx) > 0.5 || Math.abs(a.vz) > 0.5;
      if (!aMoving) continue;
      for (let j = i + 1; j < n; j++) {
        const b = this.dynamicProps[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const minD = a.radius + b.radius;
        const dSq = dx * dx + dz * dz;
        if (dSq < minD * minD && dSq > 0.0001 && Math.abs(a.y - b.y) < 1.2) {
          const d = Math.sqrt(dSq);
          const nx = dx / d;
          const nz = dz / d;
          b.sleeping = false;
          const push = (minD - d) * 0.5;
          a.x -= nx * push;
          a.z -= nz * push;
          b.x += nx * push;
          b.z += nz * push;

          const relVx = a.vx - b.vx;
          const relVz = a.vz - b.vz;
          const sep = relVx * nx + relVz * nz;
          if (sep > 0) {
            const jImp = sep * 0.78;
            a.vx -= nx * jImp * 0.45;
            a.vz -= nz * jImp * 0.45;
            b.vx += nx * jImp * 0.95;
            b.vz += nz * jImp * 0.95;
            b.vy = Math.max(b.vy, Math.min(4.2, jImp * 0.35));
            b.rotVelX = (Math.random() - 0.5) * 10;
            b.rotVelZ = (Math.random() - 0.5) * 10;
          }
        }
      }
    }

    // 3. Integrate velocities & gravity
    for (const p of this.dynamicProps) {
      if (p.sleeping) continue;
      if (Math.abs(p.vx) > 0.04 || Math.abs(p.vz) > 0.04 || p.y > p.baseY + 0.01 || Math.abs(p.vy) > 0.04) {
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.vy -= 19 * dt;
        p.y += p.vy * dt;

        if (p.y <= p.baseY) {
          p.y = p.baseY;
          if (Math.abs(p.vy) > 1.8) p.vy = -p.vy * 0.36;
          else p.vy = 0;

          const friction = Math.pow(0.06, dt);
          p.vx *= friction;
          p.vz *= friction;
          p.rotVelX *= friction;
          p.rotVelZ *= friction;
        }

        const pd = Math.hypot(p.x, p.z - 2);
        if (pd > 66) {
          p.x = (p.x / pd) * 66;
          p.z = 2 + ((p.z - 2) / pd) * 66;
          p.vx *= -0.5;
          p.vz *= -0.5;
        }

        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.rotation.x += p.rotVelX * dt;
        p.mesh.rotation.z += p.rotVelZ * dt;
      }
    }

    // 4. Bowling Strike Check + Auto Re-Rack
    if (this.bowlingPins.length === 10) {
      if (this.bowlingResetTimer > 0) {
        this.bowlingResetTimer -= dt;
        if (this.bowlingResetTimer <= 0) {
          this.spawnBowlingPins();
        }
      } else if (!this.bowlingStrikeAwarded) {
        let knocked = 0;
        for (const pin of this.bowlingPins) {
          const moved = Math.hypot(pin.x - pin.originX, pin.z - pin.originZ) > 0.65;
          const tilted = Math.abs(pin.mesh.rotation.x) > 0.45 || Math.abs(pin.mesh.rotation.z) > 0.45;
          if (moved || tilted) knocked++;
        }
        if (knocked >= 8) {
          this.bowlingStrikeAwarded = true;
          this.bowlingResetTimer = 3.6;
          this.audio.playFanfare();
          this.burstConfetti(WORLD_CONFIG.bowling.originX, 1.8, WORLD_CONFIG.bowling.originZ, 24);
          this.addScore(100, knocked === 10 ? '🎳 PERFECT STRIKE!! +100' : `🎳 BOWLING STRIKE! (${knocked}/10) +100`, true);
        }
      }
    }
  }

  /* ---------- Booth Proximity & Animations ---------- */
  stepBooths(dt) {
    let found = null;
    let bestD = Infinity;

    for (const b of this.booths) {
      b.topper.rotation.y += dt * 1.1;
      b.topper.position.y = 7.95 + Math.sin(this.elapsed * 2.4 + b.data.x) * 0.26;

      b.beacon.rotation.y += dt * 1.8;
      b.beacon.position.y = 1.85 + Math.sin(this.elapsed * 3.2 + b.data.z) * 0.24;

      const d = Math.hypot(this.car.x - b.padX, this.car.z - b.padZ);
      if (d < b.padRadius && d < bestD) {
        bestD = d;
        found = b;
      }

      const isNear = d < b.padRadius;
      b.rimMat.color.lerp(isNear ? b.activeColor : b.baseColor, Math.min(1, dt * 10));
      const padScale = isNear ? 1.05 + Math.sin(this.elapsed * 8) * 0.02 : 1.0;
      b.padGroup.scale.set(padScale, 1, padScale);
    }

    if (found !== this.activeBooth) {
      this.activeBooth = found;
      if (found) {
        this.dismissWelcome();
        this.audio.playChime();
        this.updateBoothPrompt(found.data);
        this.el.prompt?.classList.add('is-visible');
      } else {
        this.el.prompt?.classList.remove('is-visible');
      }
    }
  }

  updateBoothPrompt(data) {
    if (!this.el.prompt) return;
    this.el.promptThumb.src = data.cover;
    this.el.promptThumb.alt = data.title;
    this.el.promptBadge.textContent = data.badge;
    this.el.promptTitle.textContent = data.title;
    this.el.promptDesc.textContent = data.tagline;
    this.el.promptPlayLabel.textContent = data.playable
      ? 'Play in Window'
      : (data.kind === 'studio' ? 'Open Studio Hub' : 'View Game');
  }

  /* ---------- Smooth Studio Camera ---------- */
  stepCamera(dt) {
    const c = this.car;
    const dirX = -Math.sin(c.yaw);
    const dirZ = -Math.cos(c.yaw);

    let desiredPos;
    let desiredLook;

    if (this.cameraMode === 'iso') {
      desiredPos = new THREE.Vector3(
        c.x + 13 + dirX * c.speed * 0.16,
        21.5,
        c.z + 23 + dirZ * c.speed * 0.16
      );
      desiredLook = new THREE.Vector3(c.x + dirX * 2.5, 1.1, c.z + dirZ * 2.5);
    } else if (this.activeBooth) {
      const b = this.activeBooth.data;
      const outX = Math.sin(b.rotY);
      const outZ = Math.cos(b.rotY);
      desiredPos = new THREE.Vector3(
        c.x + outX * 13.5 + outZ * 3.0,
        9.4,
        c.z + outZ * 13.5 - outX * 3.0
      );
      desiredLook = new THREE.Vector3((c.x + b.x) * 0.5, 2.5, (c.z + b.z) * 0.5);
    } else {
      const dist = 16.0 + Math.min(3.6, Math.abs(c.speed) * 0.11);
      desiredPos = new THREE.Vector3(
        c.x - dirX * dist,
        11.2 + c.y * 0.45,
        c.z - dirZ * dist
      );
      desiredLook = new THREE.Vector3(
        c.x + dirX * 5.8,
        1.7 + c.y * 0.3,
        c.z + dirZ * 5.8
      );
    }

    this.camPos.lerp(desiredPos, Math.min(1, dt * 5.2));
    this.camLook.lerp(desiredLook, Math.min(1, dt * 7.2));

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    const targetFov = c.turboTimer > 0 ? 57 : (this.keys.boost && this.keys.up ? 52 : 46);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();
    }

    this.sunLight.position.set(c.x + 24, 40, c.z + 22);
    this.sunLight.target.position.set(c.x, 0, c.z);
  }

  /* ---------- Animation Loop ---------- */
  loop = (now) => {
    if (this.isPaused) return;
    this.rafId = requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    this.stepPhysics(dt);
    this.stepBooths(dt);
    this.stepCamera(dt);

    this.renderer.render(this.scene, this.camera);
  };

  /* ---------- WebGL Fallback ---------- */
  showWebGLFallback() {
    if (!this.el.fallback || !this.el.fallbackGrid) return;
    this.el.fallback.classList.add('is-active');
    this.el.fallbackGrid.innerHTML = '';

    WORLD_BOOTHS.forEach((b) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'teleport-item';
      card.style.background = '#FFF8EE';
      card.style.border = '2.5px solid #16111F';
      card.style.boxShadow = '4px 4px 0 #16111F';
      card.style.padding = '10px 12px';
      card.innerHTML = `
        <img class="teleport-thumb" src="${b.cover}" alt="">
        <span class="teleport-meta">
          <span class="teleport-name">${b.title}</span>
          <span class="teleport-sub">${b.badge}</span>
        </span>
      `;
      card.addEventListener('click', () => this.openGameWindow(b));
      this.el.fallbackGrid.appendChild(card);
    });
  }

  exposeDebugAPI() {
    window.__DUKE_WORLD__ = {
      booths: WORLD_BOOTHS.map((b) => b.id),
      teleportTo: (id) => this.teleportToBooth(id),
      openBooth: (id) => {
        const found = WORLD_BOOTHS.find((b) => b.id === id);
        if (found) this.openGameWindow(found);
      },
      closeWindow: () => this.closeGameWindow(),
      getState: () => ({
        x: Number(this.car.x.toFixed(2)),
        z: Number(this.car.z.toFixed(2)),
        yaw: Number(this.car.yaw.toFixed(2)),
        speed: Number(this.car.speed.toFixed(2)),
        score: this.score,
        stars: this.starsCollected,
        goals: this.goalsScored,
        isPaused: this.isPaused,
        activeBooth: this.activeBooth?.data.id || null,
        openBooth: this.openBoothData?.id || null
      })
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new DukeWorldEngine();
});
