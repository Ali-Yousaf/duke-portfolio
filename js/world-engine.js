/* ==========================================================================
   Dukeelabs — Drivable 3D Playable Portfolio World Engine
   Three.js tactile toy-scale studio lot with arcade booths, ramps, knockable
   props, minimap fast-travel, and drive-up embedded itch.io game windows.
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
  playChime() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.001, now + i * 0.055);
      gain.gain.linearRampToValueAtTime(0.06, now + i * 0.055 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.055 + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.24);
    });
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
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.1);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }
}

/* ---------- Procedural Canvas Texture Helpers ---------- */
function createGroundTexture() {
  const size = 2048;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Map world coordinates [-64, +64] to [0, size]
  const worldSpan = 128;
  const toPx = (v) => ((v + worldSpan / 2) / worldSpan) * size;
  const scalePx = (v) => (v / worldSpan) * size;

  // Base warm studio paper-sandstone ground
  ctx.fillStyle = '#EFE0C6';
  ctx.fillRect(0, 0, size, size);

  // Subtle architectural drafting grid
  ctx.strokeStyle = 'rgba(22, 17, 31, 0.055)';
  ctx.lineWidth = 2;
  const step = scalePx(4);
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

  // Soft outer grass/studio apron outside main lot ring
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, size, size);
  ctx.arc(toPx(0), toPx(3), scalePx(45.5), 0, Math.PI * 2, true);
  ctx.fillStyle = '#E4CFAF';
  ctx.fill();
  ctx.restore();

  // Main oval/ring studio boulevard connecting all booths
  const drawRoadRing = (strokeStyle, widthWorld, dashWorld = null) => {
    ctx.save();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = scalePx(widthWorld);
    if (dashWorld) ctx.setLineDash(dashWorld.map(scalePx));
    ctx.beginPath();
    ctx.ellipse(toPx(0), toPx(4.5), scalePx(19.5), scalePx(18.5), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  // Cream curb rim + deep ink asphalt road + dashed Duke Gold lane center
  drawRoadRing('#FFF8EE', 10.6);
  drawRoadRing('#16111F', 9.8);
  drawRoadRing('#261E36', 9.0);
  drawRoadRing('#FFCA28', 0.35, [1.8, 1.5]);

  // Central boulevard cross connecting spawn straight to Gravity Falls & Studio Hub
  const drawBoulevard = (x1, z1, x2, z2, w) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#FFF8EE';
    ctx.lineWidth = scalePx(w + 1.2);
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
    ctx.setLineDash([scalePx(1.4), scalePx(1.3)]);
    ctx.beginPath();
    ctx.moveTo(toPx(x1), toPx(z1));
    ctx.lineTo(toPx(x2), toPx(z2));
    ctx.stroke();
    ctx.restore();
  };

  drawBoulevard(0, -18, 0, 26, 6.2);
  drawBoulevard(-23, 3, 23, 3, 5.6);

  // Central Plaza Medallion at (0, 3)
  const cx = toPx(0);
  const cz = toPx(3);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cz, scalePx(8.2), 0, Math.PI * 2);
  ctx.fillStyle = '#FFF8EE';
  ctx.fill();
  ctx.lineWidth = scalePx(0.45);
  ctx.strokeStyle = '#16111F';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cz, scalePx(6.8), 0, Math.PI * 2);
  ctx.fillStyle = '#F25C24';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cz, scalePx(5.1), 0, Math.PI * 2);
  ctx.fillStyle = '#16111F';
  ctx.fill();

  // Studio text on plaza center
  ctx.fillStyle = '#FFF4E4';
  ctx.font = `900 ${Math.round(scalePx(1.55))}px Impact, Arial Black, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DUKEELABS', cx, cz - scalePx(0.65));

  ctx.fillStyle = '#FFCA28';
  ctx.font = `700 ${Math.round(scalePx(0.68))}px monospace`;
  ctx.fillText('STUDIO LOT · 3D', cx, cz + scalePx(1.1));
  ctx.restore();

  // Clean painted directional road chevrons inside the asphalt avenue
  const drawChevron = (x, z, rot = 0) => {
    ctx.save();
    ctx.translate(toPx(x), toPx(z));
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(255, 202, 40, 0.85)';
    ctx.lineWidth = scalePx(0.36);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const w = scalePx(1.2);
    const h = scalePx(0.85);
    ctx.beginPath();
    ctx.moveTo(-w, h);
    ctx.lineTo(0, -h);
    ctx.lineTo(w, h);
    ctx.stroke();
    ctx.restore();
  };

  drawChevron(0, -10.5, 0);
  drawChevron(0, -12.6, 0);
  drawChevron(0, 16.5, 0);
  drawChevron(0, 18.6, 0);

  // Subtle painted parking bay outlines under each booth pad
  WORLD_BOOTHS.forEach((b) => {
    const padX = b.x + Math.sin(b.rotY) * 5.6;
    const padZ = b.z + Math.cos(b.rotY) * 5.6;
    ctx.save();
    ctx.translate(toPx(padX), toPx(padZ));
    ctx.rotate(-b.rotY);
    ctx.fillStyle = 'rgba(22, 17, 31, 0.22)';
    const w = scalePx(5.4);
    const h = scalePx(4.4);
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = b.accent;
    ctx.lineWidth = scalePx(0.28);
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

  // Deep ink marquee board with accent stripe
  ctx.fillStyle = '#16111F';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = booth.accent;
  ctx.fillRect(0, 0, c.width, 16);
  ctx.fillRect(0, c.height - 10, c.width, 10);

  // Badge pill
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

  // Title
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

  ctx.fillStyle = colorHex === 0xF25C24 ? '#F25C24' : '#FFCA28';
  ctx.fillRect(0, 0, 256, 256);

  // Bold racing chevrons
  ctx.fillStyle = '#16111F';
  for (let y = 26; y < 240; y += 64) {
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

/* ---------- Main World Engine ---------- */
class DukeWorldEngine {
  constructor() {
    this.canvas = document.getElementById('world-canvas');
    this.minimapCanvas = document.getElementById('world-minimap');
    this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;
    this.audio = new StudioAudio();

    // State
    this.isPaused = false;
    this.cameraMode = 'chase'; // 'chase' | 'iso'
    this.activeBooth = null;
    this.openBoothData = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.rafId = null;
    this.minimapAccum = 0;
    this.welcomeDismissed = false;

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
      onRamp: false
    };

    // Camera smooth state
    this.camPos = new THREE.Vector3(0, 12, 28);
    this.camLook = new THREE.Vector3(0, 1, 8);

    // Collections
    this.booths = [];
    this.staticColliders = [];
    this.dynamicProps = [];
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

    // Initial render & start loop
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
      welcomePill: document.getElementById('welcome-pill'),
      welcomeClose: document.getElementById('welcome-close'),
      teleportToggle: document.getElementById('teleport-toggle'),
      teleportPanel: document.getElementById('teleport-panel'),
      teleportList: document.getElementById('teleport-list'),
      resetCarBtn: document.getElementById('reset-car-btn'),
      camToggleBtn: document.getElementById('cam-toggle-btn'),
      camToggleLabel: document.getElementById('cam-toggle-label'),
      muteBtn: document.getElementById('mute-btn'),
      // Game window modal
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
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#F5E4CB');
    this.scene.fog = new THREE.Fog('#F5E4CB', 52, 118);

    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.4, 220);
    this.camera.position.copy(this.camPos);

    // Warm sunlit studio lighting
    const hemi = new THREE.HemisphereLight('#FFF8EC', '#D6B896', 1.15);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight('#FFF5E0', 1.85);
    this.sunLight.position.set(22, 36, 20);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 6;
    this.sunLight.shadow.camera.far = 110;
    const d = 34;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Subtle cool rim fill from opposite side for chunky 3D pop
    const rim = new THREE.DirectionalLight('#B8C8FF', 0.45);
    rim.position.set(-28, 16, -24);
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

  /* ---------- Build Studio World ---------- */
  buildWorld() {
    // Ground plane
    const groundGeo = new THREE.PlaneGeometry(128, 128);
    const groundMat = new THREE.MeshStandardMaterial({
      map: createGroundTexture(),
      roughness: 0.92,
      metalness: 0.02
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Build all 9 booths + parking pads
    WORLD_BOOTHS.forEach((data) => this.buildBooth(data));

    // Build giant DUKEELABS skyline block sign at North edge
    this.buildStudioMonument();

    // Build jump ramps
    WORLD_CONFIG.ramps.forEach((r) => this.buildRamp(r));

    // Build perimeter curb bollards & lush low-poly trees/hills
    this.buildPerimeterAndScenery();

    // Build knockable studio cones, crates, dice & pins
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

    // Ground plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.45, 4.0), inkMat);
    plinth.position.set(0, 0.225, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);

    // Main arcade cabinet body
    const body = new THREE.Mesh(new THREE.BoxGeometry(7.0, 5.2, 3.0), inkMat);
    body.position.set(0, 3.0, -0.2);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Accent side cheeks (arcade cabinet silhouette)
    [-3.62, 3.62].forEach((sx) => {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.65, 3.45), accentMat);
      cheek.position.set(sx, 3.15, -0.08);
      cheek.castShadow = true;
      group.add(cheek);
    });

    // Cream frame bezel around game artwork screen
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(6.35, 3.9, 0.24), creamMat);
    bezel.position.set(0, 3.15, 1.32);
    bezel.castShadow = true;
    group.add(bezel);

    // Real game cover art screen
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

    // Arcade deck control ledge in front of screen (cute tactile joystick + buttons!)
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 1.0), accentMat);
    ledge.position.set(0, 1.08, 1.6);
    ledge.castShadow = true;
    group.add(ledge);

    // Mini arcade buttons on ledge
    [-1.4, -0.8, 0.9, 1.45].forEach((bx, idx) => {
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 0.14, 12),
        idx % 2 === 0 ? goldMat : creamMat
      );
      btn.position.set(bx, 1.35, 1.78);
      group.add(btn);
    });

    // Top angled marquee header with CanvasTexture title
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

    // Animated 3D roof topper unique to each game
    const topper = this.createBoothTopper(data.topper, accentMat, goldMat, creamMat, inkMat);
    topper.position.set(0, 7.95, 0);
    group.add(topper);

    this.scene.add(group);

    // Compute world-space Parking Pad right in front of booth
    const padDist = 5.6;
    const padX = data.x + Math.sin(data.rotY) * padDist;
    const padZ = data.z + Math.cos(data.rotY) * padDist;

    const padGroup = new THREE.Group();
    padGroup.position.set(padX, 0.04, padZ);
    padGroup.rotation.y = data.rotY;

    // Pad dark asphalt base
    const padFloor = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.08, 3.8),
      new THREE.MeshStandardMaterial({ color: 0x1E172C, roughness: 0.85 })
    );
    padFloor.receiveShadow = true;
    padGroup.add(padFloor);

    // Glowing border rails (4 bars forming crisp rectangle)
    const rimMat = new THREE.MeshBasicMaterial({ color: data.accentHex });
    const railLongGeo = new THREE.BoxGeometry(5.05, 0.12, 0.22);
    const railShortGeo = new THREE.BoxGeometry(0.22, 0.12, 4.05);
    [
      [0, 0.06, -1.92, railLongGeo],
      [0, 0.06, 1.92, railLongGeo],
      [-2.42, 0.06, 0, railShortGeo],
      [2.42, 0.06, 0, railShortGeo]
    ].forEach(([rx, ry, rz, geo]) => {
      const bar = new THREE.Mesh(geo, rimMat);
      bar.position.set(rx, ry, rz);
      padGroup.add(bar);
    });

    // Hovering diamond beacon above parking pad
    const beaconMat = new THREE.MeshStandardMaterial({
      color: data.playable ? 0xFFCA28 : 0xFFF4E4,
      emissive: data.playable ? 0xB87B0A : 0x332211,
      emissiveIntensity: 0.45,
      roughness: 0.3
    });
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), beaconMat);
    beacon.position.set(0, 1.9, 0);
    beacon.castShadow = true;
    padGroup.add(beacon);

    this.scene.add(padGroup);

    // Static collider for booth cabinet (circle approximation for super smooth sliding)
    this.staticColliders.push({
      x: data.x,
      z: data.z,
      radius: 3.9
    });

    this.booths.push({
      data,
      group,
      topper,
      padGroup,
      padX,
      padZ,
      padRadius: 3.35,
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
      // Studio Star
      const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.78, 0), goldMat);
      const s2 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.12, 10, 24), accentMat);
      s2.rotation.x = Math.PI / 2;
      g.add(s1, s2);
    }
    return g;
  }

  buildStudioMonument() {
    const monument = new THREE.Group();
    monument.position.set(0, 0, -35.5);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(24.5, 1.1, 2.8),
      new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.7 })
    );
    base.position.y = 0.55;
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
      tile.position.set(lx, 2.52, 0);
      tile.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.03;
      tile.castShadow = true;
      monument.add(tile);
    });

    this.scene.add(monument);
    // Keep car out of monument plinth
    for (let cx = -10; cx <= 10; cx += 4) {
      this.staticColliders.push({ x: cx, z: -35.5, radius: 2.3 });
    }
  }

  buildRamp(r) {
    const rampGroup = new THREE.Group();
    rampGroup.position.set(r.x, 0, r.z);
    rampGroup.rotation.y = r.yaw;

    // Wedge body rising from +Z (low entry) to -Z (high lip) in local space
    const shape = new THREE.Shape();
    shape.moveTo(-r.length / 2, 0);
    shape.lineTo(r.length / 2, 0);
    shape.lineTo(r.length / 2, r.height);
    shape.closePath();

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: r.width,
      bevelEnabled: false
    });
    extrudeGeo.rotateY(Math.PI / 2);
    extrudeGeo.translate(-r.width / 2, 0, 0);

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.7 });
    const wedge = new THREE.Mesh(extrudeGeo, bodyMat);
    wedge.castShadow = true;
    wedge.receiveShadow = true;
    rampGroup.add(wedge);

    // Crisp UV-aligned sloped top deck with bold racing chevrons pointing UP the jump
    const slopeLen = Math.hypot(r.length, r.height);
    const slopeAngle = Math.atan2(r.height, r.length);
    const deckGeo = new THREE.PlaneGeometry(r.width - 0.16, slopeLen);
    const deckMat = new THREE.MeshStandardMaterial({
      map: createRampTexture(r.color),
      roughness: 0.45
    });
    const deck = new THREE.Mesh(deckGeo, deckMat);
    deck.position.set(0, r.height / 2 + 0.02, 0);
    deck.rotation.x = -Math.PI / 2 + slopeAngle;
    deck.receiveShadow = true;
    rampGroup.add(deck);

    this.scene.add(rampGroup);
  }

  buildPerimeterAndScenery() {
    const lotR = 45.2;
    const postCount = 44;
    const postGeo = new THREE.CylinderGeometry(0.32, 0.36, 1.15, 10);
    const inkMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.6 });
    const brandMat = new THREE.MeshStandardMaterial({ color: 0xF25C24, roughness: 0.5 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xFFCA28, roughness: 0.4 });

    for (let i = 0; i < postCount; i++) {
      const a = (i / postCount) * Math.PI * 2;
      const px = Math.cos(a) * lotR;
      const pz = 3 + Math.sin(a) * lotR;

      const post = new THREE.Mesh(postGeo, i % 3 === 0 ? brandMat : (i % 3 === 1 ? goldMat : inkMat));
      post.position.set(px, 0.58, pz);
      post.castShadow = true;
      this.scene.add(post);
    }

    // Stylized low-poly pine trees & warm studio hills outside the lot perimeter
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5E3A22, roughness: 0.9 });
    const foliageA = new THREE.MeshStandardMaterial({ color: 0x187846, roughness: 0.78 });
    const foliageB = new THREE.MeshStandardMaterial({ color: 0x22995C, roughness: 0.78 });
    const hillMat = new THREE.MeshStandardMaterial({ color: 0xDFC5A0, roughness: 0.95 });

    const treeAngles = [
      0.12, 0.36, 0.62, 0.88, 1.18, 1.48, 1.76, 2.08, 2.34, 2.66, 2.94,
      3.25, 3.55, 3.82, 4.12, 4.44, 4.78, 5.1, 5.42, 5.74, 6.02
    ];
    treeAngles.forEach((a, idx) => {
      const dist = 48.5 + (idx % 3) * 3.8;
      const tx = Math.cos(a) * dist;
      const tz = 3 + Math.sin(a) * dist;
      const scale = 0.85 + (idx % 4) * 0.22;

      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);
      tree.scale.setScalar(scale);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 1.4, 7), trunkMat);
      trunk.position.y = 0.7;
      trunk.castShadow = true;

      const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.65, 2.8, 7), idx % 2 === 0 ? foliageA : foliageB);
      c1.position.y = 2.45;
      c1.castShadow = true;

      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.3, 7), idx % 2 === 0 ? foliageB : foliageA);
      c2.position.y = 3.95;
      c2.castShadow = true;

      tree.add(trunk, c1, c2);
      this.scene.add(tree);
    });

    // Distant sculptural mounds framing the horizon
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.2;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(12 + (i % 3) * 4, 14, 10), hillMat);
      hill.scale.set(1.4, 0.42, 1.2);
      hill.position.set(Math.cos(a) * 68, -1.5, 3 + Math.sin(a) * 68);
      this.scene.add(hill);
    }
  }

  spawnKnockableProps() {
    // Clear existing dynamic props if resetting
    this.dynamicProps.forEach((p) => this.scene.remove(p.mesh));
    this.dynamicProps = [];

    const coneMat = new THREE.MeshStandardMaterial({ color: 0xF25C24, roughness: 0.45 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xFFF4E4, roughness: 0.45 });
    const crateMat = new THREE.MeshStandardMaterial({ color: 0xFFCA28, roughness: 0.42 });
    const inkMat = new THREE.MeshStandardMaterial({ color: 0x16111F, roughness: 0.55 });
    const cobaltMat = new THREE.MeshStandardMaterial({ color: 0x2447E5, roughness: 0.45 });

    const addProp = (mesh, x, z, radius, baseY, mass = 1) => {
      mesh.position.set(x, baseY, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
      this.dynamicProps.push({
        mesh,
        x,
        y: baseY,
        z,
        baseY,
        vx: 0,
        vy: 0,
        vz: 0,
        rotVelX: 0,
        rotVelZ: 0,
        radius,
        mass,
        hitCooldown: 0
      });
    };

    // Traffic cones flanking central plaza & corners
    const conePositions = [
      [-6.5, 11], [6.5, 11],
      [-7.2, -5.5], [7.2, -5.5],
      [-14.5, 14], [14.5, 14],
      [-17, -4], [17, -4]
    ];
    conePositions.forEach(([x, z]) => {
      const cone = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.85), inkMat);
      base.position.y = -0.45;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.96, 8), coneMat);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.22, 8), stripeMat);
      band.position.y = 0.05;
      cone.add(base, tip, band);
      addProp(cone, x, z, 0.52, 0.52, 0.75);
    });

    // Stackable fun studio crates near East & West plaza curves (fun to smash!)
    const crateClusters = [
      [-13.5, -1.5], [-12.3, -1.5], [-12.9, -2.6],
      [13.5, -1.5], [12.3, -1.5], [12.9, -2.6],
      [-6.5, 22.5], [-5.3, 22.5], [6.5, 22.5], [5.3, 22.5]
    ];
    crateClusters.forEach(([x, z], idx) => {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 1.05, 1.05),
        idx % 3 === 0 ? cobaltMat : (idx % 3 === 1 ? crateMat : coneMat)
      );
      addProp(crate, x, z, 0.66, 0.53, 1.1);
    });

    // Mini bowling pin cluster at south-east curve for playful drifting!
    const pinOriginX = 14.5;
    const pinOriginZ = 20.5;
    const rows = [
      [0, 0],
      [-0.7, 1.1], [0.7, 1.1],
      [-1.4, 2.2], [0, 2.2], [1.4, 2.2]
    ];
    rows.forEach(([ox, oz]) => {
      const pin = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.1, 10), stripeMat);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.16, 10), coneMat);
      neck.position.y = 0.22;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), stripeMat);
      head.position.y = 0.56;
      pin.add(body, neck, head);
      addProp(pin, pinOriginX + ox, pinOriginZ + oz, 0.36, 0.56, 0.65);
    });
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

    // Lower chassis & bumpers (car faces -Z)
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.46, 3.6), inkMat);
    chassis.position.set(0, 0.56, 0);
    chassis.castShadow = true;
    this.carBody.add(chassis);

    // Main Persimmon body tub
    const tub = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.62, 3.25), persimmonMat);
    tub.position.set(0, 0.96, 0.02);
    tub.castShadow = true;
    this.carBody.add(tub);

    // Cream racing hood stripe
    const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 1.25), creamMat);
    hoodStripe.position.set(0, 1.28, -0.95);
    this.carBody.add(hoodStripe);

    // Cabin greenhouse
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.68, 1.52), creamMat);
    cabin.position.set(0, 1.56, 0.24);
    cabin.castShadow = true;
    this.carBody.add(cabin);

    // Dark tinted windows wrap
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.5, 0.1), glassMat);
    frontGlass.position.set(0, 1.56, -0.5);
    frontGlass.rotation.x = -0.18;
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.44, 1.18), glassMat);
    sideGlass.position.set(0, 1.56, 0.24);
    this.carBody.add(frontGlass, sideGlass);

    // Roof rack + mini gold game cartridge cargo
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.1, 1.15), inkMat);
    rack.position.set(0, 1.94, 0.28);
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.24, 0.65), goldMat);
    cargo.position.set(-0.15, 2.08, 0.28);
    cargo.castShadow = true;
    this.carBody.add(rack, cargo);

    // Flexing studio whip antenna
    this.antennaPivot = new THREE.Group();
    this.antennaPivot.position.set(0.58, 1.92, 0.72);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 1.15, 6), inkMat);
    rod.position.y = 0.57;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), goldMat);
    tip.position.y = 1.18;
    this.antennaPivot.add(rod, tip);
    this.carBody.add(this.antennaPivot);

    // Front & rear gold skid bumpers
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.24, 0.28), goldMat);
    frontBumper.position.set(0, 0.56, -1.86);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.24, 0.26), inkMat);
    rearBumper.position.set(0, 0.56, 1.84);
    this.carBody.add(frontBumper, rearBumper);

    // Headlights (at -Z front)
    [-0.62, 0.62].forEach((lx) => {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 12), headlightMat);
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(lx, 0.98, -1.62);
      this.carBody.add(lamp);
    });

    // Taillights (at +Z rear)
    [-0.62, 0.62].forEach((lx) => {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.1), this.taillightMat);
      tail.position.set(lx, 0.98, 1.66);
      this.carBody.add(tail);
    });

    // Boost exhaust flame cones (visible during Shift boost)
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xFFCA28 });
    this.boostFlames = [-0.42, 0.42].map((fx) => {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 8), flameMat);
      f.rotation.x = Math.PI / 2;
      f.position.set(fx, 0.56, 2.25);
      f.visible = false;
      this.carBody.add(f);
      return f;
    });

    // 4 Chunky Wheels (front pair has steering pivots)
    const tireGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.38, 16);
    tireGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.41, 10);
    hubGeo.rotateZ(Math.PI / 2);

    this.frontWheelPivots = [];
    this.allWheels = [];

    const wheelCoords = [
      [-1.02, 0.46, -1.12, true],
      [1.02, 0.46, -1.12, true],
      [-1.02, 0.46, 1.12, false],
      [1.02, 0.46, 1.12, false]
    ];

    wheelCoords.forEach(([wx, wy, wz, isFront]) => {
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

    // Soft ground contact shadow under car (stays on y=0.03 during ramp jumps!)
    const shadowGeo = new THREE.CircleGeometry(1.75, 20);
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
    // Pooled lightweight dust / boost spheres
    const geo = new THREE.SphereGeometry(0.24, 7, 7);
    for (let i = 0; i < 42; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xFFF4E4,
        transparent: true,
        opacity: 0
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        mat,
        life: 0,
        maxLife: 0.5,
        vx: 0,
        vy: 0,
        vz: 0,
        scale: 1
      });
    }

    // Pooled subtle tire skid dots
    const skidGeo = new THREE.PlaneGeometry(0.32, 0.65);
    skidGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 54; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x16111F,
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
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
    p.mat.opacity = 0.72;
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
        case 'KeyW':
        case 'ArrowUp':
          this.keys.up = pressed;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.keys.down = pressed;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.keys.left = pressed;
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.keys.right = pressed;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.keys.boost = pressed;
          break;
        case 'Space':
          this.keys.brake = pressed;
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && !this.isPaused) {
        e.preventDefault();
      }

      // Close game window on Escape
      if (e.code === 'Escape') {
        if (this.openBoothData) {
          this.closeGameWindow();
          return;
        }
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
        // Little celebratory roof jump pulse
        if (this.car.grounded) this.car.vy = 2.4;
        return;
      }

      setKey(e.code, true);
    });

    window.addEventListener('keyup', (e) => {
      setKey(e.code, false);
    });

    window.addEventListener('blur', () => {
      this.clearAllKeys();
    });

    // Touch controls for mobile / tablet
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

    // HUD buttons
    if (this.el.promptPlayBtn) {
      this.el.promptPlayBtn.addEventListener('click', () => {
        if (this.activeBooth) this.openGameWindow(this.activeBooth.data);
      });
    }

    if (this.el.welcomeClose) {
      this.el.welcomeClose.addEventListener('click', () => this.dismissWelcome());
    }

    if (this.el.resetCarBtn) {
      this.el.resetCarBtn.addEventListener('click', () => this.resetCar(true));
    }

    if (this.el.camToggleBtn) {
      this.el.camToggleBtn.addEventListener('click', () => this.toggleCameraMode());
    }

    if (this.el.muteBtn) {
      this.el.muteBtn.addEventListener('click', () => {
        this.audio.muted = !this.audio.muted;
        this.el.muteBtn.setAttribute('aria-pressed', String(this.audio.muted));
        this.el.muteBtn.querySelector('.mute-label').textContent = this.audio.muted ? 'SFX Off' : 'SFX On';
      });
    }

    // Quick Teleport Drawer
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

    // Click on Minimap to teleport straight to nearest booth!
    if (this.minimapCanvas) {
      this.minimapCanvas.addEventListener('click', (e) => {
        if (this.isPaused) return;
        const rect = this.minimapCanvas.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        const worldX = (nx - 0.5) * 96;
        const worldZ = (ny - 0.5) * 96 + 3;

        let nearest = null;
        let bestDist = 11;
        this.booths.forEach((b) => {
          const d = Math.hypot(b.data.x - worldX, b.data.z - worldZ);
          if (d < bestDist) {
            bestDist = d;
            nearest = b;
          }
        });
        if (nearest) {
          this.teleportToBooth(nearest.data.id);
        }
      });
    }

    // Playable Game Window controls
    if (this.el.gwBackBtn) {
      this.el.gwBackBtn.addEventListener('click', () => this.closeGameWindow());
    }
    if (this.el.gwBackdrop) {
      this.el.gwBackdrop.addEventListener('click', (e) => {
        if (e.target === this.el.gwBackdrop) this.closeGameWindow();
      });
    }
    if (this.el.gwFullscreenBtn) {
      this.el.gwFullscreenBtn.addEventListener('click', () => {
        const target = this.el.gwStage;
        if (!document.fullscreenElement) {
          target.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });
    }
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
    Object.keys(this.keys).forEach((k) => {
      this.keys[k] = false;
    });
    document.querySelectorAll('.touch-btn.is-pressed').forEach((b) => b.classList.remove('is-pressed'));
  }

  resetCar(alsoResetProps = false) {
    this.car.x = WORLD_CONFIG.spawn.x;
    this.car.y = 0;
    this.car.z = WORLD_CONFIG.spawn.z;
    this.car.vy = 0;
    this.car.yaw = WORLD_CONFIG.spawn.yaw;
    this.car.speed = 0;
    this.car.steer = 0;
    this.car.grounded = true;
    if (alsoResetProps) this.spawnKnockableProps();
    for (let i = 0; i < 8; i++) {
      this.spawnParticle(
        this.car.x + (Math.random() - 0.5) * 1.6,
        0.5,
        this.car.z + (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 3,
        1.5 + Math.random() * 2,
        (Math.random() - 0.5) * 3,
        0xFFCA28,
        0.55,
        1.15
      );
    }
  }

  teleportToBooth(boothId) {
    const booth = this.booths.find((b) => b.data.id === boothId);
    if (!booth) return;
    this.dismissWelcome();

    // Place rover neatly on the parking pad facing the booth screen!
    this.car.x = booth.padX;
    this.car.z = booth.padZ;
    this.car.y = 0.25;
    this.car.vy = 0;
    // Booth front faces +Z in local (world direction sin(rotY), cos(rotY)).
    // Car front faces -Z in local (world direction -sin(yaw), -cos(yaw)).
    // So to face the booth directly, yaw = rotY!
    this.car.yaw = booth.data.rotY;
    this.car.speed = 0;
    this.car.steer = 0;
    this.car.grounded = true;

    for (let i = 0; i < 10; i++) {
      this.spawnParticle(
        this.car.x + (Math.random() - 0.5) * 2.0,
        0.5,
        this.car.z + (Math.random() - 0.5) * 2.0,
        (Math.random() - 0.5) * 3.5,
        1.6 + Math.random() * 2.2,
        (Math.random() - 0.5) * 3.5,
        0xFFCA28,
        0.6,
        1.2
      );
    }
    this.audio.playChime();
  }

  /* ---------- Playable Game Window Lifecycle ---------- */
  openGameWindow(boothData) {
    if (!boothData) return;
    this.openBoothData = boothData;
    this.dismissWelcome();

    // 1. Pause Three.js animation loop & freeze car inputs so Unity gets 100% GPU/CPU
    this.pauseForGame();

    // 2. Populate Window Chrome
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

    // Reset stage content
    this.el.gwStage.innerHTML = '';

    if (boothData.playable && boothData.embedUrl) {
      this.el.gwStage.style.aspectRatio = boothData.aspect === '980 / 620' ? '980 / 636' : (boothData.aspect || '16 / 9');
      this.el.gwFullscreenBtn.hidden = false;
      this.el.gwHint.textContent = boothData.controlsHint || 'Click inside the game to focus controls';
      this.el.gwStatus.textContent = '3D World Paused · Live itch.io HTML5 Build';

      // Loading curtain while Unity/HTML5 initializes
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
      // Desktop downloadable Unity game (Tic Tac Toe Online)
      this.el.gwStage.style.aspectRatio = '16 / 10';
      this.el.gwFullscreenBtn.hidden = true;
      this.el.gwHint.textContent = 'Desktop multiplayer build — download on itch.io or inspect source on GitHub';
      this.el.gwStatus.textContent = '3D World Paused · Showcase Card';

      const panel = document.createElement('div');
      panel.className = 'showcase-panel';
      panel.innerHTML = `
        <div>
          <img class="showcase-art" src="${boothData.cover}" alt="${boothData.title}">
        </div>
        <div class="showcase-info">
          <h3>${boothData.title}</h3>
          <p>${boothData.tagline}</p>
          <div class="showcase-note">${boothData.note}</div>
          <div class="showcase-tags">
            ${boothData.tags.map((t) => `<span class="showcase-tag">${t}</span>`).join('')}
          </div>
          <div class="showcase-links">
            <a class="hud-btn hud-btn--gold" href="${boothData.itchUrl}" target="_blank" rel="noopener">Download on itch.io ↗</a>
            ${boothData.githubUrl ? `<a class="hud-btn hud-btn--ink" href="${boothData.githubUrl}" target="_blank" rel="noopener">View Source on GitHub ↗</a>` : ''}
          </div>
          ${boothData.itchWidgetUrl ? `<iframe class="showcase-widget" src="${boothData.itchWidgetUrl}" title="${boothData.title} itch.io widget" frameborder="0"></iframe>` : ''}
        </div>
      `;
      this.el.gwStage.appendChild(panel);
    } else {
      // Dukeelabs Studio Garage (About, Classic Portfolio Links & Contact)
      this.el.gwStage.style.aspectRatio = '16 / 10';
      this.el.gwFullscreenBtn.hidden = true;
      this.el.gwHint.textContent = 'Lahore, Pakistan · Unity & C# · Available for freelance & studio work';
      this.el.gwStatus.textContent = '3D World Paused · Dukeelabs Studio Hub';

      const panel = document.createElement('div');
      panel.className = 'showcase-panel';
      panel.innerHTML = `
        <div>
          <img class="showcase-art" src="${boothData.cover}" alt="Dukeelabs Studio Showcase">
        </div>
        <div class="showcase-info">
          <h3>Dukeelabs Studio</h3>
          <p>${boothData.tagline}</p>
          <p>Want the full editorial breakdown of all 18 builds, C++ SFML coursework, game jam postmortems, and Blender 3D pipeline case studies?</p>
          <div class="showcase-tags">
            ${boothData.tags.map((t) => `<span class="showcase-tag">${t}</span>`).join('')}
          </div>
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
    // Hide floating parking prompt while window is open
    this.el.prompt?.classList.remove('is-visible');
  }

  closeGameWindow() {
    if (!this.openBoothData) return;

    // Exit fullscreen if active
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }

    // Explicitly tear down iframe to free Unity WebGL / WASM memory immediately
    const iframes = this.el.gwStage.querySelectorAll('iframe');
    iframes.forEach((frame) => {
      try {
        frame.src = 'about:blank';
      } catch (_) {}
      frame.remove();
    });
    this.el.gwStage.innerHTML = '';

    this.el.gwBackdrop.classList.remove('is-open');
    this.el.gwBackdrop.setAttribute('aria-hidden', 'true');
    this.openBoothData = null;

    // Return focus to main window and resume 3D world
    window.focus();
    this.resumeFromGame();

    if (this.activeBooth) {
      this.el.prompt?.classList.add('is-visible');
    }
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

  /* ---------- Simulation Step ---------- */
  stepPhysics(dt) {
    const c = this.car;

    // 1. Acceleration, reverse, boost, handbrake
    const isBoost = this.keys.boost && this.keys.up;
    const maxFwd = isBoost ? 26.5 : 18.2;
    const maxRev = -9.2;
    const accelRate = isBoost ? 34 : 23;
    const brakeRate = 34;

    if (this.keys.up) {
      c.speed += accelRate * dt;
    } else if (this.keys.down) {
      c.speed -= (c.speed > 0.5 ? brakeRate : 17) * dt;
    } else {
      // Natural rolling drag
      const drag = Math.pow(0.08, dt);
      c.speed *= drag;
      if (Math.abs(c.speed) < 0.08) c.speed = 0;
    }

    if (this.keys.brake) {
      c.speed *= Math.pow(0.03, dt);
    }

    c.speed = Math.max(maxRev, Math.min(maxFwd, c.speed));

    // Taillight brightness on brake/reverse
    const braking = this.keys.down || this.keys.brake;
    this.taillightMat.color.setHex(braking ? 0xFF334B : 0x7A1826);

    // Boost flames
    this.boostFlames.forEach((f, idx) => {
      f.visible = isBoost && c.speed > 4;
      if (f.visible) {
        const pulse = 0.8 + Math.sin(this.elapsed * 42 + idx) * 0.28;
        f.scale.set(1, pulse, 1);
      }
    });

    // 2. Steering (smooth wheel pivot + realistic speed-scaled yaw rate)
    const steerInput = (this.keys.left ? 1 : 0) - (this.keys.right ? 1 : 0);
    const targetSteer = steerInput * 0.52;
    c.steer += (targetSteer - c.steer) * Math.min(1, dt * 11);

    const speedFactor = Math.min(1, Math.abs(c.speed) / 4.2);
    const reverseSign = c.speed >= -0.05 ? 1 : -1;
    const driftBonus = this.keys.brake ? 1.38 : 1.0;
    c.yaw += c.steer * 2.85 * speedFactor * reverseSign * driftBonus * dt;

    // 3. Advance horizontal position (local forward is -Z -> world (-sin(yaw), -cos(yaw)))
    const dirX = -Math.sin(c.yaw);
    const dirZ = -Math.cos(c.yaw);
    c.x += dirX * c.speed * dt;
    c.z += dirZ * c.speed * dt;

    // 4. Jump ramps & vertical airtime physics
    let rampGroundY = 0;
    let targetPitch = -((this.keys.up ? 1 : 0) - (this.keys.down ? 1 : 0)) * 0.035;
    let onAnyRamp = false;

    for (const r of WORLD_CONFIG.ramps) {
      // Transform car position into ramp local frame
      const dx = c.x - r.x;
      const dz = c.z - r.z;
      const cos = Math.cos(r.yaw);
      const sin = Math.sin(r.yaw);
      const localX = dx * cos - dz * sin;
      const localZ = dx * sin + dz * cos;

      if (Math.abs(localX) < r.width * 0.54 && Math.abs(localZ) < r.length * 0.52) {
        // Slope rises from localZ = +length/2 (y=0) to localZ = -length/2 (y=height)
        const t = Math.max(0, Math.min(1, (r.length / 2 - localZ) / r.length));
        const h = t * r.height;
        if (c.y <= h + 0.45) {
          rampGroundY = Math.max(rampGroundY, h);
          onAnyRamp = true;
          targetPitch = 0.19 * Math.sign(Math.cos(c.yaw - r.yaw));
          // Launch cleanly when flying off the high lip!
          if (t > 0.82 && Math.abs(c.speed) > 9.5 && c.vy < 3.5) {
            c.vy = Math.min(8.2, Math.abs(c.speed) * 0.36);
            c.grounded = false;
            this.audio.playPop(1.3);
          }
        }
      }
    }

    c.onRamp = onAnyRamp;
    if (!c.grounded || c.y > rampGroundY + 0.02) {
      c.vy -= 21 * dt;
      c.y += c.vy * dt;
      if (c.y <= rampGroundY) {
        if (c.vy < -3.8) {
          // Landing dust puff!
          for (let i = 0; i < 6; i++) {
            this.spawnParticle(
              c.x + (Math.random() - 0.5) * 1.5,
              0.25,
              c.z + (Math.random() - 0.5) * 1.5,
              (Math.random() - 0.5) * 2.4,
              0.9 + Math.random() * 1.2,
              (Math.random() - 0.5) * 2.4,
              0xFFF4E4,
              0.42,
              1.0
            );
          }
        }
        c.y = rampGroundY;
        c.vy = 0;
        c.grounded = true;
      }
    } else {
      c.y = rampGroundY;
      c.grounded = true;
    }

    // 5. Soft circular lot perimeter wall (radius 43.2 around center (0, 3))
    const relX = c.x;
    const relZ = c.z - 3;
    const distCenter = Math.hypot(relX, relZ);
    const maxR = 43.0;
    if (distCenter > maxR) {
      const nx = relX / distCenter;
      const nz = relZ / distCenter;
      c.x = nx * maxR;
      c.z = 3 + nz * maxR;
      c.speed *= 0.45;
    }

    // 6. Static booth cabinet colliders (smooth circle slide)
    const carRadius = 1.42;
    for (const col of this.staticColliders) {
      const dx = c.x - col.x;
      const dz = c.z - col.z;
      const minD = col.radius + carRadius;
      const dist = Math.hypot(dx, dz);
      if (dist < minD && dist > 0.0001) {
        const push = minD - dist;
        c.x += (dx / dist) * push;
        c.z += (dz / dist) * push;
        c.speed *= 0.6;
      }
    }

    // 7. Knockable toy props impulse physics
    const carVx = dirX * c.speed;
    const carVz = dirZ * c.speed;

    for (const p of this.dynamicProps) {
      if (p.hitCooldown > 0) p.hitCooldown -= dt;

      const dx = p.x - c.x;
      const dz = p.z - c.z;
      const minD = p.radius + carRadius;
      const dist = Math.hypot(dx, dz);
      if (dist < minD && dist > 0.001) {
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = minD - dist;
        p.x += nx * overlap;
        p.z += nz * overlap;

        const impact = Math.max(5.5, Math.abs(c.speed) * 1.15) / p.mass;
        p.vx = nx * impact + carVx * 0.4;
        p.vz = nz * impact + carVz * 0.4;
        p.vy = Math.min(7.0, 2.2 + Math.abs(c.speed) * 0.24);
        p.rotVelX = (Math.random() - 0.5) * 11;
        p.rotVelZ = (Math.random() - 0.5) * 11;

        if (p.hitCooldown <= 0) {
          this.audio.playPop(0.85 + Math.random() * 0.45);
          p.hitCooldown = 0.22;
        }
      }

      // Integrate prop velocity + gravity + ground bounce
      if (Math.abs(p.vx) > 0.04 || Math.abs(p.vz) > 0.04 || p.y > p.baseY + 0.01 || Math.abs(p.vy) > 0.04) {
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.vy -= 19 * dt;
        p.y += p.vy * dt;

        if (p.y <= p.baseY) {
          p.y = p.baseY;
          if (Math.abs(p.vy) > 1.8) {
            p.vy = -p.vy * 0.36;
          } else {
            p.vy = 0;
          }
          const friction = Math.pow(0.06, dt);
          p.vx *= friction;
          p.vz *= friction;
          p.rotVelX *= friction;
          p.rotVelZ *= friction;
        }

        // Keep props inside studio lot
        const pd = Math.hypot(p.x, p.z - 3);
        if (pd > 43.2) {
          p.x = (p.x / pd) * 43.2;
          p.z = 3 + ((p.z - 3) / pd) * 43.2;
          p.vx *= -0.5;
          p.vz *= -0.5;
        }

        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.rotation.x += p.rotVelX * dt;
        p.mesh.rotation.z += p.rotVelZ * dt;
      }
    }

    // 8. Visual wheel spin, body roll/pitch, antenna wobble & exhaust/dust
    c.wheelSpin -= c.speed * dt * 2.1;
    this.frontWheelPivots.forEach((p) => {
      p.rotation.y = c.steer;
    });
    this.allWheels.forEach((w) => {
      w.rotation.x = c.wheelSpin;
    });

    const targetRoll = -c.steer * Math.min(1, Math.abs(c.speed) / 10) * 0.14;
    c.roll += (targetRoll - c.roll) * Math.min(1, dt * 10);
    c.pitch += (targetPitch - c.pitch) * Math.min(1, dt * 10);

    this.carGroup.position.set(c.x, c.y, c.z);
    this.carGroup.rotation.y = c.yaw;
    this.carBody.rotation.z = c.roll;
    this.carBody.rotation.x = c.pitch;
    // Gentle engine idle bounce
    this.carBody.position.y = Math.sin(this.elapsed * 14) * (Math.abs(c.speed) > 0.5 ? 0.025 : 0.01);

    // Antenna spring lean
    this.antennaPivot.rotation.x = Math.min(0.45, Math.max(-0.35, c.speed * 0.022));
    this.antennaPivot.rotation.z = -c.roll * 2.4;

    // Ground drop shadow follows horizontally and shrinks slightly when airborne
    this.carDropShadow.position.set(c.x, 0.03, c.z);
    const shadowScale = Math.max(0.55, 1 - c.y * 0.12);
    this.carDropShadow.scale.setScalar(shadowScale);

    // Tire dust & drift skid marks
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
          -dirX * 1.6,
          0.9 + Math.random(),
          -dirZ * 1.6,
          isBoost ? 0xFFCA28 : 0xFFF4E4,
          0.42,
          isBoost ? 1.05 : 0.8
        );
      }

      if ((this.keys.brake || Math.abs(c.steer) > 0.36) && Math.abs(c.speed) > 8.5) {
        this.spawnSkid(rearX + sideX, rearZ + sideZ, c.yaw);
        this.spawnSkid(rearX - sideX, rearZ - sideZ, c.yaw);
      }
      this.skidTimer = 0.055;
    }

    // Update particles & skids
    for (const p of this.particles) {
      if (p.life > 0) {
        p.life -= dt;
        if (p.life <= 0) {
          p.mesh.visible = false;
        } else {
          const t = p.life / p.maxLife;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.mat.opacity = t * 0.65;
          p.mesh.scale.setScalar(p.scale * (1.3 - t * 0.7));
        }
      }
    }

    for (const s of this.skidMarks) {
      if (s.life > 0) {
        s.life -= dt;
        if (s.life <= 0) {
          s.mesh.visible = false;
        } else {
          s.mat.opacity = Math.min(0.26, (s.life / 3.2) * 0.28);
        }
      }
    }

    // Update speed readout in HUD
    if (this.el.speedReadout) {
      const kmh = Math.round(Math.abs(c.speed) * 3.4);
      this.el.speedReadout.textContent = `${String(kmh).padStart(2, '0')} KM/H`;
    }
  }

  /* ---------- Booth Proximity & Animations ---------- */
  stepBooths(dt) {
    let found = null;
    let bestD = Infinity;

    for (const b of this.booths) {
      // Animate unique 3D roof topper
      b.topper.rotation.y += dt * 1.1;
      b.topper.position.y = 7.95 + Math.sin(this.elapsed * 2.4 + b.data.x) * 0.26;

      // Animate floating beacon over parking pad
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
      // Classic fixed-angle 3/4 isometric diorama view
      desiredPos = new THREE.Vector3(
        c.x + 11 + dirX * c.speed * 0.16,
        18.5,
        c.z + 19.5 + dirZ * c.speed * 0.16
      );
      desiredLook = new THREE.Vector3(
        c.x + dirX * 2.2,
        1.1,
        c.z + dirZ * 2.2
      );
    } else if (this.activeBooth) {
      // Parked at a booth: frame rover + giant arcade cabinet cover screen nicely!
      const b = this.activeBooth.data;
      const outX = Math.sin(b.rotY);
      const outZ = Math.cos(b.rotY);
      desiredPos = new THREE.Vector3(
        c.x + outX * 13.5 + outZ * 3.0,
        9.4,
        c.z + outZ * 13.5 - outX * 3.0
      );
      desiredLook = new THREE.Vector3(
        (c.x + b.x) * 0.5,
        2.5,
        (c.z + b.z) * 0.5
      );
    } else {
      // Elevated 3/4 dynamic chase cam (W is always forward, A left, D right)
      const dist = 15.2 + Math.min(2.6, Math.abs(c.speed) * 0.11);
      desiredPos = new THREE.Vector3(
        c.x - dirX * dist,
        10.6 + c.y * 0.4,
        c.z - dirZ * dist
      );
      desiredLook = new THREE.Vector3(
        c.x + dirX * 5.2,
        1.6 + c.y * 0.3,
        c.z + dirZ * 5.2
      );
    }

    const lerpAmt = Math.min(1, dt * 5.2);
    this.camPos.lerp(desiredPos, lerpAmt);
    this.camLook.lerp(desiredLook, Math.min(1, dt * 7.2));

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    // Subtle FOV kick when boosting
    const targetFov = this.keys.boost && this.keys.up ? 52 : 46;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();
    }

    // Keep shadow frustum centered around car for razor-sharp shadows everywhere
    this.sunLight.position.set(c.x + 20, 34, c.z + 18);
    this.sunLight.target.position.set(c.x, 0, c.z);
  }

  /* ---------- Interactive 2D Minimap ---------- */
  renderMinimap() {
    if (!this.minimapCtx) return;
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;

    const toMapX = (x) => ((x / 96) + 0.5) * w;
    const toMapY = (z) => (((z - 3) / 96) + 0.5) * h;

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = '#201830';
    ctx.fillRect(0, 0, w, h);

    // Outer lot ring
    ctx.strokeStyle = 'rgba(255, 244, 228, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.45, 0, Math.PI * 2);
    ctx.stroke();

    // Boulevard loop
    ctx.strokeStyle = 'rgba(255, 202, 40, 0.25)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(toMapX(0), toMapY(4.5), (19.5 / 96) * w, (18.5 / 96) * h, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Booth dots
    this.booths.forEach((b) => {
      const mx = toMapX(b.data.x);
      const my = toMapY(b.data.z);
      const isActive = this.activeBooth === b;

      ctx.beginPath();
      ctx.arc(mx, my, isActive ? 6.5 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? '#FFCA28' : b.data.accent;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#FFF4E4';
      ctx.stroke();
    });

    // Car arrow
    const cx = toMapX(this.car.x);
    const cy = toMapY(this.car.z);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-this.car.yaw);
    ctx.beginPath();
    ctx.moveTo(0, -7.5);
    ctx.lineTo(5, 5.5);
    ctx.lineTo(0, 2.8);
    ctx.lineTo(-5, 5.5);
    ctx.closePath();
    ctx.fillStyle = '#FFCA28';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#16111F';
    ctx.stroke();
    ctx.restore();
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

    // Update 2D minimap at ~20Hz
    this.minimapAccum += dt;
    if (this.minimapAccum >= 0.05) {
      this.minimapAccum = 0;
      this.renderMinimap();
    }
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
        isPaused: this.isPaused,
        cameraMode: this.cameraMode,
        activeBooth: this.activeBooth?.data.id || null,
        openBooth: this.openBoothData?.id || null
      })
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new DukeWorldEngine();
});
