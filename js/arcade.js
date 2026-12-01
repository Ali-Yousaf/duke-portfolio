/* ==========================================================================
   arcade.js — Dukeelabs Interactive Hero Playable Mini-Arcade
   4 tactile, 60fps HTML5 Canvas mini-games inspired by Duke's real titles:
     1. Overdrive          — minimalist geometric arena shooter
     2. Gravity Falls      — 90-degree gravity-rotating chamber puzzle
     3. Blade in the Storm — samurai campfire twilight dash-slash
     4. FlapBot            — autonomous AI bird with live sensors (click to take over)
   ========================================================================== */

(function () {
  const canvas = document.getElementById('hero-arcade');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const LOGICAL_W = 480;
  const LOGICAL_H = 360;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let arcadeReady = false;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (arcadeReady) {
      drawCurrentFrame();
    }
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // UI Hooks
  const nameEl   = document.getElementById('arcade-game-name');
  const scoreEl  = document.getElementById('arcade-score');
  const hintEl   = document.getElementById('arcade-hint');
  const linkEl   = document.getElementById('arcade-itch-link');
  const actionEl = document.getElementById('arcade-action-btn');
  const dockBtns = document.querySelectorAll('[data-arcade-game]');

  const GAMES_META = {
    overdrive: {
      name: 'Overdrive',
      hint: 'Move cursor to dodge · Auto-fires · Click to shockwave',
      itch: 'https://monsterduke.itch.io/overdrive',
      actionLabel: 'Reset'
    },
    gravity: {
      name: 'Gravity Falls',
      hint: 'Click or press Space / ← → to rotate gravity 90°',
      itch: 'https://monsterduke.itch.io/gravity-falls',
      actionLabel: 'Rotate ↻'
    },
    blade: {
      name: 'Blade in the Storm',
      hint: 'Click anywhere to dash-slash incoming shadow wisps',
      itch: 'https://monsterduke.itch.io/blade-in-the-storm',
      actionLabel: 'Reset'
    },
    flapbot: {
      name: 'FlapBot AI',
      hint: 'Watching AI sensors · Click canvas or Space to play manually',
      itch: 'https://github.com/Ali-Yousaf/flappy-bird-AI',
      actionLabel: 'AI Mode'
    }
  };

  // Shared Pointer & Input State
  const pointer = { x: LOGICAL_W / 2, y: LOGICAL_H / 2, inside: false, interacted: false };
  const keys = Object.create(null);
  let activeKey = 'overdrive';
  let shakeTime = 0;
  let shakeMag = 0;

  function triggerShake(mag, time) {
    shakeMag = Math.max(shakeMag, mag);
    shakeTime = Math.max(shakeTime, time);
  }

  function getLogicalCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((clientY - rect.top) / rect.height) * LOGICAL_H
    };
  }

  // =========================================================================
  // GAME 1: OVERDRIVE (Minimalist Geometric Arena Shooter)
  // =========================================================================
  const overdrive = {
    player: { x: 240, y: 180, r: 9 },
    bullets: [],
    enemies: [],
    particles: [],
    rings: [],
    score: 0,
    fireTimer: 0,
    spawnTimer: 0.4,
    t: 0,
    reset() {
      this.player = { x: 240, y: 180, r: 9 };
      this.bullets = [];
      this.enemies = [];
      this.particles = [];
      this.rings = [];
      this.score = 0;
      this.fireTimer = 0;
      this.spawnTimer = 0.25;
      this.t = 0;
      for (let i = 0; i < 3; i++) this.spawnEnemy();
    },
    spawnEnemy() {
      const side = Math.floor(Math.random() * 4);
      let x = 0, y = 0;
      if (side === 0) { x = Math.random() * LOGICAL_W; y = -18; }
      else if (side === 1) { x = LOGICAL_W + 18; y = Math.random() * LOGICAL_H; }
      else if (side === 2) { x = Math.random() * LOGICAL_W; y = LOGICAL_H + 18; }
      else { x = -18; y = Math.random() * LOGICAL_H; }
      const isTri = Math.random() > 0.48;
      this.enemies.push({
        x, y,
        type: isTri ? 'tri' : 'sq',
        size: isTri ? 14 : 15,
        speed: isTri ? 74 + Math.random() * 26 : 56 + Math.random() * 20,
        rot: Math.random() * Math.PI * 2,
        hp: isTri ? 1 : 2,
        flash: 0
      });
    },
    burst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 55 + Math.random() * 145;
        this.particles.push({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          life: 0.35 + Math.random() * 0.28, maxLife: 0.6,
          size: 3 + Math.random() * 3.5, color
        });
      }
    },
    click(x, y) {
      // Tactile shockwave pulse clearing nearby threats
      this.rings.push({ x: this.player.x, y: this.player.y, r: 10, maxR: 135, alpha: 1 });
      triggerShake(6, 0.16);
      let cleared = 0;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const en = this.enemies[i];
        const d = Math.hypot(en.x - this.player.x, en.y - this.player.y);
        if (d < 140) {
          this.burst(en.x, en.y, en.type === 'tri' ? '#1E4CE0' : '#FF2E3B', 10);
          this.enemies.splice(i, 1);
          this.score += 15;
          cleared++;
        }
      }
      if (!cleared) {
        this.burst(x, y, '#F25C24', 6);
      }
    },
    update(dt) {
      this.t += dt;
      // Player movement (cursor or smooth attract orbit)
      let tx = this.player.x;
      let ty = this.player.y;
      if (pointer.inside) {
        tx = Math.max(22, Math.min(LOGICAL_W - 22, pointer.x));
        ty = Math.max(22, Math.min(LOGICAL_H - 22, pointer.y));
      } else {
        tx = LOGICAL_W / 2 + Math.cos(this.t * 1.15) * 86;
        ty = LOGICAL_H / 2 + Math.sin(this.t * 1.65) * 58;
      }
      if (keys['KeyW'] || keys['ArrowUp'])    ty = this.player.y - 160 * dt;
      if (keys['KeyS'] || keys['ArrowDown'])  ty = this.player.y + 160 * dt;
      if (keys['KeyA'] || keys['ArrowLeft'])  tx = this.player.x - 160 * dt;
      if (keys['KeyD'] || keys['ArrowRight']) tx = this.player.x + 160 * dt;

      this.player.x += (tx - this.player.x) * Math.min(1, dt * 11);
      this.player.y += (ty - this.player.y) * Math.min(1, dt * 11);

      // Spawn enemies
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.enemies.length < 11) {
        this.spawnEnemy();
        this.spawnTimer = Math.max(0.45, 0.95 - this.score * 0.0008);
      }

      // Auto-fire at nearest enemy
      this.fireTimer -= dt;
      if (this.fireTimer <= 0 && this.enemies.length > 0) {
        let nearest = null;
        let bestD = Infinity;
        for (const en of this.enemies) {
          const d = Math.hypot(en.x - this.player.x, en.y - this.player.y);
          if (d < bestD) { bestD = d; nearest = en; }
        }
        if (nearest) {
          const ang = Math.atan2(nearest.y - this.player.y, nearest.x - this.player.x);
          this.bullets.push({
            x: this.player.x + Math.cos(ang) * 12,
            y: this.player.y + Math.sin(ang) * 12,
            vx: Math.cos(ang) * 430,
            vy: Math.sin(ang) * 430,
            ang
          });
          this.fireTimer = 0.21;
        }
      }

      // Update bullets
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < -20 || b.x > LOGICAL_W + 20 || b.y < -20 || b.y > LOGICAL_H + 20) {
          this.bullets.splice(i, 1);
          continue;
        }
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const en = this.enemies[j];
          if (Math.hypot(b.x - en.x, b.y - en.y) < en.size + 4) {
            en.hp -= 1;
            en.flash = 0.09;
            this.bullets.splice(i, 1);
            if (en.hp <= 0) {
              this.burst(en.x, en.y, en.type === 'tri' ? '#1E4CE0' : '#FF2E3B', 11);
              this.enemies.splice(j, 1);
              this.score += 10;
              triggerShake(3.2, 0.08);
            } else {
              this.burst(b.x, b.y, '#FF2E3B', 4);
            }
            break;
          }
        }
      }

      // Update enemies
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const en = this.enemies[i];
        const ang = Math.atan2(this.player.y - en.y, this.player.x - en.x);
        en.x += Math.cos(ang) * en.speed * dt;
        en.y += Math.sin(ang) * en.speed * dt;
        en.rot += (en.type === 'tri' ? 3.2 : 1.8) * dt;
        if (en.flash > 0) en.flash -= dt;

        if (Math.hypot(en.x - this.player.x, en.y - this.player.y) < en.size + this.player.r - 2) {
          this.burst(this.player.x, this.player.y, '#16111F', 14);
          this.enemies.splice(i, 1);
          this.score = Math.max(0, this.score - 20);
          triggerShake(7, 0.2);
        }
      }

      // Update shockwave rings & particles
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.r += 420 * dt;
        r.alpha = Math.max(0, 1 - r.r / r.maxR);
        if (r.r >= r.maxR) this.rings.splice(i, 1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
    },
    draw() {
      // Crisp Overdrive graph-paper arena
      ctx.fillStyle = '#ECE6DB';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtle rotated blueprint grid matching Overdrive's iconic art
      ctx.save();
      ctx.translate(LOGICAL_W / 2, LOGICAL_H / 2);
      ctx.rotate(-0.07);
      ctx.strokeStyle = 'rgba(22, 17, 31, 0.12)';
      ctx.lineWidth = 1;
      for (let gx = -320; gx <= 320; gx += 32) {
        ctx.beginPath(); ctx.moveTo(gx, -260); ctx.lineTo(gx, 260); ctx.stroke();
      }
      for (let gy = -260; gy <= 260; gy += 32) {
        ctx.beginPath(); ctx.moveTo(-320, gy); ctx.lineTo(320, gy); ctx.stroke();
      }
      ctx.restore();

      // Shockwaves
      for (const r of this.rings) {
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(242, 92, 36, ${r.alpha * 0.85})`;
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Bullets (signature red-halo white streaks from Overdrive!)
      for (const b of this.bullets) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.ang);
        ctx.fillStyle = '#FF2E3B';
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(1, 0, 6.5, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Enemies (Red Squares & Cobalt Triangles)
      for (const en of this.enemies) {
        ctx.save();
        ctx.translate(en.x, en.y);
        ctx.rotate(en.rot);
        if (en.type === 'sq') {
          ctx.fillStyle = 'rgba(22, 17, 31, 0.18)';
          ctx.fillRect(-en.size + 3, -en.size + 5, en.size * 2, en.size * 2);
          ctx.fillStyle = en.flash > 0 ? '#FFFFFF' : '#FF2E3B';
          ctx.fillRect(-en.size, -en.size, en.size * 2, en.size * 2);
        } else {
          ctx.fillStyle = en.flash > 0 ? '#FFFFFF' : '#1645C9';
          ctx.beginPath();
          ctx.moveTo(en.size * 1.25, 0);
          ctx.lineTo(-en.size * 0.9, -en.size * 0.95);
          ctx.lineTo(-en.size * 0.9, en.size * 0.95);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Particles
      for (const p of this.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Player (bold black Overdrive circle with subtle halo)
      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y + 3, this.player.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(22, 17, 31, 0.2)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y, this.player.r, 0, Math.PI * 2);
      ctx.fillStyle = '#110D18';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
    },
    getScoreText() {
      return `SCORE ${String(this.score).padStart(3, '0')}`;
    }
  };

  // =========================================================================
  // GAME 2: GRAVITY FALLS (90-Degree Gravity-Rotating Puzzle)
  // =========================================================================
  const GRAVITY_LEVELS = [
    {
      grid: [
        '########',
        '#P..*..#',
        '####...#',
        '#..#...#',
        '#..#..G#',
        '#.^....#',
        '########'
      ]
    },
    {
      grid: [
        '########',
        '#P....^#',
        '#.###..#',
        '#...*..#',
        '#..###.#',
        '#G.....#',
        '########'
      ]
    },
    {
      grid: [
        '########',
        '#P.#..G#',
        '#..#...#',
        '#.*##..#',
        '#......#',
        '#^..#..#',
        '########'
      ]
    }
  ];

  const gravity = {
    levelIdx: 0,
    cleared: 0,
    dir: 0, // 0: down, 1: left, 2: up, 3: right
    visualAngle: 0,
    targetAngle: 0,
    box: { x: 1, y: 1, vx: 0, vy: 0, sx: 1, sy: 1 },
    stars: [],
    goal: { x: 6, y: 4 },
    walls: [],
    spikes: [],
    particles: [],
    winDelay: 0,
    cols: 8,
    rows: 7,
    cell: 36,
    loadLevel(idx) {
      this.levelIdx = idx % GRAVITY_LEVELS.length;
      const g = GRAVITY_LEVELS[this.levelIdx].grid;
      this.walls = [];
      this.spikes = [];
      this.stars = [];
      this.dir = 0;
      this.visualAngle = 0;
      this.targetAngle = 0;
      this.winDelay = 0;
      for (let r = 0; r < g.length; r++) {
        for (let c = 0; c < g[r].length; c++) {
          const ch = g[r][c];
          if (ch === '#') this.walls.push({ c, r });
          else if (ch === 'P') this.box = { x: c, y: r, vx: 0, vy: 0, sx: 1, sy: 1 };
          else if (ch === 'G') this.goal = { c, r };
          else if (ch === '*') this.stars.push({ c, r, collected: false });
          else if (ch === '^') this.spikes.push({ c, r });
        }
      }
    },
    reset() {
      this.cleared = 0;
      this.particles = [];
      this.loadLevel(0);
    },
    isSolid(c, r) {
      return this.walls.some((w) => w.c === c && w.r === r);
    },
    rotate(step) {
      if (this.winDelay > 0) return;
      this.dir = (this.dir + step + 4) % 4;
      this.targetAngle += step * (Math.PI / 2);
      this.box.sx = 1.22;
      this.box.sy = 0.8;
      triggerShake(2.5, 0.08);
    },
    click(x) {
      this.rotate(x < LOGICAL_W / 2 ? -1 : 1);
    },
    spawnPop(c, r, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 1.6 + Math.random() * 4.2;
        this.particles.push({
          x: c + 0.5, y: r + 0.5,
          vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          life: 0.45, color
        });
      }
    },
    update(dt) {
      this.visualAngle += (this.targetAngle - this.visualAngle) * Math.min(1, dt * 11);
      this.box.sx += (1 - this.box.sx) * Math.min(1, dt * 12);
      this.box.sy += (1 - this.box.sy) * Math.min(1, dt * 12);

      if (this.winDelay > 0) {
        this.winDelay -= dt;
        if (this.winDelay <= 0) this.loadLevel(this.levelIdx + 1);
      } else {
        // Gravity vector in local grid coordinates
        const dirs = [
          { gx: 0, gy: 1 },
          { gx: -1, gy: 0 },
          { gx: 0, gy: -1 },
          { gx: 1, gy: 0 }
        ];
        const gvec = dirs[this.dir];
        const accel = 26;
        this.box.vx = gvec.gx === 0 ? this.box.vx * 0.72 : Math.max(-14, Math.min(14, this.box.vx + gvec.gx * accel * dt));
        this.box.vy = gvec.gy === 0 ? this.box.vy * 0.72 : Math.max(-14, Math.min(14, this.box.vy + gvec.gy * accel * dt));

        // Axis-separated tile collision
        const nx = this.box.x + this.box.vx * dt;
        const checkX = this.box.vx > 0 ? Math.floor(nx + 0.92) : Math.floor(nx + 0.08);
        const curRow = Math.round(this.box.y);
        if (this.isSolid(checkX, curRow)) {
          if (Math.abs(this.box.vx) > 4) { this.box.sx = 0.76; this.box.sy = 1.24; }
          this.box.x = this.box.vx > 0 ? checkX - 1 : checkX + 1;
          this.box.vx = 0;
        } else {
          this.box.x = nx;
        }

        const ny = this.box.y + this.box.vy * dt;
        const checkY = this.box.vy > 0 ? Math.floor(ny + 0.92) : Math.floor(ny + 0.08);
        const curCol = Math.round(this.box.x);
        if (this.isSolid(curCol, checkY)) {
          if (Math.abs(this.box.vy) > 4) { this.box.sx = 1.26; this.box.sy = 0.76; }
          this.box.y = this.box.vy > 0 ? checkY - 1 : checkY + 1;
          this.box.vy = 0;
        } else {
          this.box.y = ny;
        }

        // Collect stars
        for (const st of this.stars) {
          if (!st.collected && Math.hypot(this.box.x - st.c, this.box.y - st.r) < 0.72) {
            st.collected = true;
            this.spawnPop(st.c, st.r, '#FFCA28', 12);
          }
        }
        // Spike reset
        for (const sp of this.spikes) {
          if (Math.hypot(this.box.x - sp.c, this.box.y - sp.r) < 0.62) {
            this.spawnPop(this.box.x, this.box.y, '#FF4F8B', 14);
            triggerShake(6, 0.16);
            this.loadLevel(this.levelIdx);
            break;
          }
        }
        // Goal win!
        if (Math.hypot(this.box.x - this.goal.c, this.box.y - this.goal.r) < 0.65) {
          this.cleared++;
          this.spawnPop(this.goal.c, this.goal.r, '#2FE0A8', 18);
          triggerShake(4, 0.12);
          this.winDelay = 0.55;
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
    },
    draw() {
      ctx.fillStyle = '#150F28';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Ambient stars in background
      ctx.fillStyle = 'rgba(255, 244, 228, 0.22)';
      for (let i = 0; i < 18; i++) {
        const sx = (i * 97 + 23) % LOGICAL_W;
        const sy = (i * 61 + 19) % LOGICAL_H;
        ctx.fillRect(sx, sy, 2, 2);
      }

      const cs = this.cell;
      const bw = this.cols * cs;
      const bh = this.rows * cs;

      ctx.save();
      ctx.translate(LOGICAL_W / 2, LOGICAL_H / 2);
      ctx.rotate(-this.visualAngle);
      ctx.translate(-bw / 2, -bh / 2);

      // Chamber interior
      ctx.fillStyle = '#241942';
      ctx.fillRect(0, 0, bw, bh);

      // Walls
      for (const w of this.walls) {
        ctx.fillStyle = '#4B328A';
        ctx.fillRect(w.c * cs + 1, w.r * cs + 1, cs - 2, cs - 2);
        ctx.fillStyle = '#6B4AC4';
        ctx.fillRect(w.c * cs + 3, w.r * cs + 3, cs - 6, 5);
      }

      // Spikes
      for (const sp of this.spikes) {
        ctx.fillStyle = '#FF4F8B';
        const px = sp.c * cs + cs / 2;
        const py = sp.r * cs + cs / 2;
        ctx.beginPath();
        ctx.moveTo(px, py - 12);
        ctx.lineTo(px + 12, py + 11);
        ctx.lineTo(px - 12, py + 11);
        ctx.closePath();
        ctx.fill();
      }

      // Goal Portal
      const gx = this.goal.c * cs + cs / 2;
      const gy = this.goal.r * cs + cs / 2;
      ctx.fillStyle = '#2FE0A8';
      ctx.beginPath();
      ctx.arc(gx, gy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF4E4';
      ctx.beginPath();
      ctx.arc(gx, gy, 5, 0, Math.PI * 2);
      ctx.fill();

      // Collectible Stars
      for (const st of this.stars) {
        if (st.collected) continue;
        const sx = st.c * cs + cs / 2;
        const sy = st.r * cs + cs / 2;
        ctx.fillStyle = '#FFCA28';
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-7, -7, 14, 14);
        ctx.restore();
      }

      // Player Cube with squash & stretch
      const bx = (this.box.x + 0.5) * cs;
      const by = (this.box.y + 0.5) * cs;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(this.box.sx, this.box.sy);
      ctx.fillStyle = '#FFCA28';
      ctx.fillRect(-13, -13, 26, 26);
      ctx.fillStyle = '#16111F';
      ctx.fillRect(-6, -4, 4, 5);
      ctx.fillRect(3, -4, 4, 5);
      ctx.restore();

      // Particles
      for (const p of this.particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x * cs - 3, p.y * cs - 3, 6, 6);
      }

      ctx.restore();

      // Subtle Left/Right Rotate affordance badges
      ctx.fillStyle = 'rgba(255, 244, 228, 0.45)';
      ctx.font = '700 11px monospace';
      ctx.fillText('↺ CLICK LEFT', 16, LOGICAL_H - 14);
      ctx.fillText('CLICK RIGHT ↻', LOGICAL_W - 110, LOGICAL_H - 14);
    },
    getScoreText() {
      return `LVL ${this.levelIdx + 1} · CLEARED ${this.cleared}`;
    }
  };

  // =========================================================================
  // GAME 3: BLADE IN THE STORM (Twilight Samurai Dash-Slash)
  // =========================================================================
  const blade = {
    samurai: { x: 240, y: 240 },
    slashes: [],
    enemies: [],
    sparks: [],
    score: 0,
    spawnTimer: 0.5,
    t: 0,
    reset() {
      this.samurai = { x: 240, y: 240 };
      this.slashes = [];
      this.enemies = [];
      this.sparks = [];
      this.score = 0;
      this.spawnTimer = 0.35;
      this.t = 0;
      for (let i = 0; i < 3; i++) this.spawnWisp();
    },
    spawnWisp() {
      const left = Math.random() > 0.5;
      this.enemies.push({
        x: left ? -16 : LOGICAL_W + 16,
        y: 120 + Math.random() * 190,
        speed: 48 + Math.random() * 34,
        r: 12
      });
    },
    click(x, y) {
      const sx = this.samurai.x;
      const sy = this.samurai.y;
      const tx = Math.max(36, Math.min(LOGICAL_W - 36, x));
      const ty = Math.max(90, Math.min(LOGICAL_H - 36, y));
      this.slashes.push({ x1: sx, y1: sy, x2: tx, y2: ty, life: 0.28 });
      this.samurai.x = tx;
      this.samurai.y = ty;
      triggerShake(4.5, 0.11);

      // Line-segment hit detection along dash
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const en = this.enemies[i];
        const dx = tx - sx, dy = ty - sy;
        const lenSq = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((en.x - sx) * dx + (en.y - sy) * dy) / lenSq));
        const px = sx + t * dx, py = sy + t * dy;
        if (Math.hypot(en.x - px, en.y - py) < en.r + 24) {
          for (let k = 0; k < 10; k++) {
            const a = Math.random() * Math.PI * 2;
            const spd = 70 + Math.random() * 150;
            this.sparks.push({ x: en.x, y: en.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 0.35 });
          }
          this.enemies.splice(i, 1);
          this.score += 1;
        }
      }
    },
    update(dt) {
      this.t += dt;
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.enemies.length < 7) {
        this.spawnWisp();
        this.spawnTimer = 0.85;
      }

      // Gentle attract slash if untouched
      if (!pointer.interacted && this.enemies.length > 0 && Math.floor(this.t * 1.4) !== Math.floor((this.t - dt) * 1.4)) {
        const target = this.enemies[0];
        if (target && target.x > 40 && target.x < LOGICAL_W - 40) {
          this.click(target.x, target.y);
        }
      }

      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const en = this.enemies[i];
        const ang = Math.atan2(252 - en.y, 240 - en.x);
        en.x += Math.cos(ang) * en.speed * dt;
        en.y += Math.sin(ang) * en.speed * dt;
        if (Math.hypot(en.x - 240, en.y - 252) < 18) {
          this.enemies.splice(i, 1);
        }
      }

      for (let i = this.slashes.length - 1; i >= 0; i--) {
        this.slashes[i].life -= dt;
        if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt;
        if (sp.life <= 0) this.sparks.splice(i, 1);
      }
    },
    draw() {
      // Twilight sky matching Blade in the Storm art
      const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      grad.addColorStop(0, '#1D1836');
      grad.addColorStop(0.75, '#352652');
      grad.addColorStop(1, '#120D1E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Stars
      ctx.fillStyle = 'rgba(255, 244, 228, 0.45)';
      for (let i = 0; i < 16; i++) {
        ctx.fillRect((i * 79 + 30) % LOGICAL_W, (i * 41 + 14) % 150, 2, 2);
      }

      // Torii gate silhouette
      ctx.fillStyle = '#0B0814';
      ctx.fillRect(140, 88, 200, 14);
      ctx.fillRect(156, 114, 168, 10);
      ctx.fillRect(174, 96, 14, 185);
      ctx.fillRect(292, 96, 14, 185);
      ctx.fillRect(0, 278, LOGICAL_W, 82);

      // Campfire glow in center
      const flicker = 1 + Math.sin(this.t * 16) * 0.14;
      ctx.fillStyle = 'rgba(242, 92, 36, 0.22)';
      ctx.beginPath();
      ctx.arc(240, 266, 34 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFCA28';
      ctx.beginPath();
      ctx.arc(240, 270, 9 * flicker, 0, Math.PI * 2);
      ctx.fill();

      // Shadow wisps
      for (const en of this.enemies) {
        ctx.fillStyle = '#0F091A';
        ctx.beginPath();
        ctx.arc(en.x, en.y, en.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FF4F6B';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Glowing eyes
        ctx.fillStyle = '#FF4F6B';
        ctx.fillRect(en.x - 4, en.y - 2, 3, 3);
        ctx.fillRect(en.x + 2, en.y - 2, 3, 3);
      }

      // Slash streaks
      for (const sl of this.slashes) {
        const a = sl.life / 0.28;
        ctx.strokeStyle = `rgba(255, 79, 107, ${a})`;
        ctx.lineWidth = 10 * a;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sl.x1, sl.y1);
        ctx.lineTo(sl.x2, sl.y2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 244, 228, ${a})`;
        ctx.lineWidth = 3.5 * a;
        ctx.stroke();
      }

      // Samurai silhouette with conical hat & crimson blade
      const sx = this.samurai.x, sy = this.samurai.y;
      ctx.fillStyle = '#09060F';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 20);
      ctx.lineTo(sx + 18, sy - 8);
      ctx.lineTo(sx - 18, sy - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(sx - 7, sy - 8, 14, 22);
      ctx.strokeStyle = '#FF5566';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx + 6, sy + 2);
      ctx.lineTo(sx + 22, sy - 5);
      ctx.stroke();

      // Sparks
      for (const sp of this.sparks) {
        ctx.fillStyle = '#FFCA28';
        ctx.fillRect(sp.x - 2, sp.y - 2, 4, 4);
      }
    },
    getScoreText() {
      return `SLASHED ${String(this.score).padStart(2, '0')}`;
    }
  };

  // =========================================================================
  // GAME 4: FLAPBOT AI (Autonomous Neural-Sensor Bird + Manual Takeover)
  // =========================================================================
  const flapbot = {
    bird: { x: 120, y: 170, vy: 0 },
    pipes: [],
    score: 0,
    aiMode: true,
    spawnX: 340,
    reset(keepMode) {
      this.bird = { x: 120, y: 170, vy: 0 };
      this.pipes = [
        { x: 310, gapY: 165, gapH: 96, passed: false },
        { x: 500, gapY: 140, gapH: 96, passed: false }
      ];
      this.score = 0;
      if (!keepMode) this.aiMode = true;
      updateActionLabel();
    },
    flap() {
      this.bird.vy = -245;
    },
    click() {
      if (this.aiMode) {
        this.aiMode = false;
        updateActionLabel();
      }
      this.flap();
    },
    toggleMode() {
      this.aiMode = !this.aiMode;
      this.reset(true);
    },
    update(dt) {
      const nextPipe = this.pipes.find((p) => p.x + 42 > this.bird.x) || this.pipes[0];

      // AI autopilot checks vertical offset to gap center
      if (this.aiMode && nextPipe) {
        if (this.bird.y > nextPipe.gapY + 12 && this.bird.vy > -35) {
          this.flap();
        }
      }

      this.bird.vy += 680 * dt;
      this.bird.y += this.bird.vy * dt;

      for (const p of this.pipes) {
        p.x -= 132 * dt;
        if (!p.passed && p.x + 42 < this.bird.x) {
          p.passed = true;
          this.score++;
        }
      }

      if (this.pipes[0] && this.pipes[0].x < -60) {
        this.pipes.shift();
        const lastX = this.pipes[this.pipes.length - 1].x;
        this.pipes.push({
          x: lastX + 190,
          gapY: 96 + Math.random() * 165,
          gapH: 96,
          passed: false
        });
      }

      // Collision check
      let hit = this.bird.y < 14 || this.bird.y > LOGICAL_H - 14;
      for (const p of this.pipes) {
        if (this.bird.x + 12 > p.x && this.bird.x - 12 < p.x + 42) {
          if (this.bird.y - 11 < p.gapY - p.gapH / 2 || this.bird.y + 11 > p.gapY + p.gapH / 2) {
            hit = true;
          }
        }
      }
      if (hit) {
        triggerShake(5, 0.14);
        this.reset(true);
      }
    },
    draw() {
      // Deep navy FlapBot skyline
      ctx.fillStyle = '#0F1829';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Silhouette skyline
      ctx.fillStyle = '#17233B';
      for (let i = 0; i < 12; i++) {
        const bh = 36 + ((i * 29) % 58);
        ctx.fillRect(i * 42, LOGICAL_H - bh, 36, bh);
      }

      const nextPipe = this.pipes.find((p) => p.x + 42 > this.bird.x) || this.pipes[0];

      // Pipes
      for (const p of this.pipes) {
        const topH = p.gapY - p.gapH / 2;
        const botY = p.gapY + p.gapH / 2;
        ctx.fillStyle = '#53B834';
        ctx.fillRect(p.x, 0, 42, topH);
        ctx.fillRect(p.x, botY, 42, LOGICAL_H - botY);
        ctx.fillStyle = '#7CE63B';
        ctx.fillRect(p.x - 4, topH - 14, 50, 14);
        ctx.fillRect(p.x - 4, botY, 50, 14);
      }

      // AI Sensor rays when AI is active
      if (this.aiMode && nextPipe) {
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(124, 230, 59, 0.75)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(this.bird.x + 12, this.bird.y);
        ctx.lineTo(nextPipe.x, nextPipe.gapY - nextPipe.gapH / 2);
        ctx.moveTo(this.bird.x + 12, this.bird.y);
        ctx.lineTo(nextPipe.x, nextPipe.gapY + nextPipe.gapH / 2);
        ctx.stroke();
        ctx.restore();
      }

      // Pixel Bird
      ctx.save();
      ctx.translate(this.bird.x, this.bird.y);
      ctx.rotate(Math.max(-0.45, Math.min(0.6, this.bird.vy / 420)));
      ctx.fillStyle = '#FFCA28';
      ctx.fillRect(-13, -10, 26, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(3, -8, 9, 9);
      ctx.fillStyle = '#16111F';
      ctx.fillRect(8, -5, 4, 4);
      ctx.fillStyle = '#F25C24';
      ctx.fillRect(11, 1, 9, 6);
      ctx.restore();

      // Mode badge on screen
      ctx.fillStyle = this.aiMode ? '#7CE63B' : '#FFCA28';
      ctx.font = '700 11px monospace';
      ctx.fillText(this.aiMode ? 'AUTOPILOT AI: ACTIVE' : 'MANUAL CONTROL', 16, 26);
    },
    getScoreText() {
      return `${this.aiMode ? 'AI' : 'YOU'} · PIPES ${String(this.score).padStart(2, '0')}`;
    }
  };

  const GAMES = { overdrive, gravity, blade, flapbot };

  function updateActionLabel() {
    if (!actionEl) return;
    if (activeKey === 'flapbot') {
      actionEl.textContent = flapbot.aiMode ? 'Play Manual' : 'Watch AI';
    } else {
      actionEl.textContent = GAMES_META[activeKey].actionLabel;
    }
  }

  function selectGame(key) {
    if (!GAMES[key]) return;
    activeKey = key;
    GAMES[key].reset();
    const meta = GAMES_META[key];
    if (nameEl) nameEl.textContent = meta.name;
    if (hintEl) hintEl.textContent = meta.hint;
    if (linkEl) linkEl.href = meta.itch;
    updateActionLabel();

    dockBtns.forEach((btn) => {
      const isActive = btn.getAttribute('data-arcade-game') === key;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  // Event listeners
  canvas.addEventListener('pointermove', (e) => {
    const pt = getLogicalCoords(e);
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.inside = true;
    pointer.interacted = true;
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });

  canvas.addEventListener('pointerdown', (e) => {
    const pt = getLogicalCoords(e);
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.inside = true;
    pointer.interacted = true;
    GAMES[activeKey].click(pt.x, pt.y);
  });

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (['Space', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      const rect = canvas.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      const tag = document.activeElement && document.activeElement.tagName;
      if (inView && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'BUTTON') {
        if (activeKey === 'gravity') {
          e.preventDefault();
          gravity.rotate(e.code === 'ArrowLeft' ? -1 : 1);
        } else if (activeKey === 'flapbot' && e.code === 'Space') {
          e.preventDefault();
          flapbot.click();
        }
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  dockBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectGame(btn.getAttribute('data-arcade-game'));
    });
  });

  if (actionEl) {
    actionEl.addEventListener('click', () => {
      if (activeKey === 'gravity') gravity.rotate(1);
      else if (activeKey === 'flapbot') flapbot.toggleMode();
      else GAMES[activeKey].reset();
    });
  }

  function drawCurrentFrame() {
    const game = GAMES[activeKey];
    if (!game) return;
    ctx.save();
    if (shakeTime > 0) {
      const sx = (Math.random() - 0.5) * shakeMag * 2;
      const sy = (Math.random() - 0.5) * shakeMag * 2;
      ctx.translate(sx, sy);
    }
    game.draw();
    ctx.restore();
    if (scoreEl) scoreEl.textContent = game.getScoreText();
  }

  // Initialize & run loop (paused when scrolled offscreen for battery efficiency)
  selectGame('overdrive');
  arcadeReady = true;
  drawCurrentFrame();
  let lastTs = performance.now();

  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    const rect = canvas.getBoundingClientRect();
    const visible = rect.bottom > -40 && rect.top < window.innerHeight + 40;

    if (visible) {
      const game = GAMES[activeKey];
      game.update(dt);
      if (shakeTime > 0) {
        shakeTime -= dt;
        if (shakeTime <= 0) shakeMag = 0;
      }
      drawCurrentFrame();
    }
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
