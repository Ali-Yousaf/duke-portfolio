/* ==========================================================================
   main.js — scroll-reveal animation, project detail modal, journal search,
   footer year. Kept dependency-free and small.
   ========================================================================== */

(function () {
  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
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
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    items.forEach((el) => observer.observe(el));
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

  /* ---------- Footer year ---------- */
  function initFooterYear() {
    document.querySelectorAll('[data-year]').forEach((el) => {
      el.textContent = new Date().getFullYear();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initReveal();
    initModal();
    initJournalSearch();
    initFooterYear();
  });
})();
