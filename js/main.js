/* ==========================================================================
   main.js — Dukeelabs Portfolio
   Scroll reveal, hero entrance animations, animated number counters,
   card 3D micro-tilt, magnetic buttons, project modal, journal search,
   and 3D renders gallery + lightbox inspector.
   ========================================================================== */

(function () {
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || isReducedMotion) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ---------- Hero entrance staggered animation ---------- */
  function initHeroAnimations() {
    const heroElements = document.querySelectorAll('.hero-stagger');
    if (!heroElements.length) return;

    if (isReducedMotion) {
      heroElements.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    // Stagger in sequentially
    heroElements.forEach((el, i) => {
      setTimeout(() => {
        el.classList.add('is-revealed');
      }, 60 + i * 90);
    });
  }

  /* ---------- Animated Number Counters ---------- */
  function initCounterAnimations() {
    const counters = document.querySelectorAll('.hero-meta-item .num, .stat-cell .num');
    if (!counters.length) return;

    function animateValue(el, start, end, suffix, duration) {
      if (isReducedMotion) {
        el.textContent = end + suffix;
        return;
      }
      let startTimestamp = null;
      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = Math.floor(progress * (end - start)) + start;
        el.textContent = current + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = end + suffix;
        }
      };
      window.requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
      return;
    }

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const originalText = el.textContent.trim();
            const match = originalText.match(/^(\d+)(.*)$/);
            if (match) {
              const targetNumber = parseInt(match[1], 10);
              const suffix = match[2];
              animateValue(el, 0, targetNumber, suffix, 1100);
            }
            counterObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.2 }
    );

    counters.forEach((c) => counterObserver.observe(c));
  }

  /* ---------- Interactive Card 3D Tilt & Light Sweep ---------- */
  function initCardTiltAndSweep() {
    if (isTouchDevice || isReducedMotion) return;

    const cards = document.querySelectorAll('.card, .jam-card, .article-card, .render-card, .skill-category');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Set CSS variables for radial light sweep
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);

        // Subtle 3D perspective tilt
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -3.5;
        const rotateY = ((x - centerX) / centerX) * 3.5;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Magnetic Button Micro-Interaction ---------- */
  function initMagneticButtons() {
    if (isTouchDevice || isReducedMotion) return;

    const buttons = document.querySelectorAll('.btn-primary, .btn-lg');
    buttons.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ---------- Telemetry Coordinates Tracker (Hero HUD) ---------- */
  function initTelemetryCoords() {
    const coordsDisplay = document.querySelector('[data-telemetry-coords]');
    if (!coordsDisplay || isTouchDevice) return;

    window.addEventListener('mousemove', (e) => {
      const normX = ((e.clientX / window.innerWidth) * 200 - 100).toFixed(1);
      const normY = (((window.innerHeight - e.clientY) / window.innerHeight) * 200 - 100).toFixed(1);
      coordsDisplay.textContent = `[X: ${normX} Y: ${normY}]`;
    });
  }

  /* ---------- Project detail modal ---------- */
  function initModal() {
    const overlay = document.querySelector('.modal-overlay');
    if (!overlay) return;

    const modalBody = overlay.querySelector('.modal-body');
    const closeBtn = overlay.querySelector('.modal-close');
    const openers = document.querySelectorAll('[data-modal-open]');

    function openModal(trigger) {
      const template = document.getElementById(trigger.getAttribute('data-modal-open'));
      if (template && modalBody) {
        modalBody.innerHTML = template.innerHTML;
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

  /* ---------- Journal search + category filter ---------- */
  function initJournalSearch() {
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

  /* ---------- 3D Models & Art Showcase Gallery + Lightbox ---------- */
  function initRendersGallery() {
    const galleryGrid = document.getElementById('renders-grid');
    if (!galleryGrid || !window.RendersStore) return;

    const renders = window.RendersStore.getAll();
    let currentCategory = 'all';
    let activeIndex = 0;
    let currentRenderList = renders;

    function renderCards(list) {
      currentRenderList = list;
      galleryGrid.innerHTML = list
        .map((render, i) => {
          return `
          <article class="render-card hud-corner-box reveal" data-render-id="${render.id}" data-aspect="${render.aspect}" data-index="${i}">
            <div class="render-thumb-wrap">
              <img src="${render.image}" alt="${render.title}" loading="lazy">
              <span class="render-badge">${render.category}</span>
              <span class="render-spec-pill">${render.specs}</span>
              <div class="render-overlay-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
                <span>Inspect Asset</span>
              </div>
            </div>
            <div class="render-card-body">
              <h3>${render.title}</h3>
              <p>${render.description}</p>
              <div class="render-tools">
                ${(render.tools || []).map((t) => `<span class="tag tag-accent">${t}</span>`).join('')}
              </div>
            </div>
          </article>
        `;
        })
        .join('');

      // Wire up click to inspect
      galleryGrid.querySelectorAll('.render-card').forEach((cardEl) => {
        cardEl.addEventListener('click', () => {
          const index = parseInt(cardEl.getAttribute('data-index'), 10);
          openLightbox(index);
        });
      });

      // Trigger scroll reveal on newly inserted items
      initReveal();
      initCardTiltAndSweep();
    }

    renderCards(renders);

    // Filter tags for 3D gallery
    const filterButtons = document.querySelectorAll('[data-render-filter]');
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        currentCategory = btn.getAttribute('data-render-filter');
        const filtered = window.RendersStore.getByCategory(currentCategory);
        renderCards(filtered);
      });
    });

    /* Lightbox Modal Elements */
    let lightbox = document.querySelector('.lightbox-overlay');
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.className = 'lightbox-overlay';
      lightbox.innerHTML = `
        <div class="lightbox-content" role="dialog" aria-modal="true" aria-label="3D Asset Inspector">
          <div class="lightbox-header">
            <div class="lightbox-title-wrap">
              <span class="lightbox-counter">[01 / 08]</span>
              <h3 id="lightbox-title">Asset Title</h3>
            </div>
            <button class="lightbox-close" aria-label="Close Inspector">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="lightbox-stage">
            <button class="lightbox-nav-btn prev" aria-label="Previous image">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <img id="lightbox-img" src="" alt="">
            <button class="lightbox-nav-btn next" aria-label="Next image">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
          <div class="lightbox-footer">
            <div class="lightbox-specs">
              <span id="lightbox-category" class="tag tag-accent">3D Model</span>
              <span id="lightbox-specs">Polycount: 14k tris</span>
              <span id="lightbox-tools">Blender · PBR</span>
            </div>
            <p id="lightbox-desc" style="color:var(--text-muted); font-size:0.88rem; margin:0;"></p>
          </div>
        </div>
      `;
      document.body.appendChild(lightbox);
    }

    const lbImg = lightbox.querySelector('#lightbox-img');
    const lbTitle = lightbox.querySelector('#lightbox-title');
    const lbCounter = lightbox.querySelector('.lightbox-counter');
    const lbCategory = lightbox.querySelector('#lightbox-category');
    const lbSpecs = lightbox.querySelector('#lightbox-specs');
    const lbTools = lightbox.querySelector('#lightbox-tools');
    const lbDesc = lightbox.querySelector('#lightbox-desc');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-nav-btn.prev');
    const nextBtn = lightbox.querySelector('.lightbox-nav-btn.next');

    function updateLightboxContent(index) {
      activeIndex = index;
      const item = currentRenderList[activeIndex];
      if (!item) return;

      lbImg.src = item.image;
      lbImg.alt = item.title;
      lbTitle.textContent = item.title;
      lbCounter.textContent = `[${String(activeIndex + 1).padStart(2, '0')} / ${String(currentRenderList.length).padStart(2, '0')}]`;
      lbCategory.textContent = item.category;
      lbSpecs.textContent = item.specs || (item.polycount ? `Polycount: ${item.polycount}` : '');
      lbTools.textContent = (item.tools || []).join(' · ');
      lbDesc.textContent = item.description || '';
    }

    function openLightbox(index) {
      updateLightboxContent(index);
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      closeBtn && closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    function prevLightbox() {
      const nextIndex = (activeIndex - 1 + currentRenderList.length) % currentRenderList.length;
      updateLightboxContent(nextIndex);
    }

    function nextLightbox() {
      const nextIndex = (activeIndex + 1) % currentRenderList.length;
      updateLightboxContent(nextIndex);
    }

    closeBtn && closeBtn.addEventListener('click', closeLightbox);
    prevBtn && prevBtn.addEventListener('click', prevLightbox);
    nextBtn && nextBtn.addEventListener('click', nextLightbox);

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevLightbox();
      if (e.key === 'ArrowRight') nextLightbox();
    });
  }

  /* ---------- Footer year ---------- */
  function initFooterYear() {
    document.querySelectorAll('[data-year]').forEach((el) => {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ---------- Refined, non-intrusive custom cursor ---------- */
  function initCursor() {
    if (isTouchDevice) return;

    let dot = document.querySelector('.cursor-dot');
    let ring = document.querySelector('.cursor-ring');

    if (!dot) {
      dot = document.createElement('div');
      dot.className = 'cursor-dot';
      document.body.appendChild(dot);
    }
    if (!ring) {
      ring = document.createElement('div');
      ring.className = 'cursor-ring';
      document.body.appendChild(ring);
    }

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!document.body.classList.contains('has-custom-cursor')) {
        document.body.classList.add('has-custom-cursor');
        ringX = mouseX;
        ringY = mouseY;
      }
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    });

    document.addEventListener('mouseleave', () => {
      document.body.classList.remove('has-custom-cursor');
    });

    document.addEventListener('mouseover', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      const interactive = target && target.closest('a, button, input, textarea, select, .card, .jam-card, .article-card, .render-card, .filter-chip, .tag');
      document.body.classList.toggle('is-hovering', Boolean(interactive));
    });

    document.addEventListener('mouseout', (e) => {
      const related = e.relatedTarget instanceof Element ? e.relatedTarget : null;
      if (!related || !document.body.contains(related)) {
        document.body.classList.remove('is-hovering');
      }
    });

    document.addEventListener('mousedown', () => document.body.classList.add('is-clicking'));
    document.addEventListener('mouseup', () => document.body.classList.remove('is-clicking'));

    function animate() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      requestAnimationFrame(animate);
    }

    animate();
  }

  /* ---------- Background Parallax ---------- */
  function initBackgroundParallax() {
    if (isTouchDevice || isReducedMotion) return;
    const root = document.documentElement;
    window.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      root.style.setProperty('--bg-shift-x', `${x * 3}px`);
      root.style.setProperty('--bg-shift-y', `${y * 3}px`);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initReveal();
    initHeroAnimations();
    initCounterAnimations();
    initCardTiltAndSweep();
    initMagneticButtons();
    initTelemetryCoords();
    initModal();
    initJournalSearch();
    initRendersGallery();
    initFooterYear();
    initCursor();
    initBackgroundParallax();
  });
})();
