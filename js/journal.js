/* ==========================================================================
   journal.js
   Renders the featured slot + Article Card grid on journal.html from the
   ARTICLES registry in articles-data.js. Generates distinct, generic
   category thumbnails for Devlogs, Tutorials, and Unity Tips.
   ========================================================================== */
(function () {
  var store = window.ArticleStore;
  if (!store) return;

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (s) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s];
    });
  }

  /* ---------- Category Thumbnail SVG Generators ---------- */

  // 1. Devlog: Game development / WIP visual language
  function getDevlogThumbnailSvg(title) {
    return (
      '<svg class="category-thumb-svg" viewBox="0 0 480 270" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '  <pattern id="devlog-grid" width="24" height="24" patternUnits="userSpaceOnUse">' +
      '    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(91, 140, 255, 0.08)" stroke-width="1"/>' +
      '  </pattern>' +
      '  <linearGradient id="devlog-grad" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '    <stop offset="0%" stop-color="#090B10"/>' +
      '    <stop offset="100%" stop-color="#10131B"/>' +
      '  </linearGradient>' +
      '</defs>' +
      '<rect width="480" height="270" fill="url(#devlog-grad)"/>' +
      '<rect width="480" height="270" fill="url(#devlog-grid)"/>' +
      '<!-- Viewport Framing -->' +
      '<rect x="20" y="20" width="440" height="230" rx="8" fill="none" stroke="rgba(91, 140, 255, 0.2)" stroke-width="1" stroke-dasharray="4 4"/>' +
      '<!-- Reticle corners -->' +
      '<path d="M 20 34 L 20 20 L 34 20" fill="none" stroke="#00E599" stroke-width="2"/>' +
      '<path d="M 446 20 L 460 20 L 460 34" fill="none" stroke="#00E599" stroke-width="2"/>' +
      '<path d="M 20 236 L 20 250 L 34 250" fill="none" stroke="#00E599" stroke-width="2"/>' +
      '<path d="M 446 250 L 460 250 L 460 236" fill="none" stroke="#00E599" stroke-width="2"/>' +
      '<!-- HUD Top Bar -->' +
      '<text x="36" y="44" font-family="monospace" font-size="10" fill="#00E599" font-weight="600" letter-spacing="1">DEVLOG // IN-DEV SYSTEM</text>' +
      '<circle cx="440" cy="40" r="4" fill="#00E599"/>' +
      '<!-- 3D Wireframe Cube Gizmo -->' +
      '<g transform="translate(100, 140)">' +
      '  <polygon points="0,-40 35,-20 35,20 0,40 -35,20 -35,-20" fill="rgba(91, 140, 255, 0.08)" stroke="#00E599" stroke-width="1.5"/>' +
      '  <line x1="0" y1="-40" x2="0" y2="40" stroke="#00E599" stroke-width="1.2" stroke-dasharray="2 2"/>' +
      '  <line x1="-35" y1="-20" x2="35" y2="20" stroke="#00E599" stroke-width="1.2" stroke-dasharray="2 2"/>' +
      '  <line x1="35" y1="-20" x2="-35" y2="20" stroke="#00E599" stroke-width="1.2" stroke-dasharray="2 2"/>' +
      '  <circle cx="0" cy="0" r="3" fill="#00E599"/>' +
      '</g>' +
      '<!-- Progress and Build Info -->' +
      '<g transform="translate(180, 100)">' +
      '  <text x="0" y="0" font-family="monospace" font-size="11" fill="#A1A8B3">SYS.BUILD: v0.8.4-dev</text>' +
      '  <text x="0" y="20" font-family="monospace" font-size="11" fill="#A1A8B3">LOOP.TICK: 60Hz // PHYS_OK</text>' +
      '  <text x="0" y="40" font-family="monospace" font-size="11" fill="#A1A8B3">PIPELINE: PROTOTYPE -&gt; SHIP</text>' +
      '  <!-- Progress bar -->' +
      '  <rect x="0" y="55" width="240" height="6" rx="3" fill="rgba(255,255,255,0.08)"/>' +
      '  <rect x="0" y="55" width="180" height="6" rx="3" fill="url(#devlog-bar)"/>' +
      '  <defs>' +
      '    <linearGradient id="devlog-bar" x1="0%" y1="0%" x2="100%" y2="0%">' +
      '      <stop offset="0%" stop-color="#00E599"/>' +
      '      <stop offset="100%" stop-color="#00E599"/>' +
      '    </linearGradient>' +
      '  </defs>' +
      '  <text x="0" y="78" font-family="monospace" font-size="9" fill="#7A828D">SPRINT PROGRESS: 75%</text>' +
      '</g>' +
      '<!-- Bottom Tech Footer -->' +
      '<text x="36" y="235" font-family="monospace" font-size="9" fill="#26F7AE">COORD: [X: 142.8 Y: 084.2 Z: 000.0]</text>' +
      '</svg>'
    );
  }

  // 2. Tutorial: Technical learning / code / nodes visual language
  function getTutorialThumbnailSvg(title) {
    return (
      '<svg class="category-thumb-svg" viewBox="0 0 480 270" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '  <pattern id="tut-dots" width="20" height="20" patternUnits="userSpaceOnUse">' +
      '    <circle cx="2" cy="2" r="1" fill="rgba(61, 217, 179, 0.1)"/>' +
      '  </pattern>' +
      '  <linearGradient id="tut-grad" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '    <stop offset="0%" stop-color="#090B10"/>' +
      '    <stop offset="100%" stop-color="#0E1417"/>' +
      '  </linearGradient>' +
      '</defs>' +
      '<rect width="480" height="270" fill="url(#tut-grad)"/>' +
      '<rect width="480" height="270" fill="url(#tut-dots)"/>' +
      '<!-- Frame -->' +
      '<rect x="20" y="20" width="440" height="230" rx="8" fill="none" stroke="rgba(61, 217, 179, 0.22)" stroke-width="1"/>' +
      '<!-- Top header -->' +
      '<text x="36" y="44" font-family="monospace" font-size="10" fill="#00E599" font-weight="600" letter-spacing="1">TUTORIAL // ARCHITECTURE &amp; CODE</text>' +
      '<rect x="380" y="32" width="64" height="18" rx="4" fill="rgba(61, 217, 179, 0.15)"/>' +
      '<text x="392" y="45" font-family="monospace" font-size="9" fill="#00E599" font-weight="600">GUIDE</text>' +
      '<!-- Node Graph -->' +
      '<g transform="translate(60, 110)">' +
      '  <!-- Nodes -->' +
      '  <rect x="0" y="0" width="90" height="34" rx="6" fill="#121820" stroke="#00E599" stroke-width="1.5"/>' +
      '  <text x="14" y="22" font-family="monospace" font-size="10" fill="#F5F7FA">Input.Data</text>' +
      '  <!-- Connection line -->' +
      '  <path d="M 90 17 C 120 17, 130 50, 160 50" fill="none" stroke="#00E599" stroke-width="1.8" stroke-dasharray="3 3"/>' +
      '  <rect x="160" y="33" width="105" height="34" rx="6" fill="#121820" stroke="#00E599" stroke-width="1.5"/>' +
      '  <text x="174" y="55" font-family="monospace" font-size="10" fill="#F5F7FA">ProcessTick()</text>' +
      '  <path d="M 265 50 C 290 50, 300 20, 330 20" fill="none" stroke="#00E599" stroke-width="1.8"/>' +
      '  <rect x="330" y="3" width="70" height="34" rx="6" fill="#121820" stroke="#00E599" stroke-width="1.5"/>' +
      '  <text x="344" y="25" font-family="monospace" font-size="10" fill="#00E599">Result</text>' +
      '</g>' +
      '<!-- Code preview block -->' +
      '<g transform="translate(60, 175)">' +
      '  <rect x="0" y="0" width="360" height="48" rx="6" fill="#0b0e14" stroke="rgba(255,255,255,0.08)"/>' +
      '  <text x="16" y="20" font-family="monospace" font-size="10" fill="#26F7AE">public interface ITickable {</text>' +
      '  <text x="32" y="36" font-family="monospace" font-size="10" fill="#00E599">  void Tick(float deltaTime);</text>' +
      '  <text x="210" y="36" font-family="monospace" font-size="10" fill="#7A828D">}</text>' +
      '</g>' +
      '</svg>'
    );
  }

  // 3. Unity Tips: Game-engine inspector / hierarchy / transform visual language
  function getUnityTipsThumbnailSvg(title) {
    return (
      '<svg class="category-thumb-svg" viewBox="0 0 480 270" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '  <linearGradient id="unity-grad" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '    <stop offset="0%" stop-color="#140f21"/>' +
      '    <stop offset="100%" stop-color="#1f1533"/>' +
      '  </linearGradient>' +
      '</defs>' +
      '<rect width="480" height="270" fill="url(#unity-grad)"/>' +
      '<!-- Subtle grid lines -->' +
      '<path d="M 0 60 L 480 60 M 0 120 L 480 120 M 0 180 L 480 180 M 0 240 L 480 240" stroke="rgba(168, 85, 247, 0.08)" stroke-width="1"/>' +
      '<path d="M 120 0 L 120 270 M 240 0 L 240 270 M 360 0 L 360 270" stroke="rgba(168, 85, 247, 0.08)" stroke-width="1"/>' +
      '<!-- Frame -->' +
      '<rect x="20" y="20" width="440" height="230" rx="8" fill="none" stroke="rgba(168, 85, 247, 0.25)" stroke-width="1"/>' +
      '<!-- Header -->' +
      '<text x="36" y="44" font-family="monospace" font-size="10" fill="#A855F7" font-weight="600" letter-spacing="1">UNITY TIP // ENGINE ARCHITECTURE</text>' +
      '<text x="360" y="44" font-family="monospace" font-size="9" fill="#FBBF24">C# OPTIMIZE</text>' +
      '<!-- Inspector Mockup -->' +
      '<g transform="translate(40, 70)">' +
      '  <!-- Panel -->' +
      '  <rect x="0" y="0" width="220" height="150" rx="6" fill="#0f1118" stroke="rgba(255,255,255,0.1)"/>' +
      '  <!-- Component Header -->' +
      '  <rect x="0" y="0" width="220" height="26" rx="6" fill="#181c28"/>' +
      '  <text x="12" y="17" font-family="monospace" font-size="10" fill="#F5F7FA" font-weight="600">Transform &amp; Cache</text>' +
      '  <!-- Property rows -->' +
      '  <text x="12" y="48" font-family="monospace" font-size="9" fill="#A1A8B3">Pos X:  0.00</text>' +
      '  <text x="90" y="48" font-family="monospace" font-size="9" fill="#A1A8B3">Y:  1.00</text>' +
      '  <text x="160" y="48" font-family="monospace" font-size="9" fill="#A1A8B3">Z:  0.00</text>' +
      '  <line x1="12" y1="62" x2="208" y2="62" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>' +
      '  <!-- Component reference -->' +
      '  <text x="12" y="84" font-family="monospace" font-size="9" fill="#A855F7">Cached Ref: [ Rigidbody ]</text>' +
      '  <rect x="12" y="96" width="196" height="20" rx="4" fill="rgba(61, 217, 179, 0.1)" stroke="rgba(61, 217, 179, 0.3)"/>' +
      '  <text x="20" y="110" font-family="monospace" font-size="8.5" fill="#00E599">Awake() Cached // 0 alloc</text>' +
      '  <text x="12" y="136" font-family="monospace" font-size="8" fill="#7A828D">Update(): 0x GetComponent calls</text>' +
      '</g>' +
      '<!-- Hierarchy Tree on Right -->' +
      '<g transform="translate(280, 75)">' +
      '  <text x="0" y="14" font-family="monospace" font-size="10" fill="#A855F7" font-weight="600">Hierarchy</text>' +
      '  <text x="12" y="38" font-family="monospace" font-size="9" fill="#F5F7FA">▼ SceneRoot</text>' +
      '  <text x="28" y="58" font-family="monospace" font-size="9" fill="#A1A8B3">► PlayerController</text>' +
      '  <text x="44" y="78" font-family="monospace" font-size="9" fill="#00E599">● TickManager</text>' +
      '  <text x="28" y="98" font-family="monospace" font-size="9" fill="#A1A8B3">► Environment</text>' +
      '  <text x="28" y="118" font-family="monospace" font-size="9" fill="#A1A8B3">► CameraRig</text>' +
      '</g>' +
      '</svg>'
    );
  }

  function getCategoryThumbnail(article) {
    if (article.coverImage) {
      return '<div class="thumb"><img src="' + escapeHtml(article.coverImage) + '" alt="" loading="lazy"></div>';
    }
    var cat = (article.category || '').toLowerCase();
    var svgContent = '';
    if (cat === 'unity-tips' || cat === 'unity') {
      svgContent = getUnityTipsThumbnailSvg(article.title);
    } else if (cat === 'tutorial' || cat === 'tutorials') {
      svgContent = getTutorialThumbnailSvg(article.title);
    } else {
      svgContent = getDevlogThumbnailSvg(article.title);
    }
    return '<div class="thumb">' + svgContent + '</div>';
  }

  function getArticleReadTime(article) {
    var logs = article.devlogs || [];
    if (!logs.length) return '3 min read';
    var totalMin = 0;
    logs.forEach(function (d) {
      var match = (d.readTime || '').match(/(\d+)/);
      if (match) totalMin += parseInt(match[1], 10);
    });
    if (totalMin > 0) return totalMin + ' min read';
    return '4 min read';
  }

  function renderFeatured(article) {
    var slot = document.getElementById('journal-featured');
    if (!slot || !article) return;
    var cover = getCategoryThumbnail(article);
    var readTime = getArticleReadTime(article);

    slot.innerHTML =
      '<a href="article.html?slug=' + encodeURIComponent(article.slug) + '" style="display:block; text-decoration:none;">' +
      '<article class="featured-article reveal">' +
      cover +
      '<div class="featured-body">' +
      '<div class="article-card-header">' +
      '<span class="eyebrow">Featured &middot; ' + escapeHtml(article.categoryLabel) + '</span>' +
      '<span class="article-read-time">' +
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' +
      escapeHtml(readTime) +
      '</span>' +
      '</div>' +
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

  function renderCard(article, index) {
    var cover = getCategoryThumbnail(article);
    var readTime = getArticleReadTime(article);

    return (
      '<a href="article.html?slug=' + encodeURIComponent(article.slug) + '" class="article-card-link" ' +
      'data-article data-title="' + escapeHtml(article.title) + '" data-category="' + escapeHtml(article.category) + '">' +
      '<article class="article-card reveal" style="transition-delay:' + ((index % 3) * 80) + 'ms;">' +
      cover +
      '<div class="card-body">' +
      '<div class="article-card-header">' +
      '<span class="tag tag-accent">' + escapeHtml(article.categoryLabel) + '</span>' +
      '<span class="article-read-time">' +
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' +
      escapeHtml(readTime) +
      '</span>' +
      '</div>' +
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

  // Export thumbnail helpers so article.js can use them
  window.ArticleThumbnails = {
    getCategoryThumbnail: getCategoryThumbnail,
    getArticleReadTime: getArticleReadTime
  };

  renderFeatured(store.getFeatured());
  renderGrid(store.getGrid());
})();
