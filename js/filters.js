/* ==========================================================================
   filters.js — category filtering for the Projects grid
   Works from data-category attributes on .card elements.
   ========================================================================== */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.querySelector('.filter-bar');
    const cards = document.querySelectorAll('[data-category]');
    const emptyState = document.querySelector('.projects-empty');
    if (!bar || !cards.length) return;

    const chips = bar.querySelectorAll('.filter-chip');

    function applyFilter(category) {
      let visibleCount = 0;
      cards.forEach((card) => {
        const matches = category === 'all' || card.getAttribute('data-category') === category;
        card.hidden = !matches;
        if (matches) visibleCount += 1;
      });
      if (emptyState) emptyState.hidden = visibleCount !== 0;
    }

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        applyFilter(chip.getAttribute('data-filter') || 'all');
      });
    });
  });
})();
