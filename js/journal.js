/* ==========================================================================
   journal.js — Dev Journal Renderer
   Renders the featured slot + Article Card grid on journal.html from
   window.ArticleStore (js/articles-data.js) with bold editorial cover plates.
   ========================================================================== */
(function () {
  var store = window.ArticleStore;
  if (!store) return;

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (s) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s];
    });
  }

  function getPosterCover(article) {
    var cat = (article.category || '').toLowerCase();
    var mod = 'poster-cover--devlog';
    var kicker = 'DEVLOG // BUILD NOTES';
    if (cat === 'unity-tips' || cat === 'unity') {
      mod = 'poster-cover--unity';
      kicker = 'UNITY TIP // C# ARCHITECTURE';
    } else if (cat === 'tutorial' || cat === 'tutorials') {
      mod = 'poster-cover--tutorial';
      kicker = 'TUTORIAL // WALKTHROUGH';
    }

    var shortTitle = String(article.title || 'Dev Journal').replace(/\s*—\s*Devlogs?$/i, '');
    return (
      '<div class="poster-cover ' + mod + '">' +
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

  function renderFeatured(article) {
    var slot = document.getElementById('journal-featured');
    if (!slot || !article) return;
    var cover = getCategoryThumbnail(article);
    var readTime = getArticleReadTime(article);

    slot.innerHTML =
      '<a href="article.html?slug=' + encodeURIComponent(article.slug) + '" class="featured-article-link">' +
      '<article class="featured-article reveal">' +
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

    return (
      '<a href="article.html?slug=' + encodeURIComponent(article.slug) + '" class="article-card-link" ' +
      'data-article data-title="' + escapeHtml(article.title) + '" data-category="' + escapeHtml(article.category) + '">' +
      '<article class="article-card reveal">' +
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

  function renderGrid(articles) {
    var grid = document.getElementById('journal-grid');
    if (!grid) return;
    grid.innerHTML = articles.length ? articles.map(renderCard).join('') : '';
  }

  window.ArticleThumbnails = {
    getCategoryThumbnail: getCategoryThumbnail,
    getArticleReadTime: getArticleReadTime
  };

  renderFeatured(store.getFeatured());
  renderGrid(store.getGrid());
})();
