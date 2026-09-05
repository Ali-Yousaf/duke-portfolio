/* ==========================================================================
   article.js
   Renders a single Article Page from the ARTICLES registry in
   articles-data.js, based on the ?slug= query param. Runs immediately
   (script tag sits after #article-root in the DOM) so content exists
   before main.js wires up scroll-reveal on DOMContentLoaded.
   ========================================================================== */
(function () {
  var store = window.ArticleStore;
  if (!store) return;

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (s) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s];
    });
  }

  function renderNotFound() {
    document.getElementById('article-title').textContent = 'Article not found';
    document.getElementById('article-eyebrow').textContent = 'Dev Journal';
    document.getElementById('breadcrumb-category').textContent = 'Not found';
    document.getElementById('devlog-list').innerHTML =
      '<div class="empty-state">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>' +
      '<p>We couldn\u2019t find that article. <a href="journal.html">Back to Dev Journal</a></p>' +
      '</div>';
  }

  function renderCover(article) {
    var el = document.getElementById('article-cover');
    if (!el) return;
    if (article.coverImage) {
      el.innerHTML = '<div class="thumb"><img src="' + escapeHtml(article.coverImage) + '" alt="" loading="lazy"></div>';
    } else if (window.ArticleThumbnails && window.ArticleThumbnails.getCategoryThumbnail) {
      el.innerHTML = window.ArticleThumbnails.getCategoryThumbnail(article);
    } else {
      el.innerHTML =
        '<div class="thumb"><div class="thumb-placeholder">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 10v4M6 12h4M15 11h.01M17.5 13h.01"/></svg>' +
        '<span>' + escapeHtml(article.categoryLabel) + '</span></div></div>';
    }
  }

  function renderHeader(article) {
    document.getElementById('doc-title').textContent = article.title + ' — Dukeelabs';
    document.getElementById('meta-description').setAttribute('content', article.excerpt);
    document.getElementById('meta-og-title').setAttribute('content', article.title);
    document.getElementById('meta-og-description').setAttribute('content', article.excerpt);

    document.getElementById('breadcrumb-category').textContent = article.categoryLabel;
    document.getElementById('article-eyebrow').textContent = article.categoryLabel;
    document.getElementById('article-title').textContent = article.title;

    var meta = document.getElementById('article-meta');
    var readTime = window.ArticleThumbnails ? window.ArticleThumbnails.getArticleReadTime(article) : '';
    meta.innerHTML =
      '<span>' + escapeHtml(article.displayDate) + '</span>' +
      (readTime ? '<span class="dot-sep">' + escapeHtml(readTime) + '</span>' : '') +
      '<span class="dot-sep">' + escapeHtml(store.entryCountLabel(article)) + '</span>' +
      (article.author ? '<span class="dot-sep">By ' + escapeHtml(article.author) + '</span>' : '');
  }

  function renderTags(article) {
    var el = document.getElementById('article-tags');
    var tags = article.tags && article.tags.length ? article.tags : [article.categoryLabel];
    el.innerHTML = tags.map(function (t) { return '<span class="tag">' + escapeHtml(t) + '</span>'; }).join('');
  }

  function devlogBlockSkeleton(devlog, index) {
    return (
      '<section class="devlog-entry reveal" id="' + escapeHtml(devlog.id) + '">' +
      '<div class="devlog-entry-head">' +
      '<span class="devlog-badge">#' + (index + 1) + '</span>' +
      '<h3>' + escapeHtml(devlog.title) + '</h3>' +
      '</div>' +
      '<div class="article-meta" style="margin-bottom:16px;">' +
      '<span>' + escapeHtml(devlog.displayDate || devlog.date || '') + '</span>' +
      (devlog.readTime ? '<span class="dot-sep">' + escapeHtml(devlog.readTime) + '</span>' : '') +
      '</div>' +
      '<div class="prose" data-devlog-body></div>' +
      '</section>'
    );
  }

  function renderDevlogs(article) {
    var list = store.getSortedDevlogs(article);
    var container = document.getElementById('devlog-list');

    if (!list.length) {
      container.innerHTML =
        '<div class="empty-state"><p>No devlogs have been published for this article yet.</p></div>';
      return;
    }

    container.innerHTML = list.map(devlogBlockSkeleton).join('');

    list.forEach(function (devlog) {
      var section = document.getElementById(devlog.id);
      var body = section && section.querySelector('[data-devlog-body]');
      if (!body) return;
      store.resolveDevlogHtml(devlog).then(function (html) {
        body.innerHTML = html;
      }).catch(function () {
        body.innerHTML = '<p><em>Could not load this devlog.</em></p>';
      });
    });
  }

  var params = new URLSearchParams(location.search);
  var slug = params.get('slug');
  if (!slug) {
    renderNotFound();
    return;
  }

  var article = store.getBySlug(slug);
  if (!article) {
    renderNotFound();
    return;
  }

  renderHeader(article);
  renderCover(article);
  renderDevlogs(article);
  renderTags(article);
})();
