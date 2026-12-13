/* ==========================================================================
   main.js — Dukeelabs Core Interactions
   Scroll reveal, odometer scoreboard counters, full-bleed color-shifting
   Featured Games Showcase, project details modal, journal search, footer year.
   ========================================================================== */

(function () {
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Fast, Never-Blank Scroll Reveal ---------- */
  function initReveal() {
    const items = Array.from(document.querySelectorAll('.reveal'));
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || isReducedMotion) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    // Mark everything currently within or above the viewport immediately visible
    function revealInView() {
      const cutoff = window.innerHeight + 140;
      items.forEach((el) => {
        if (el.classList.contains('is-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < cutoff) {
          el.classList.add('is-visible');
        }
      });
    }

    revealInView();
    document.documentElement.classList.add('js-reveal');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: '120px 0px 140px 0px' }
    );

    items.forEach((el) => {
      if (!el.classList.contains('is-visible')) observer.observe(el);
    });

    window.addEventListener('scroll', revealInView, { passive: true });
  }

  /* ---------- Scoreboard Odometer Counters ---------- */
  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    function animateCounter(el) {
      const raw = el.getAttribute('data-count') || el.textContent.trim();
      const match = raw.match(/^(\d+)(.*)$/);
      if (!match) return;

      const target = parseInt(match[1], 10);
      const suffix = match[2];
      const padLen = match[1].length > 1 && match[1].startsWith('0') ? match[1].length : 0;

      if (isReducedMotion) {
        el.textContent = raw;
        return;
      }

      const duration = 680;
      const startVal = Math.max(1, Math.floor(target * 0.25));
      const start = performance.now();
      function step(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(startVal + (target - startVal) * eased);
        const numStr = padLen ? String(val).padStart(padLen, '0') : String(val);
        el.textContent = numStr + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = raw;
      }
      requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCounter);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    counters.forEach((el) => observer.observe(el));
  }

  /* ---------- Featured Games Full-Bleed Showcase ---------- */
  function initShowcase() {
    const section = document.getElementById('games');
    if (!section) return;

    const SHOWCASE_GAMES = [
      {
        id: 'overdrive',
        title: 'Overdrive',
        tagline: 'One circle. Endless waves. Zero room to blink.',
        desc: 'A high-tempo minimalist survival arena built for the Minimalist Game Jam — pairing ultra-clean geometric readability with tight dash movement, weapon upgrades, and escalating boss fights.',
        badge: '5-DAY JAM',
        meta: 'UNITY · C# · SOLO · SURVIVAL ARCADE',
        bg: '#2447E5',
        polarity: 'light-ink',
        icon: 'assets/icons/overdrive.png',
        image: 'assets/icons/overdrive.png',
        frameLabel: 'UNITY 2D // MINIMALIST GAME JAM',
        playUrl: 'https://monsterduke.itch.io/overdrive',
        githubUrl: 'https://github.com/Ali-Yousaf/minimalist-game-jam'
      },
      {
        id: 'gravity-falls',
        title: 'Gravity Falls',
        tagline: 'Flip the room, keep your momentum.',
        desc: 'A crisp 2D gravity-manipulation puzzle game where rotating the world is your only tool. Guide a small cube past spikes, buttons, and tight corridors with snappy resets.',
        badge: '3-DAY JAM',
        meta: 'UNITY · C# · SOLO · 2D PUZZLE',
        bg: '#5B2BE0',
        polarity: 'light-ink',
        icon: 'assets/icons/gravityfalls.png',
        image: 'assets/icons/gravityfalls.png',
        frameLabel: 'DIDZIS GAME JAM #1 // PUZZLE',
        playUrl: 'https://monsterduke.itch.io/gravity-falls',
        githubUrl: 'https://github.com/Ali-Yousaf/didzis-game-jam-1'
      },
      {
        id: 'blade',
        title: 'Blade in the Storm',
        tagline: 'Master the chaos before it swallows you.',
        desc: 'A twilight samurai melee survival game built for Chill Jam #14, featuring randomized control twists, unpredictable spawns, campfire healing, and high-pressure improvisation.',
        badge: '14-DAY JAM',
        meta: 'UNITY · C# · ACTION ROGUELITE',
        bg: '#9E1E3B',
        polarity: 'light-ink',
        icon: 'assets/icons/bladeinthestorm.png',
        image: 'assets/icons/bladeinthestorm.png',
        frameLabel: 'CHILL JAM #14 // ACTION',
        playUrl: 'https://monsterduke.itch.io/blade-in-the-storm',
        githubUrl: 'https://github.com/Ali-Yousaf/chill-jam-14'
      },
      {
        id: 'dungeon-crawler',
        title: 'Dungeon Crawler',
        tagline: 'Explore deeper, fight smarter, earn every upgrade.',
        desc: 'An action-driven top-down dungeon adventure built with Unity Tilemaps, 8-directional combat, interactable traps, enemy AI patrols, and layered player progression.',
        badge: 'PLAYABLE',
        meta: 'UNITY · C# · TOP-DOWN RPG',
        bg: '#E5A519',
        polarity: 'dark-ink',
        icon: 'assets/icons/dungeoncrawler.png',
        image: 'assets/icons/dungeoncrawler.png',
        frameLabel: 'UNITY TILEMAPS // TOP-DOWN RPG',
        playUrl: 'https://monsterduke.itch.io/dungeon-crawler',
        githubUrl: 'https://github.com/Ali-Yousaf/dungeon-crawler'
      },
      {
        id: 'singularity',
        title: 'Singularity',
        tagline: 'Physics puzzles on the edge of an event horizon.',
        desc: 'An ambitious sci-fi puzzle platformer created in 48 hours for SOFTEC Game Jam 2026 — featuring custom Blender hard-surface assets, atmospheric lighting, and gravity-bending mechanics.',
        badge: '48-HR JAM',
        meta: 'UNITY · BLENDER · TEAM OF 3 · SCI-FI',
        bg: '#1D1438',
        polarity: 'light-ink',
        icon: 'assets/singularity.png',
        image: 'assets/singularity.png',
        frameLabel: 'SOFTEC GAME JAM 2026 // 3D & PHYSICS',
        playUrl: 'projects.html',
        githubUrl: 'game-jams.html'
      }
    ];

    const stage = section.querySelector('.showcase-stage');
    const iconEl = document.getElementById('showcase-icon');
    const titleEl = document.getElementById('showcase-title');
    const taglineEl = document.getElementById('showcase-tagline');
    const descEl = document.getElementById('showcase-desc');
    const badgeEl = document.getElementById('showcase-badge');
    const metaEl = document.getElementById('showcase-meta');
    const imgEl = document.getElementById('showcase-img');
    const frameLabelEl = document.getElementById('showcase-frame-label');
    const playEl = document.getElementById('showcase-play');
    const githubEl = document.getElementById('showcase-github');
    const counterEl = document.getElementById('showcase-counter');
    const dockButtons = section.querySelectorAll('[data-showcase-idx]');

    let activeIdx = 0;

    function renderGame(idx, animate) {
      const game = SHOWCASE_GAMES[idx];
      if (!game) return;
      activeIdx = idx;

      const apply = () => {
        section.style.setProperty('--showcase-bg', game.bg);
        section.setAttribute('data-bg', game.bg);
        section.setAttribute('data-polarity', game.polarity);
        section.setAttribute('data-header-polarity', game.polarity);
        section.setAttribute('data-header-bg', game.bg + 'EB');

        if (iconEl) { iconEl.src = game.icon; iconEl.alt = `${game.title} icon`; }
        if (titleEl) titleEl.textContent = game.title;
        if (taglineEl) taglineEl.textContent = game.tagline;
        if (descEl) descEl.textContent = game.desc;
        if (badgeEl) badgeEl.textContent = game.badge;
        if (metaEl) metaEl.textContent = game.meta;
        if (imgEl) { imgEl.src = game.image; imgEl.alt = `${game.title} artwork`; }
        if (frameLabelEl) frameLabelEl.textContent = game.frameLabel;
        if (counterEl) counterEl.textContent = `0${idx + 1} / 0${SHOWCASE_GAMES.length}`;

        if (playEl) {
          playEl.href = game.playUrl;
          const isExternal = game.playUrl.startsWith('http');
          playEl.target = isExternal ? '_blank' : '';
          playEl.rel = isExternal ? 'noopener' : '';
          playEl.querySelector('span').textContent = isExternal ? 'Play on itch.io' : 'See Details';
        }
        if (githubEl) {
          githubEl.href = game.githubUrl;
          const isExternal = game.githubUrl.startsWith('http');
          githubEl.target = isExternal ? '_blank' : '';
          githubEl.rel = isExternal ? 'noopener' : '';
          githubEl.querySelector('span').textContent = isExternal ? 'GitHub Repo' : 'Jam Story';
          githubEl.className = game.polarity === 'dark-ink' ? 'btn btn-outline' : 'btn btn-outline-light';
        }

        dockButtons.forEach((btn, i) => {
          btn.classList.toggle('is-active', i === idx);
          btn.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
        });

        window.dispatchEvent(new CustomEvent('showcase:polarity'));
      };

      if (animate && stage && !isReducedMotion) {
        stage.classList.add('is-switching');
        setTimeout(() => {
          apply();
          stage.classList.remove('is-switching');
        }, 170);
      } else {
        apply();
      }
    }

    dockButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-showcase-idx'), 10);
        if (!isNaN(idx) && idx !== activeIdx) renderGame(idx, true);
      });
    });

    renderGame(0, false);
  }

  /* ---------- Project Details Modal (Projects Page) ---------- */
  function initModal() {
    const overlay = document.querySelector('.modal-overlay');
    if (!overlay) return;

    const modalBody = overlay.querySelector('.modal-body');
    const closeBtn = overlay.querySelector('.modal-close');
    const openers = document.querySelectorAll('[data-modal-open]');
    let lastFocus = null;

    function openModal(trigger) {
      lastFocus = trigger;
      const tplId = trigger.getAttribute('data-modal-open');
      const template = document.getElementById(tplId);
      const sourceCard = trigger.closest('.card');

      if (template && modalBody) {
        modalBody.innerHTML = template.innerHTML;

        // If template lacks a real image, borrow the source card's real thumbnail!
        const cardImg = sourceCard && sourceCard.querySelector('.thumb img');
        const modalThumb = modalBody.querySelector('.thumb');
        if (cardImg && modalThumb && !modalThumb.querySelector('img')) {
          modalThumb.innerHTML = `<img src="${cardImg.getAttribute('src')}" alt="${cardImg.getAttribute('alt') || ''}">`;
        }

        // Append source card's Play/GitHub/Download links into the modal
        if (sourceCard) {
          const links = Array.from(sourceCard.querySelectorAll('.card-actions a[href]'))
            .filter((a) => a.getAttribute('href') !== '#' && a.getAttribute('aria-disabled') !== 'true');
          if (links.length) {
            const bar = document.createElement('div');
            bar.className = 'modal-actions';
            links.forEach((a) => {
              const clone = a.cloneNode(true);
              clone.classList.remove('btn-sm');
              bar.appendChild(clone);
            });
            modalBody.appendChild(bar);
          }
        }
      }

      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeBtn && closeBtn.focus();
    }

    function closeModal() {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }

    openers.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(btn);
      });
    });

    closeBtn && closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeModal();
    });
  }

  /* ---------- Journal Search & Category Filter ---------- */
  function initJournalSearch() {
    if (window.__JOURNAL_MANAGED__) return;
    const input = document.querySelector('.search-field input');
    const cards = document.querySelectorAll('[data-article]');
    const emptyState = document.querySelector('.journal-empty');
    const categoryChips = document.querySelectorAll('.journal-toolbar .filter-chip');
    if (!input && !categoryChips.length) return;

    let activeCategory = 'all';

    function applyFilters() {
      const query = (input && input.value.trim().toLowerCase()) || '';
      let visibleCount = 0;
      cards.forEach((card) => {
        const title = (card.getAttribute('data-title') || '').toLowerCase();
        const category = card.getAttribute('data-category') || '';
        const matchesQuery = !query || title.includes(query);
        const matchesCategory = activeCategory === 'all' || category === activeCategory;
        const visible = matchesQuery && matchesCategory;
        card.hidden = !visible;
        if (visible) visibleCount += 1;
      });
      if (emptyState) emptyState.hidden = visibleCount !== 0;
    }

    input && input.addEventListener('input', applyFilters);
    categoryChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        categoryChips.forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        activeCategory = chip.getAttribute('data-filter') || 'all';
        applyFilters();
      });
    });
  }

  /* ---------- Footer Year & Subtle Tile Pop ---------- */
  function initFooter() {
    document.querySelectorAll('[data-year]').forEach((el) => {
      el.textContent = new Date().getFullYear();
    });

    document.querySelectorAll('.footer-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        tile.animate(
          [
            { transform: 'translateY(0) scale(1)' },
            { transform: 'translateY(-14px) scale(1.16) rotate(8deg)' },
            { transform: 'translateY(0) scale(1)' }
          ],
          { duration: 360, easing: 'cubic-bezier(0.3, 1.55, 0.5, 1)' }
        );
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initReveal();
    initCounters();
    initShowcase();
    initModal();
    initJournalSearch();
    initFooter();
  });
})();
