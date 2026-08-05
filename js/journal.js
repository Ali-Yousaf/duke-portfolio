/* ==========================================================================
   journal.js
   Renders the featured slot + Article Card grid on journal.html from the
   ARTICLES registry in articles-data.js. Runs immediately (script tag sits
   after the containers in the DOM) so the cards exist before main.js wires
   up search/filtering/scroll-reveal on DOMContentLoaded.
   ========================================================================== */
(function () {
  var store = window.ArticleStore;
  if (!store) return;

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (s) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s];
    });
  }

  function thumbPlaceholder() {
    return (
      '<div class="thumb"><div class="thumb-placeholder">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 10v4M6 12h4M15 11h.01M17.5 13h.01"/></svg>' +
      '<span>Add cover image</span></div></div>'
    );
  }

  function renderFeatured(article) {
    var slot = document.getElementById('journal-featured');
    if (!slot || !article) return;
    var cover = article.coverImage
      ? '<div class="thumb"><img src="' + escapeHtml(article.coverImage) + '" alt="" loading="lazy"></div>'
      : thumbPlaceholder();

    slot.innerHTML =
      '<a href="article.html?slug=' + encodeURIComponent(article.slug) + '" style="display:block; text-decoration:none;">' +
      '<article class="featured-article reveal">' +
      cover +
      '<div class="featured-body">' +
      '<span class="eyebrow">Featured &middot; ' + escapeHtml(article.categoryLabel) + '</span>' +
      '<h2>' + escapeHtml(article.title) + '</h2>' +
      '<p style="color:var(--text-muted);">' + escapeHtml(article.excerpt) + '</p>' +
      '<div class="article-meta">' +
      '<span>' + escapeHtml(article.displayDate) + '</span>' +
      '<span class="dot-sep">' + escapeHtml(store.entryCountLabel(article)) + '</span>' +
      '</div>' +
      '</div>' +
      '</article>' +
      '</a>';
  }

  function renderCard(article) {
    var cover = article.coverImage
      ? '<div class="thumb"><img src="' + escapeHtml(article.coverImage) + '" alt="" loading="lazy"></div>'
      : thumbPlaceholder();

    return (
      '<a href="article.html?slug=' + encodeURIComponent(article.slug) + '" class="article-card-link" ' +
      'data-article data-title="' + escapeHtml(article.title) + '" data-category="' + escapeHtml(article.category) + '">' +
      '<article class="article-card reveal">' +
      cover +
      '<div class="card-body">' +
      '<span class="tag tag-accent">' + escapeHtml(article.categoryLabel) + '</span>' +
      '<h3>' + escapeHtml(article.title) + '</h3>' +
      '<p style="color:var(--text-muted);">' + escapeHtml(article.excerpt) + '</p>' +
      '<div class="article-meta">' +
      '<span>' + escapeHtml(article.displayDate) + '</span>' +
      '<span class="dot-sep">' + escapeHtml(store.entryCountLabel(article)) + '</span>' +
      '</div>' +
      '</div>' +
      '</article>' +
      '</a>'
    );
  }

  function renderGrid(articles) {
    var grid = document.getElementById('journal-grid');
    if (!grid) return;
    if (!articles.length) {
      grid.innerHTML = '';
      return;
    }
    grid.innerHTML = articles.map(renderCard).join('');
  }

  renderFeatured(store.getFeatured());
  renderGrid(store.getGrid());
})();
