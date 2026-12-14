/* ==========================================================================
   article.js — Dynamic Article & Devlog Reader
   Renders a single Article Page from window.ArticleStore based on ?slug=,
   automatically updating once live JSON / API hydration resolves.
   ========================================================================== */
(function () {
  var store = window.ArticleStore;
  if (!store) return;

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (s) {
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
      el.innerHTML = '<div class="thumb"><img src="' + escapeHtml(article.coverImage) + '" alt="' + escapeHtml(article.title) + '" loading="lazy"></div>';
    } else if (window.ArticleThumbnails && window.ArticleThumbnails.getCategoryThumbnail) {
      el.innerHTML = window.ArticleThumbnails.getCategoryThumbnail(article);
    } else {
      var cat = store.getCategoryById ? store.getCategoryById(article.category) : null;
      var accent = (cat && cat.accent) || '#2447E5';
      var kicker = (cat && cat.kicker) || (String(article.categoryLabel || 'DEVLOG').toUpperCase() + ' // NOTES');
      var shortTitle = String(article.title || 'Dev Journal').replace(/\s*[\|\-]\s*(Devlogs?|Shaders|Postmortems|Unity Tip)$/i, '');
      el.innerHTML =
        '<div class="thumb">' +
        '<div class="poster-cover" style="background:' + escapeHtml(accent) + '; color:#FFF4E4;">' +
        '  <span class="poster-cover-kicker">' + escapeHtml(kicker) + '</span>' +
        '  <div class="poster-cover-title">' + escapeHtml(shortTitle) + '</div>' +
        '  <span class="poster-cover-shape" aria-hidden="true"></span>' +
        '</div></div>';
    }
  }

  function renderHeader(article) {
    document.getElementById('doc-title').textContent = article.title + ' | Dukeelabs';
    var descEl = document.getElementById('meta-description');
    var ogTitle = document.getElementById('meta-og-title');
    var ogDesc = document.getElementById('meta-og-description');
    if (descEl) descEl.setAttribute('content', article.excerpt || '');
    if (ogTitle) ogTitle.setAttribute('content', article.title || '');
    if (ogDesc) ogDesc.setAttribute('content', article.excerpt || '');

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
    if (!el) return;
    var tags = article.tags && article.tags.length ? article.tags : [article.categoryLabel];
    el.innerHTML = tags.map(function (t) { return '<span class="tag">' + escapeHtml(t) + '</span>'; }).join('');
  }

  function devlogBlockSkeleton(devlog, index) {
    return (
      '<section class="devlog-entry reveal is-visible" id="' + escapeHtml(devlog.id) + '">' +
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

  store.onReady(function () {
    var article = store.getBySlug(slug);
    if (!article) {
      renderNotFound();
      return;
    }
    renderHeader(article);
    renderCover(article);
    renderDevlogs(article);
    renderTags(article);
  });
})();
