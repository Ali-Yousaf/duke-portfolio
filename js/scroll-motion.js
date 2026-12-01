/* ==========================================================================
   scroll-motion.js — Living Scroll Choreography & Smooth RGB Backdrop Morph
   Inspired by Mindstorm Studios:
     - Seamless full-viewport .page-bg RGB color interpolation across sections
     - Scrubbed 3-beat sticky Manifesto choreography with inline 3D pop stages
     - Hero depth parallax exit
     - Showcase hardware spring tilt
     - Scoreboard kinetic variable-font width & divider wipe on scroll
     - Top scroll progress hairline
   ========================================================================== */

(function () {
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function hexToRgb(hex) {
    const clean = (hex || '#16111F').replace('#', '').trim();
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.slice(0, 6);
    const num = parseInt(full, 16);
    if (isNaN(num)) return [22, 17, 31];
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const pageBg = document.getElementById('page-bg');
    const siteHeader = document.querySelector('.site-header');
    const isHomePage = document.body.classList.contains('is-home');
    const progressBar = document.getElementById('scroll-progress');
    const bgSections = Array.from(document.querySelectorAll('[data-bg]'));

    // Hero parallax elements
    const heroSection = document.getElementById('top');
    const heroCopy = document.querySelector('.hero-copy');
    const heroCabinet = document.querySelector('.arcade-cabinet');
    const scrollCue = document.querySelector('.scroll-cue');

    // Sticky 3-beat Manifesto elements
    const manifestoTrack = document.getElementById('manifesto-track');
    const manifestoBeats = Array.from(document.querySelectorAll('.manifesto-beat'));
    const manifestoFill = document.getElementById('manifesto-progress-fill');
    const manifestoStepLabel = document.getElementById('manifesto-step-label');

    // Showcase hardware frame
    const showcaseSection = document.getElementById('games');
    const showcaseFrame = document.querySelector('.showcase-frame');

    // Scoreboard rows
    const scoreRows = Array.from(document.querySelectorAll('.score-row'));

    // Collaboration title
    const collabTitle = document.querySelector('.collab-title');

    // Smooth RGB backdrop state
    let curRgb = bgSections.length
      ? hexToRgb(bgSections[0].getAttribute('data-bg'))
      : [242, 92, 36];

    function computeTargetRgb() {
      if (!bgSections.length) return curRgb;
      const vh = window.innerHeight || 900;
      const probe = vh * 0.52;
      const blendRadius = vh * 0.28;

      let activeIdx = 0;
      for (let i = 0; i < bgSections.length; i++) {
        const rect = bgSections[i].getBoundingClientRect();
        if (rect.top <= probe) {
          activeIdx = i;
        }
      }

      const activeSec = bgSections[activeIdx];
      const baseRgb = hexToRgb(activeSec.getAttribute('data-bg'));

      // Blend smoothly with next section when its top approaches viewport center
      const nextSec = bgSections[activeIdx + 1];
      if (nextSec) {
        const nextTop = nextSec.getBoundingClientRect().top;
        if (nextTop < probe + blendRadius) {
          const factor = smoothstep(probe + blendRadius, probe - blendRadius * 0.35, nextTop);
          const nextRgb = hexToRgb(nextSec.getAttribute('data-bg'));
          return [
            baseRgb[0] + (nextRgb[0] - baseRgb[0]) * factor,
            baseRgb[1] + (nextRgb[1] - baseRgb[1]) * factor,
            baseRgb[2] + (nextRgb[2] - baseRgb[2]) * factor
          ];
        }
      }
      return baseRgb;
    }

    function updateManifesto(vh) {
      if (!manifestoTrack || !manifestoBeats.length) return;
      const isDesktopSticky = window.innerWidth >= 860 && !isReducedMotion;

      if (!isDesktopSticky) {
        manifestoBeats.forEach((b, i) => {
          b.style.opacity = i === 0 ? '1' : '';
          b.style.transform = '';
          b.classList.toggle('is-active', i === 0);
        });
        return;
      }

      const rect = manifestoTrack.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - vh);
      const progress = clamp(-rect.top / totalScrollable, 0, 1);

      if (manifestoFill) {
        manifestoFill.style.transform = `scaleX(${Math.max(0.06, progress)})`;
      }

      // 3 crisp beats across 0..1 with gentle crossfade & physical spring lift
      const ranges = [
        { inStart: -0.1, inEnd: 0.0,  outStart: 0.28, outEnd: 0.38 },
        { inStart: 0.30, inEnd: 0.40, outStart: 0.62, outEnd: 0.72 },
        { inStart: 0.64, inEnd: 0.74, outStart: 1.08, outEnd: 1.15 }
      ];

      let activeBeatIndex = 0;
      manifestoBeats.forEach((beat, idx) => {
        const r = ranges[idx] || ranges[0];
        const enter = idx === 0 ? 1 : smoothstep(r.inStart, r.inEnd, progress);
        const exit  = idx === manifestoBeats.length - 1 ? 0 : smoothstep(r.outStart, r.outEnd, progress);
        const opacity = clamp(enter * (1 - exit), 0, 1);

        // Enter rises from +44px -> 0; exit glides smoothly 0 -> -44px
        const yIn  = (1 - enter) * 44;
        const yOut = -exit * 44;
        const scale = 0.93 + enter * 0.07 - exit * 0.04;

        beat.style.opacity = opacity.toFixed(3);
        beat.style.transform = `translate3d(0, ${(yIn + yOut).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        beat.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none';
        beat.classList.toggle('is-active', opacity > 0.5);
        if (opacity > 0.45) activeBeatIndex = idx;
      });

      if (manifestoStepLabel) {
        manifestoStepLabel.textContent = `0${activeBeatIndex + 1} / 0${manifestoBeats.length}`;
      }
    }

    function updateScrollEffects() {
      const vh = window.innerHeight || 900;
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

      // 1. Top Scroll Progress Hairline
      if (progressBar) {
        progressBar.style.transform = `scaleX(${clamp(scrollY / maxScroll, 0, 1)})`;
      }

      // 2. Smooth RGB Full-Viewport Page Backdrop (and seamless home header tint)
      if (pageBg && bgSections.length) {
        const target = computeTargetRgb();
        const lerpSpeed = isReducedMotion ? 1 : 0.14;
        curRgb[0] += (target[0] - curRgb[0]) * lerpSpeed;
        curRgb[1] += (target[1] - curRgb[1]) * lerpSpeed;
        curRgb[2] += (target[2] - curRgb[2]) * lerpSpeed;
        const r = Math.round(curRgb[0]);
        const g = Math.round(curRgb[1]);
        const b = Math.round(curRgb[2]);
        pageBg.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
        if (isHomePage && siteHeader) {
          siteHeader.style.setProperty('--header-bg', `rgba(${r}, ${g}, ${b}, 0.9)`);
        }
      }

      if (isReducedMotion) return;

      // 3. Hero Parallax Depth Separation on Exit
      if (heroSection && scrollY < vh * 1.35) {
        const p = clamp(scrollY / vh, 0, 1);
        if (heroCopy) {
          heroCopy.style.transform = `translate3d(0, ${(-p * 52).toFixed(1)}px, 0)`;
          heroCopy.style.opacity = (1 - p * 0.42).toFixed(3);
        }
        if (heroCabinet && window.innerWidth >= 1080) {
          const rot = 1.1 + p * 3.2;
          heroCabinet.style.transform = `translate3d(0, ${(-p * 26).toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
        }
        if (scrollCue) {
          scrollCue.style.opacity = clamp(0.8 - p * 2.4, 0, 0.8).toFixed(3);
        }
      }

      // 4. Sticky 3-Beat Manifesto Choreography
      updateManifesto(vh);

      // 5. Featured Games Hardware Frame Scrubbed Tilt
      if (showcaseSection && showcaseFrame && window.innerWidth >= 1080) {
        const rect = showcaseSection.getBoundingClientRect();
        if (rect.top < vh && rect.bottom > 0) {
          // -1 when entering bottom, 0 centered, +1 exiting top
          const centerOffset = ((rect.top + rect.height * 0.5) - vh * 0.5) / vh;
          const clamped = clamp(centerOffset, -1, 1);
          const rot = 2.0 + clamped * 4.5;
          const ty = clamped * 28;
          const sc = 1 - Math.abs(clamped) * 0.045;
          showcaseFrame.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        }
      }

      // 6. Scoreboard Kinetic Variable-Width Expansion & Line Reveal
      for (let i = 0; i < scoreRows.length; i++) {
        const row = scoreRows[i];
        const rect = row.getBoundingClientRect();
        if (rect.top < vh + 60 && rect.bottom > -60) {
          const focus = 1 - clamp(Math.abs((rect.top + rect.height * 0.5) - vh * 0.55) / (vh * 0.65), 0, 1);
          const num = row.querySelector('.score-num');
          if (num) {
            const wdth = 58 + focus * 14;
            num.style.fontVariationSettings = `"wdth" ${wdth.toFixed(1)}`;
          }
          const enter = smoothstep(vh * 1.02, vh * 0.68, rect.top);
          row.style.setProperty('--row-progress', enter.toFixed(3));
        }
      }

      // 7. Collaboration Heading Kinetic Width Breathe
      if (collabTitle) {
        const rect = collabTitle.getBoundingClientRect();
        if (rect.top < vh && rect.bottom > 0) {
          const p = smoothstep(vh * 0.96, vh * 0.35, rect.top);
          const wdth = 56 + p * 12;
          collabTitle.style.fontVariationSettings = `"wdth" ${wdth.toFixed(1)}`;
        }
      }
    }

    function tick() {
      updateScrollEffects();
      requestAnimationFrame(tick);
    }

    // Set initial background color immediately before first animation frame
    if (pageBg && bgSections.length) {
      pageBg.style.backgroundColor = bgSections[0].getAttribute('data-bg');
    }

    requestAnimationFrame(tick);
  });
})();
