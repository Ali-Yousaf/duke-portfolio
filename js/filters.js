/* ==========================================================================
   filters.js — Real-Time Search & Category Filtering for Unified Projects
   Provides instant multi-criteria filtering across titles, tags, and descriptions.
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

    // Cache searchable text for high-performance instant filtering
    const cardData = Array.from(cards).map(card => {
      const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
      const desc = (card.querySelector('p')?.textContent || '').toLowerCase();
      const category = (card.getAttribute('data-category') || '').toLowerCase();
      const tags = Array.from(card.querySelectorAll('.tag'))
        .map(t => t.textContent.toLowerCase())
        .join(' ');
      const headerText = (card.querySelector('.card-header-bar')?.textContent || '').toLowerCase();

      const combined = (title + ' ' + desc + ' ' + category + ' ' + tags + ' ' + headerText).toLowerCase();

      return {
        card,
        category,
        searchable: combined
      };
    });

    function update() {
      let visibleCount = 0;
      const q = searchQuery.trim().toLowerCase();

      cardData.forEach(item => {
        const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
        const matchesQuery = !q || item.searchable.includes(q);

        const isVisible = matchesCategory && matchesQuery;
        item.card.hidden = !isVisible;
        if (isVisible) {
          visibleCount++;
        }
      });

      // Update live counter badge
      if (counterEl) {
        if (q || activeCategory !== 'all') {
          counterEl.innerHTML = 'Found <strong>' + visibleCount + '</strong> of ' + cards.length + ' projects';
        } else {
          counterEl.innerHTML = 'Showing <strong>' + cards.length + '</strong> projects';
        }
      }

      // Update clear icon visibility
      if (clearBtn) {
        if (q.length > 0) {
          clearBtn.classList.add('is-active');
        } else {
          clearBtn.classList.remove('is-active');
        }
      }

      // Update empty state
      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
        if (emptyMsg && visibleCount === 0) {
          if (q) {
            emptyMsg.textContent = 'No projects found matching "' + searchQuery + '". Try searching for different keywords or resetting filters.';
          } else {
            emptyMsg.textContent = 'No projects found in this category yet.';
          }
        }
      }
    }

    // Real-time input search
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        update();
      });

      // Allow Escape key to clear search
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && searchInput.value) {
          searchInput.value = '';
          searchQuery = '';
          update();
        }
      });
    }

    // Clear search button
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

    // Reset button in empty state
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCategory = 'all';
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        if (filterBar) {
          filterBar.querySelectorAll('.filter-chip').forEach(c => {
            if (c.getAttribute('data-filter') === 'all') {
              c.classList.add('is-active');
            } else {
              c.classList.remove('is-active');
            }
          });
        }
        update();
      });
    }

    // Filter chip click handler
    if (filterBar) {
      const chips = filterBar.querySelectorAll('.filter-chip');
      chips.forEach(chip => {
        chip.addEventListener('click', () => {
          chips.forEach(c => c.classList.remove('is-active'));
          chip.classList.add('is-active');
          activeCategory = chip.getAttribute('data-filter') || 'all';
          update();
        });
      });
    }

    // Initialize
    update();
  });
})();
