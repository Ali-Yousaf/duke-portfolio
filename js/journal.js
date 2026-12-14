/* ==========================================================================
   journal.js — Dynamic Dev Journal Renderer
   Renders the featured slot, dynamic category filter chips, search, and
   Article Card grid on journal.html from window.ArticleStore.
   ========================================================================== */
(function () {
  var store = window.ArticleStore;
  if (!store) return;

  window.__JOURNAL_MANAGED__ = true;

  var activeCategory = 'all';
  var searchQuery = '';

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (s) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s];
    });
  }

  function isLightColor(hex) {
    if (!hex || !/^#([0-9a-f]{6})$/i.test(hex)) return false;
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.65;
  }

  function getPosterCover(article) {
    var catObj = store.getCategoryById ? store.getCategoryById(article.category) : null;
    var accent = catObj && catObj.accent ? catObj.accent : '#2447E5';
    var kicker = catObj && catObj.kicker ? catObj.kicker : (String(article.categoryLabel || 'DEVLOG').toUpperCase() + ' // NOTES');
    var textColor = isLightColor(accent) ? '#16111F' : '#FFF4E4';

    var shortTitle = String(article.title || 'Dev Journal').replace(/\s*[\|\-]\s*(Devlogs?|Shaders|Postmortems|Unity Tip)$/i, '');
    return (
      '<div class="poster-cover" style="background:' + escapeHtml(accent) + '; color:' + textColor + ';">' +
      '  <span class="poster-cover-kicker">' + escapeHtml(kicker) + '</span>' +
      '  <div class="poster-cover-title">' + escapeHtml(shortTitle) + '</div>' +
      '  <span class="poster-cover-shape" aria-hidden="true"></span>' +
      '</div>'
    );
  }

  function getCategoryThumbnail(article) {
    if (article.coverImage) {
      return '<div class="thumb"><img src="' + escapeHtml(article.coverImage) + '" alt="' + escapeHtml(article.title) + '" loading="lazy"></div>';
    }
    return '<div class="thumb">' + getPosterCover(article) + '</div>';
  }

  function getArticleReadTime(article) {
    var logs = article.devlogs || [];
    if (!logs.length) return '3 min read';
    var totalMin = 0;
    logs.forEach(function (d) {
      var match = (d.readTime || '').match(/(\d+)/);
      if (match) totalMin += parseInt(match[1], 10);
    });
    return totalMin > 0 ? totalMin + ' min read' : '4 min read';
  }

  function renderCategoryBar() {
    var bar = document.getElementById('journal-filter-bar') || document.querySelector('.journal-toolbar .filter-bar');
    if (!bar) return;

    var allGrid = store.getGrid();
    var categories = store.getCategories ? store.getCategories() : [];
    var counts = {};
    allGrid.forEach(function (art) {
      counts[art.category] = (counts[art.category] || 0) + 1;
    });

    // If the currently active category was deleted, fall back to 'all'
    if (activeCategory !== 'all' && !categories.some(function (c) { return c.id === activeCategory; })) {
      activeCategory = 'all';
    }

    var chipsHtml =
      '<button type="button" class="filter-chip' + (activeCategory === 'all' ? ' is-active' : '') + '" data-filter="all">' +
      'All <span style="opacity:0.65;">(' + allGrid.length + ')</span></button>';

    categories.forEach(function (cat) {
      var count = counts[cat.id] || 0;
      var dot = cat.accent
        ? '<span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:' + escapeHtml(cat.accent) + ';margin-right:6px;vertical-align:1px;border:1px solid rgba(22,17,31,0.35);" aria-hidden="true"></span>'
        : '';
      chipsHtml +=
        '<button type="button" class="filter-chip' + (activeCategory === cat.id ? ' is-active' : '') + '" data-filter="' + escapeHtml(cat.id) + '">' +
        dot + escapeHtml(cat.label) + (count ? ' <span style="opacity:0.65;">(' + count + ')</span>' : '') +
        '</button>';
    });

    bar.innerHTML = chipsHtml;
  }

  function renderFeatured(article) {
    var slot = document.getElementById('journal-featured');
    if (!slot) return;
    if (!article) {
      slot.innerHTML = '';
      return;
    }
    var cover = getCategoryThumbnail(article);
    var readTime = getArticleReadTime(article);

    slot.innerHTML =
      '<a href="article.html?slug=' + encodeURIComponent(article.slug) + '" class="featured-article-link">' +
      '<article class="featured-article reveal is-visible">' +
      cover +
      '<div class="featured-body">' +
      '<div class="article-card-header">' +
      '<span class="eyebrow">Featured · ' + escapeHtml(article.categoryLabel) + '</span>' +
      '<span class="article-read-time">' + escapeHtml(readTime) + '</span>' +
      '</div>' +
      '<h2>' + escapeHtml(article.title) + '</h2>' +
      '<p>' + escapeHtml(article.excerpt) + '</p>' +
      '<div class="article-meta">' +
      '<span>' + escapeHtml(article.displayDate) + '</span>' +
      '<span class="dot-sep">' + escapeHtml(store.entryCountLabel(article)) + '</span>' +
      '</div>' +
      '</div>' +
      '</article>' +
      '</a>';
  }

  function renderCard(article) {
    var cover = getCategoryThumbnail(article);
    var readTime = getArticleReadTime(article);
    var tagsText = (article.tags || []).join(' ');

    return (
      '<a href="article.html?slug=' + encodeURIComponent(article.slug) + '" class="article-card-link" ' +
      'data-article data-title="' + escapeHtml(article.title) + '" ' +
      'data-search="' + escapeHtml((article.title + ' ' + article.excerpt + ' ' + tagsText + ' ' + article.categoryLabel).toLowerCase()) + '" ' +
      'data-category="' + escapeHtml(article.category) + '">' +
      '<article class="article-card reveal is-visible">' +
      cover +
      '<div class="card-body">' +
      '<div class="article-card-header">' +
      '<span class="tag tag-accent">' + escapeHtml(article.categoryLabel) + '</span>' +
      '<span class="article-read-time">' + escapeHtml(readTime) + '</span>' +
      '</div>' +
      '<h3>' + escapeHtml(article.title) + '</h3>' +
      '<p>' + escapeHtml(article.excerpt) + '</p>' +
      '<div class="article-meta">' +
      '<span>' + escapeHtml(article.displayDate) + '</span>' +
      '<span class="dot-sep">' + escapeHtml(store.entryCountLabel(article)) + '</span>' +
      '</div>' +
      '</div>' +
      '</article>' +
      '</a>'
    );
  }

  function applyFilters() {
    var cards = document.querySelectorAll('#journal-grid [data-article]');
    var emptyState = document.querySelector('.journal-empty');
    var q = searchQuery.trim().toLowerCase();
    var visibleCount = 0;

    cards.forEach(function (card) {
      var haystack = card.getAttribute('data-search') || (card.getAttribute('data-title') || '').toLowerCase();
      var category = card.getAttribute('data-category') || '';
      var matchesQuery = !q || haystack.indexOf(q) !== -1;
      var matchesCategory = activeCategory === 'all' || category === activeCategory;
      var visible = matchesQuery && matchesCategory;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (emptyState) emptyState.hidden = visibleCount !== 0;
  }

  function renderAll() {
    renderFeatured(store.getFeatured());
    renderCategoryBar();
    var grid = document.getElementById('journal-grid');
    if (grid) {
      var articles = store.getGrid();
      grid.innerHTML = articles.length ? articles.map(renderCard).join('') : '';
    }
    applyFilters();
  }

  function wireControls() {
    var bar = document.getElementById('journal-filter-bar') || document.querySelector('.journal-toolbar .filter-bar');
    if (bar && !bar.dataset.wired) {
      bar.dataset.wired = '1';
      bar.addEventListener('click', function (e) {
        var chip = e.target.closest('.filter-chip');
        if (!chip) return;
        activeCategory = chip.getAttribute('data-filter') || 'all';
        bar.querySelectorAll('.filter-chip').forEach(function (c) {
          c.classList.toggle('is-active', c === chip);
        });
        applyFilters();
      });
    }

    var input = document.querySelector('.search-field input');
    if (input && !input.dataset.wired) {
      input.dataset.wired = '1';
      input.addEventListener('input', function () {
        searchQuery = input.value || '';
        applyFilters();
      });
    }
  }

  window.ArticleThumbnails = {
    getCategoryThumbnail: getCategoryThumbnail,
    getArticleReadTime: getArticleReadTime
  };

  wireControls();
  store.onReady(renderAll);
})();
