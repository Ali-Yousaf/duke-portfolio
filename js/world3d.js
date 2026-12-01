/* ==========================================================================
   world3d.js — Dukeelabs Persistent Three.js 3D Game Object Stage
   Inspired by Mindstorm Studios: tactile, studio-lit 3D game toys floating
   across sections, reacting to scroll velocity, cursor proximity, clicks,
   manifesto beats, and pixel-aligned DOM perches on the Scoreboard.
   ========================================================================== */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

(function initDuke3DWorld() {
  const canvas = document.getElementById('bg-3d');
  if (!canvas) return;

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isHome = document.body.classList.contains('is-home');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    return; // Graceful fallback to 2D SVG props
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 14);

  // ---------- Warm Tactile Toy-Studio 3-Point Lighting ----------
  const hemiLight = new THREE.HemisphereLight(0xfff6ea, 0x2a1842, 1.25);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.0);
  keyLight.position.set(6, 9, 10);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x74a3ff, 1.1);
  rimLight.position.set(-8, -4, 6);
  scene.add(rimLight);

  const warmBounce = new THREE.PointLight(0xffca28, 0.9, 30);
  warmBounce.position.set(0, -6, 6);
  scene.add(warmBounce);

  // ---------- Tactile Material Helper (Toy-like Satin Plastic / Ceramic) ----------
  function toyMat(hex, roughness = 0.28, metalness = 0.08) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness,
      metalness
    });
  }

  // ---------- Procedural 3D Game Toy Builders ----------

  // 1. Rounded Extruded Hex Tile
  function createHexTile(radius, depth, color) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 4
    });
    geo.center();
    return new THREE.Mesh(geo, toyMat(color, 0.24, 0.06));
  }

  // 2. Colorful 4-Layer Hex Stack (Studio Craft Toy)
  function createHexStack() {
    const group = new THREE.Group();
    const colors = [0x2fe0a8, 0x5b82ff, 0xff4f8b, 0xffca28];
    colors.forEach((col, i) => {
      const tile = createHexTile(0.68, 0.14, col);
      tile.rotation.x = Math.PI / 2;
      tile.position.y = (i - 1.5) * 0.24;
      tile.rotation.z = i * 0.08;
      group.add(tile);
    });
    return group;
  }

  // 3. Studded Toy Game Brick (2x1 Lego-style Block)
  function createToyBrick(color = 0xffca28, studsX = 2, studsZ = 1) {
    const group = new THREE.Group();
    const w = studsX * 0.56;
    const h = 0.44;
    const d = studsZ * 0.56;

    // Rounded bevel box via ExtrudeGeometry
    const r = 0.08;
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2 + r, -d / 2);
    shape.lineTo(w / 2 - r, -d / 2);
    shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
    shape.lineTo(w / 2, d / 2 - r);
    shape.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
    shape.lineTo(-w / 2 + r, d / 2);
    shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
    shape.lineTo(-w / 2, -d / 2 + r);
    shape.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);

    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3
    });
    bodyGeo.center();
    const mat = toyMat(color, 0.22, 0.05);
    const body = new THREE.Mesh(bodyGeo, mat);
    body.rotation.x = Math.PI / 2;
    group.add(body);

    const studGeo = new THREE.CylinderGeometry(0.14, 0.145, 0.16, 18);
    for (let ix = 0; ix < studsX; ix++) {
      for (let iz = 0; iz < studsZ; iz++) {
        const stud = new THREE.Mesh(studGeo, mat);
        stud.position.set(
          (ix - (studsX - 1) / 2) * 0.52,
          h / 2 + 0.09,
          (iz - (studsZ - 1) / 2) * 0.52
        );
        group.add(stud);
      }
    }
    return group;
  }

  // 4. Gravity Falls Cube Character (Gold Beveled Box with Pixel Eyes!)
  function createGravityCube() {
    const group = new THREE.Group();
    const s = 0.84;
    const r = 0.14;
    const shape = new THREE.Shape();
    shape.moveTo(-s / 2 + r, -s / 2);
    shape.lineTo(s / 2 - r, -s / 2);
    shape.quadraticCurveTo(s / 2, -s / 2, s / 2, -s / 2 + r);
    shape.lineTo(s / 2, s / 2 - r);
    shape.quadraticCurveTo(s / 2, s / 2, s / 2 - r, s / 2);
    shape.lineTo(-s / 2 + r, s / 2);
    shape.quadraticCurveTo(-s / 2, s / 2, -s / 2, s / 2 - r);
    shape.lineTo(-s / 2, -s / 2 + r);
    shape.quadraticCurveTo(-s / 2, -s / 2, -s / 2 + r, -s / 2);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.08,
      bevelSegments: 4
    });
    geo.center();
    group.add(new THREE.Mesh(geo, toyMat(0xffca28, 0.24, 0.08)));

    // Cute Dark Eyes on Front & Back
    const eyeGeo = new THREE.BoxGeometry(0.14, 0.2, 0.08);
    const eyeMat = toyMat(0x16111f, 0.15, 0.1);
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.18, 0.05, 0.44);
    eyeR.position.set(0.18, 0.05, 0.44);
    group.add(eyeL, eyeR);

    // Highlight twinkle in eyes
    const glintGeo = new THREE.BoxGeometry(0.05, 0.05, 0.04);
    const glintMat = toyMat(0xfff4e4, 0.1, 0);
    const gL = new THREE.Mesh(glintGeo, glintMat);
    const gR = new THREE.Mesh(glintGeo, glintMat);
    gL.position.set(-0.15, 0.09, 0.48);
    gR.position.set(0.21, 0.09, 0.48);
    group.add(gL, gR);

    return group;
  }

  // 5. Chunky Beveled 5-Point Gold Star (Dungeon / Collectible)
  function createGameStar(color = 0xffca28) {
    const shape = new THREE.Shape();
    const spikes = 5;
    const outer = 0.68;
    const inner = 0.34;
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? outer : inner;
      const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.06,
      bevelSegments: 4
    });
    geo.center();
    return new THREE.Mesh(geo, toyMat(color, 0.2, 0.22));
  }

  // 6. Singularity Event Horizon (Glossy Black Sphere + Violet Accretion Ring)
  function createSingularityOrb() {
    const group = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 28, 28),
      toyMat(0x0c0714, 0.08, 0.35)
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.095, 16, 42),
      new THREE.MeshStandardMaterial({
        color: 0x8b5cf6,
        emissive: 0x4c1d95,
        emissiveIntensity: 0.6,
        roughness: 0.2,
        metalness: 0.25
      })
    );
    ring.rotation.x = Math.PI * 0.38;
    ring.rotation.y = 0.25;
    group.add(core, ring);
    return group;
  }

  // 7. Overdrive Geometric Trio (Cobalt Pyramid + Crimson Cube + White Orbit Ring)
  function createOverdriveCluster() {
    const group = new THREE.Group();
    const pyramid = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.72, 4),
      toyMat(0x2d5bff, 0.22, 0.1)
    );
    pyramid.position.set(-0.32, 0.22, 0);
    pyramid.rotation.z = 0.55;

    const sq = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.48, 0.48),
      toyMat(0xff3347, 0.24, 0.08)
    );
    sq.position.set(0.36, -0.2, 0.12);
    sq.rotation.set(0.4, 0.6, 0.2);

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 20, 20),
      toyMat(0x16111f, 0.12, 0.25)
    );
    orb.position.set(0, 0, -0.1);

    group.add(pyramid, sq, orb);
    return group;
  }

  // 8. Gem Oddesy Faceted Crystal (Vibrant Emerald/Violet Octahedron)
  function createCrystalGem(color = 0x2fe0a8) {
    const geo = new THREE.OctahedronGeometry(0.58, 0);
    geo.scale(0.82, 1.25, 0.82);
    return new THREE.Mesh(geo, toyMat(color, 0.14, 0.28));
  }

  // 9. Tactile Arcade D-Pad Cross
  function createDPad(color = 0xff5b8a) {
    const shape = new THREE.Shape();
    const a = 0.22;
    const b = 0.62;
    shape.moveTo(-a, b);
    shape.lineTo(a, b);
    shape.lineTo(a, a);
    shape.lineTo(b, a);
    shape.lineTo(b, -a);
    shape.lineTo(a, -a);
    shape.lineTo(a, -b);
    shape.lineTo(-a, -b);
    shape.lineTo(-a, -a);
    shape.lineTo(-b, -a);
    shape.lineTo(-b, a);
    shape.lineTo(-a, a);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3
    });
    geo.center();
    return new THREE.Mesh(geo, toyMat(color, 0.24, 0.06));
  }

  // ---------- Viewport Projection Helper ----------
  function getViewDimensions(z = 0) {
    const dist = camera.position.z - z;
    const vFov = (camera.fov * Math.PI) / 180;
    const h = 2 * Math.tan(vFov / 2) * dist;
    const w = h * camera.aspect;
    return { w, h };
  }

  function screenToWorld(clientX, clientY, z = 0) {
    const { w, h } = getViewDimensions(z);
    const nx = (clientX / window.innerWidth) * 2 - 1;
    const ny = -(clientY / window.innerHeight) * 2 + 1;
    return new THREE.Vector3(nx * (w / 2), ny * (h / 2), z);
  }

  // ---------- Ambient Floating Game Toy Fleet ----------
  // Positioned along outer viewport margins so they add kinetic life
  // without ever cluttering or blocking text copy!
  const ambientToys = [];

  function addAmbientToy(mesh, cfg) {
    mesh.scale.setScalar(cfg.scale || 1);
    scene.add(mesh);
    ambientToys.push({
      mesh,
      baseNX: cfg.nx,          // normalized viewport X (-0.46..0.46)
      baseNY: cfg.ny,          // normalized viewport Y
      z: cfg.z || 0,
      parallax: cfg.parallax || 0.22,
      bobAmp: cfg.bobAmp || 0.22,
      bobSpeed: cfg.bobSpeed || 1.2,
      phase: cfg.phase || Math.random() * Math.PI * 2,
      spinX: cfg.spinX || 0.35,
      spinY: cfg.spinY || 0.55,
      spinZ: cfg.spinZ || 0.15,
      baseScale: cfg.scale || 1,
      impulse: 0,
      offsetX: 0,
      offsetY: 0,
      showOnPages: cfg.showOnPages || 'all',
      sectionRange: cfg.sectionRange || null // optional [startFrac, endFrac]
    });
  }

  if (isHome) {
    // Curated outer-margin fleet of Duke's game toys (positioned cleanly outside text columns)
    addAmbientToy(createToyBrick(0xff5b8a, 2, 1), {
      nx: -0.49, ny: 0.36, z: -0.8, scale: 0.76, parallax: 0.34, spinX: 0.4, spinY: 0.65, phase: 0.4
    });
    addAmbientToy(createHexTile(0.58, 0.16, 0x5b82ff), {
      nx: -0.50, ny: -0.26, z: -0.6, scale: 0.78, parallax: 0.46, spinX: 0.5, spinY: 0.4, phase: 1.7
    });
    addAmbientToy(createGravityCube(), {
      nx: 0.49, ny: 0.38, z: -0.6, scale: 0.78, parallax: 0.40, spinX: 0.25, spinY: 0.72, phase: 2.5
    });
    addAmbientToy(createToyBrick(0xffca28, 2, 1), {
      nx: 0.50, ny: -0.30, z: -0.9, scale: 0.74, parallax: 0.32, spinX: 0.45, spinY: 0.5, phase: 3.8
    });
    addAmbientToy(createCrystalGem(0x2fe0a8), {
      nx: -0.48, ny: 0.04, z: -1.1, scale: 0.72, parallax: 0.54, spinX: 0.3, spinY: 0.85, phase: 4.9
    });
    addAmbientToy(createDPad(0xff4f8b), {
      nx: 0.49, ny: 0.06, z: -1.0, scale: 0.70, parallax: 0.50, spinX: 0.42, spinY: 0.6, phase: 5.7
    });
    addAmbientToy(createGameStar(0xffca28), {
      nx: -0.47, ny: -0.42, z: -1.2, scale: 0.68, parallax: 0.60, spinX: 0.32, spinY: 0.78, phase: 1.1
    });
    addAmbientToy(createHexTile(0.54, 0.15, 0x2fe0a8), {
      nx: 0.48, ny: -0.44, z: -0.8, scale: 0.72, parallax: 0.56, spinX: 0.52, spinY: 0.44, phase: 3.1
    });
  } else {
    // Living 3D game toys tucked cleanly into the open right-hand banner zone on secondary pages
    addAmbientToy(createGravityCube(), {
      nx: 0.28, ny: 0.24, z: 0.2, scale: 1.05, parallax: 0.26, spinX: 0.28, spinY: 0.65, phase: 0.5
    });
    addAmbientToy(createHexStack(), {
      nx: 0.41, ny: 0.14, z: -0.3, scale: 0.92, parallax: 0.34, spinX: 0.32, spinY: 0.52, phase: 2.1
    });
    addAmbientToy(createToyBrick(0xffca28, 2, 1), {
      nx: 0.17, ny: 0.34, z: -0.6, scale: 0.88, parallax: 0.22, spinX: 0.42, spinY: 0.58, phase: 3.9
    });
    addAmbientToy(createCrystalGem(0x2fe0a8), {
      nx: 0.36, ny: 0.36, z: -0.9, scale: 0.78, parallax: 0.38, spinX: 0.36, spinY: 0.82, phase: 5.1
    });
  }

  // ---------- DOM-Anchored 3D Perches (Scoreboard Rows + Manifesto Inline Pop!) ----------
  // Each DOM element with [data-3d-anchor] gets its own dedicated lit 3D toy
  // projected pixel-accurately onto the element's live bounding box!
  const anchorBuilders = {
    'hex-stack': () => createHexStack(),
    'brick': () => createToyBrick(0xffca28, 2, 1),
    'star': () => createGameStar(0xffca28),
    'singularity': () => createSingularityOrb(),
    'gravity-cube': () => createGravityCube(),
    'overdrive': () => createOverdriveCluster(),
    'crystal': () => createCrystalGem(0x2fe0a8),
    'dpad': () => createDPad(0xff5b8a)
  };

  const anchoredToys = [];
  document.querySelectorAll('[data-3d-anchor]').forEach((el, idx) => {
    const type = el.getAttribute('data-3d-anchor');
    const scaleAttr = parseFloat(el.getAttribute('data-3d-scale') || '1.05');
    const build = anchorBuilders[type];
    if (!build) return;
    const mesh = build();
    mesh.scale.setScalar(0.001);
    scene.add(mesh);
    anchoredToys.push({
      el,
      mesh,
      targetScale: scaleAttr,
      currentScale: 0.001,
      phase: idx * 1.35,
      impulse: 0
    });
  });

  // ---------- Scroll & Pointer Physics State ----------
  let lastScrollY = window.scrollY || 0;
  let scrollVel = 0;
  let smoothScrollY = lastScrollY;
  const mouse = { x: -9999, y: -9999, nx: 0, ny: 0, active: false };

  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.nx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ny = -(e.clientY / window.innerHeight) * 2 + 1;
    mouse.active = true;
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    mouse.active = false;
  });

  // Playful click-to-spin impulse when clicking anywhere on background!
  window.addEventListener('pointerdown', (e) => {
    const tag = e.target && e.target.tagName;
    if (['A', 'BUTTON', 'INPUT', 'CANVAS'].includes(tag)) return;
    const clickWorld = screenToWorld(e.clientX, e.clientY, 0);
    ambientToys.forEach((t) => {
      const dist = t.mesh.position.distanceTo(clickWorld);
      if (dist < 6.5) t.impulse = Math.min(8, t.impulse + (6.5 - dist) * 1.1);
    });
    anchoredToys.forEach((a) => {
      const dist = a.mesh.position.distanceTo(clickWorld);
      if (dist < 4.5) a.impulse = Math.min(8, a.impulse + 4.5);
    });
  });

  // Resize handler
  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }
  window.addEventListener('resize', onResize);

  // Flag document that WebGL 3D world is live (cleanly hides 2D SVG fallbacks)
  document.documentElement.classList.add('has-3d-world');

  // ---------- 60fps Studio Animation Loop ----------
  let prevTime = performance.now();

  function animate(now) {
    const dt = Math.min(0.05, (now - prevTime) / 1000);
    prevTime = now;
    const t = now * 0.001;

    const currentScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const rawDelta = currentScrollY - lastScrollY;
    lastScrollY = currentScrollY;

    // Smoothly damped scroll velocity gives tangible physical inertia!
    scrollVel += (rawDelta - scrollVel) * Math.min(1, dt * 10);
    smoothScrollY += (currentScrollY - smoothScrollY) * Math.min(1, dt * 8);

    const { w, h } = getViewDimensions(0);
    const isNarrow = window.innerWidth < 860;
    const pointerWorld = mouse.active ? screenToWorld(mouse.x, mouse.y, 0) : null;

    // Subtle camera breathing tied to mouse parallax
    if (!isReducedMotion && !isNarrow) {
      camera.position.x += ((mouse.active ? mouse.nx * 0.35 : 0) - camera.position.x) * dt * 3;
      camera.position.y += ((mouse.active ? mouse.ny * 0.25 : 0) - camera.position.y) * dt * 3;
      camera.lookAt(0, 0, 0);
    }

    // Check if we're over a light cream reading area on secondary pages -> gently tuck toys wider/smaller
    const overCream = !isHome && currentScrollY > 220;

    // 1. Update Ambient Margin Fleet
    const spanH = h + 5.2;
    for (let i = 0; i < ambientToys.length; i++) {
      const item = ambientToys[i];
      const { w: vw, h: vh } = getViewDimensions(item.z);

      let y;
      let x;
      if (isHome) {
        // Continuous vertical scroll wrap so toys perpetually stream past as you scroll!
        const scrollShift = (smoothScrollY * 0.0072 * item.parallax);
        y = item.baseNY * vh + ((scrollShift + vh * 0.5) % spanH) - vh * 0.5;
        while (y > spanH * 0.5) y -= spanH;
        while (y < -spanH * 0.5) y += spanH;
        x = item.baseNX * vw * (isNarrow ? 1.18 : 1.0);
      } else {
        // Secondary pages: anchored gracefully to the top banner with gentle scroll parallax upward
        y = item.baseNY * vh + smoothScrollY * 0.009 * item.parallax;
        x = item.baseNX * vw * (isNarrow ? 1.05 : 1.0);
      }

      if (!isReducedMotion) {
        y += Math.sin(t * item.bobSpeed + item.phase) * item.bobAmp;
        x += Math.cos(t * item.bobSpeed * 0.7 + item.phase) * (item.bobAmp * 0.45);
      }

      // Cursor gentle repulsion spring
      let repX = 0;
      let repY = 0;
      if (pointerWorld && !isReducedMotion) {
        const dx = x - pointerWorld.x;
        const dy = y - pointerWorld.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 3.4 && dist > 0.01) {
          const push = (1 - dist / 3.4) * 1.15;
          repX = (dx / dist) * push;
          repY = (dy / dist) * push;
        }
      }

      item.offsetX += (repX - item.offsetX) * Math.min(1, dt * 7);
      item.offsetY += (repY - item.offsetY) * Math.min(1, dt * 7);

      item.mesh.position.set(x + item.offsetX, y + item.offsetY, item.z);

      const targetScale = isNarrow ? 0.001 : item.baseScale;
      const popScale = targetScale * (1 + item.impulse * 0.05);
      item.mesh.scale.setScalar(
        item.mesh.scale.x + (popScale - item.mesh.scale.x) * Math.min(1, dt * 8)
      );
      item.mesh.visible = item.mesh.scale.x > 0.02;

      if (!isReducedMotion) {
        const velTorque = Math.max(-0.18, Math.min(0.18, scrollVel * 0.0024));
        item.mesh.rotation.x += (item.spinX * dt) + velTorque + item.impulse * dt * 1.6;
        item.mesh.rotation.y += (item.spinY * dt) + Math.abs(velTorque) * 0.65 + item.impulse * dt * 2.2;
        item.mesh.rotation.z += item.spinZ * dt;
      }
      item.impulse *= Math.pow(0.06, dt);
    }

    // 2. Update DOM-Anchored 3D Toys (Scoreboard Perches & Manifesto Inline Stage!)
    for (let i = 0; i < anchoredToys.length; i++) {
      const a = anchoredToys[i];
      const rect = a.el.getBoundingClientRect();
      const cs = window.getComputedStyle(a.el);
      const beatParent = a.el.closest('.manifesto-beat');
      const beatOpacity = beatParent ? parseFloat(window.getComputedStyle(beatParent).opacity || '1') : 1;
      const effOpacity = parseFloat(cs.opacity || '1') * beatOpacity;
      const isVisible =
        rect.width > 12 &&
        rect.height > 12 &&
        rect.bottom > -80 &&
        rect.top < window.innerHeight + 80 &&
        effOpacity > 0.12 &&
        cs.display !== 'none' &&
        cs.visibility !== 'hidden' &&
        (!beatParent || window.getComputedStyle(beatParent).display !== 'none');

      if (isVisible) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const pos = screenToWorld(cx, cy, 0.8);
        const bob = isReducedMotion ? 0 : Math.sin(t * 2.0 + a.phase) * 0.14;
        a.mesh.position.set(pos.x, pos.y + bob, 0.8);

        // Scale proportionally to viewport & anchor opacity (for sticky manifesto beat pop!)
        const responsiveMult = Math.min(1.18, Math.max(0.68, rect.width / 112));
        const goalScale = a.targetScale * responsiveMult * effOpacity * (1 + a.impulse * 0.05);
        a.currentScale += (goalScale - a.currentScale) * Math.min(1, dt * 12);
        a.mesh.scale.setScalar(Math.max(0.001, a.currentScale));
        a.mesh.visible = true;

        if (!isReducedMotion) {
          const velBoost = Math.max(-0.14, Math.min(0.14, scrollVel * 0.002));
          a.mesh.rotation.y += 0.78 * dt + Math.abs(velBoost) * 0.7 + a.impulse * dt * 2.5;
          a.mesh.rotation.x = Math.sin(t * 1.1 + a.phase) * 0.36 + velBoost * 2.4;
          a.mesh.rotation.z = Math.cos(t * 0.9 + a.phase) * 0.16;
        }
      } else {
        a.currentScale += (0.001 - a.currentScale) * Math.min(1, dt * 14);
        a.mesh.scale.setScalar(Math.max(0.001, a.currentScale));
        a.mesh.visible = a.currentScale > 0.02;
      }

      a.impulse *= Math.pow(0.05, dt);
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();
