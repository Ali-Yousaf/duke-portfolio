/* ==========================================================================
   filters.js — Real-Time Search & Category Filtering for Projects Catalog
   ========================================================================== */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('projects-search');
    const clearBtn = document.getElementById('search-clear');
    const counterEl = document.getElementById('search-counter');
    const resetBtn = document.getElementById('btn-reset-filters');
    const filterBar = document.querySelector('.filter-bar');
    const cards = document.querySelectorAll('.card[data-category]');
    const emptyState = document.querySelector('.projects-empty');
    const emptyMsg = document.getElementById('empty-state-msg');

    if (!cards.length) return;

    let activeCategory = 'all';
    let searchQuery = '';

    const cardData = Array.from(cards).map((card) => {
      const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
      const desc = (card.querySelector('p')?.textContent || '').toLowerCase();
      const category = (card.getAttribute('data-category') || '').toLowerCase();
      const tags = Array.from(card.querySelectorAll('.tag'))
        .map((t) => t.textContent.toLowerCase())
        .join(' ');
      const badges = (card.querySelector('.card-badge-row')?.textContent || '').toLowerCase();

      return {
        card,
        category,
        searchable: `${title} ${desc} ${category} ${tags} ${badges}`.toLowerCase()
      };
    });

    function update() {
      let visibleCount = 0;
      const q = searchQuery.trim().toLowerCase();

      cardData.forEach((item) => {
        const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
        const matchesQuery = !q || item.searchable.includes(q);
        const isVisible = matchesCategory && matchesQuery;
        item.card.hidden = !isVisible;
        if (isVisible) visibleCount++;
      });

      if (counterEl) {
        if (q || activeCategory !== 'all') {
          counterEl.innerHTML = 'Found <strong>' + visibleCount + '</strong> of ' + cards.length + ' projects';
        } else {
          counterEl.innerHTML = 'Showing <strong>' + cards.length + '</strong> projects';
        }
      }

      if (clearBtn) {
        clearBtn.classList.toggle('is-active', q.length > 0);
      }

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
        if (emptyMsg && visibleCount === 0) {
          emptyMsg.textContent = q
            ? 'No projects matched "' + searchQuery + '". Try different keywords or reset filters.'
            : 'No projects in this category yet.';
        }
      }
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        update();
      });
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && searchInput.value) {
          searchInput.value = '';
          searchQuery = '';
          update();
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = '';
          searchQuery = '';
          searchInput.focus();
        }
        update();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCategory = 'all';
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        if (filterBar) {
          filterBar.querySelectorAll('.filter-chip').forEach((c) => {
            c.classList.toggle('is-active', c.getAttribute('data-filter') === 'all');
          });
        }
        update();
      });
    }

    if (filterBar) {
      const chips = filterBar.querySelectorAll('.filter-chip');
      chips.forEach((chip) => {
        chip.addEventListener('click', () => {
          chips.forEach((c) => c.classList.remove('is-active'));
          chip.classList.add('is-active');
          activeCategory = chip.getAttribute('data-filter') || 'all';
          update();
        });
      });
    }

    update();
  });
})();
