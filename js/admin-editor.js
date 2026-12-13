/* ==========================================================================
   js/admin-editor.js — Series & Devlog Entry Composer + Live Reader Preview
   Provides effortless series editing, tag chips, cover image picker/uploader,
   one-click devlog templates, formatting toolbar, auto read-time estimation,
   and real-time sanitized HTML preview.
   ========================================================================== */

(function () {
  var PRESET_COVERS = [
    { label: 'None (Auto Studio Poster Cover)', value: '' },
    { label: 'Co-op Horror Game Cover', value: 'assets/devlog-cover-imgs/co-op horror game.png' },
    { label: 'Overdrive Artwork', value: 'assets/icons/overdrive.png' },
    { label: 'Gravity Falls Artwork', value: 'assets/icons/gravityfalls.png' },
    { label: 'Blade in the Storm Artwork', value: 'assets/icons/bladeinthestorm.png' },
    { label: 'Dungeon Crawler Artwork', value: 'assets/icons/dungeoncrawler.png' },
    { label: 'Better Flappy Bird Artwork', value: 'assets/icons/betterflappybird.png' },
    { label: 'Box Collider 2D Artwork', value: 'assets/icons/boxcollider2d.png' },
    { label: 'Success Probability 0 Artwork', value: 'assets/icons/sucessprobability0.png' },
    { label: 'Singularity 3D Artwork', value: 'assets/singularity.png' }
  ];

  var DEVLOG_TEMPLATE =
    '<h3>What I worked on</h3>\n' +
    '<p>Summarize today\u2019s main milestone or system you shipped.</p>\n\n' +
    '<h3>What changed</h3>\n' +
    '<ul>\n' +
    '  <li>Key feature or refactor #1.</li>\n' +
    '  <li>Key feature or refactor #2.</li>\n' +
    '</ul>\n\n' +
    '<h3>Problems I hit</h3>\n' +
    '<p>Any tricky bug, edge case, or Unity quirk you ran into and how you solved it.</p>\n\n' +
    '<h3>What I learned</h3>\n' +
    '<p>Main takeaway worth remembering for the next sprint.</p>\n\n' +
    '<h3>Next devlog</h3>\n' +
    '<p>What you are tackling next.</p>';

  var ctx = null; // { getData, markDirty, notify, onDataMutated, navigateToArticles }
  var currentArticleIndex = -1;
  var currentDevlogIndex = -1;
  var slugManuallyEdited = false;

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (s) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s];
    });
  }

  function todayIso() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function formatDisplayDate(iso, longMonth) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
    var parts = iso.split('-').map(Number);
    var dt = new Date(parts[0], parts[1] - 1, parts[2]);
    return dt.toLocaleDateString('en-US', {
      month: longMonth ? 'long' : 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function estimateReadTime(html) {
    var text = String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    var words = text ? text.split(' ').length : 0;
    var mins = Math.max(1, Math.round(words / 180));
    return mins + ' min read';
  }

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 72);
  }

  function getActiveArticle() {
    var data = ctx && ctx.getData();
    if (!data || currentArticleIndex < 0 || currentArticleIndex >= data.articles.length) return null;
    return data.articles[currentArticleIndex];
  }

  function getActiveDevlog() {
    var art = getActiveArticle();
    if (!art || !Array.isArray(art.devlogs)) return null;
    if (currentDevlogIndex < 0 || currentDevlogIndex >= art.devlogs.length) return null;
    return art.devlogs[currentDevlogIndex];
  }

  function populateCoverSelect(selectedVal) {
    var sel = document.getElementById('ed-cover-select');
    if (!sel) return;
    sel.innerHTML = PRESET_COVERS.map(function (c) {
      return '<option value="' + escapeHtml(c.value) + '">' + escapeHtml(c.label) + '</option>';
    }).join('');
    var matchesPreset = PRESET_COVERS.some(function (c) { return c.value === (selectedVal || ''); });
    sel.value = matchesPreset ? (selectedVal || '') : '';
  }

  function updateCoverPreview(coverPath) {
    var img = document.getElementById('ed-cover-preview');
    if (!img) return;
    if (coverPath && coverPath.trim()) {
      img.src = coverPath.trim();
      img.hidden = false;
    } else {
      img.hidden = true;
    }
  }

  function renderCategorySelect() {
    var sel = document.getElementById('ed-category');
    var art = getActiveArticle();
    if (!sel || !window.AdminCategories) return;
    sel.innerHTML = window.AdminCategories.buildCategoryOptionsHtml(art ? art.category : '');
  }

  function renderTags() {
    var wrap = document.getElementById('ed-tags-wrap');
    var input = document.getElementById('ed-tag-input');
    var art = getActiveArticle();
    if (!wrap || !input || !art) return;

    wrap.querySelectorAll('.tag-pill').forEach(function (el) { el.remove(); });
    (art.tags || []).forEach(function (tag, idx) {
      var pill = document.createElement('span');
      pill.className = 'tag-pill';
      pill.innerHTML = '<span>' + escapeHtml(tag) + '</span><button type="button" data-remove-tag="' + idx + '" aria-label="Remove tag">×</button>';
      wrap.insertBefore(pill, input);
    });
  }

  function renderDevlogTabs() {
    var art = getActiveArticle();
    var tabsEl = document.getElementById('ed-devlog-tabs');
    var countEl = document.getElementById('ed-devlog-count');
    var formWrap = document.getElementById('ed-devlog-form');
    var emptyBox = document.getElementById('ed-devlog-empty');
    if (!art || !tabsEl) return;

    var logs = art.devlogs || [];
    if (countEl) countEl.textContent = String(logs.length);

    if (!logs.length) {
      tabsEl.innerHTML = '';
      if (formWrap) formWrap.hidden = true;
      if (emptyBox) emptyBox.hidden = false;
      currentDevlogIndex = -1;
      return;
    }

    if (currentDevlogIndex < 0 || currentDevlogIndex >= logs.length) {
      currentDevlogIndex = logs.length - 1;
    }

    if (formWrap) formWrap.hidden = false;
    if (emptyBox) emptyBox.hidden = true;

    tabsEl.innerHTML = logs.map(function (dl, idx) {
      var activeCls = idx === currentDevlogIndex ? ' is-active' : '';
      return '<button type="button" class="devlog-tab-btn' + activeCls + '" data-dl-idx="' + idx + '" title="' + escapeHtml(dl.title) + '">#' + (idx + 1) + ' · ' + escapeHtml(dl.title) + '</button>';
    }).join('');

    loadDevlogFields();
  }

  function renderLivePreview() {
    var previewEl = document.getElementById('dl-preview');
    var htmlInput = document.getElementById('dl-html');
    if (!previewEl || !htmlInput) return;

    var raw = htmlInput.value || '';
    var safeHtml = window.ArticleStore && window.ArticleStore.sanitizeHtml
      ? window.ArticleStore.sanitizeHtml(raw)
      : raw;

    previewEl.innerHTML = safeHtml.trim()
      ? safeHtml
      : '<p style="opacity:0.55;">Start typing HTML on the left or click <strong>Insert Devlog Template</strong> to see your live preview.</p>';
  }

  function loadDevlogFields() {
    var dl = getActiveDevlog();
    if (!dl) return;
    document.getElementById('dl-title').value = dl.title || '';
    document.getElementById('dl-date').value = dl.date || todayIso();
    document.getElementById('dl-readtime').value = dl.readTime || '3 min read';
    document.getElementById('dl-html').value = dl.html || '';
    renderLivePreview();
  }

  function openArticle(index, autoAddDevlog) {
    var data = ctx.getData();
    if (index < 0 || index >= data.articles.length) return;
    currentArticleIndex = index;
    slugManuallyEdited = true;

    var art = data.articles[index];
    document.getElementById('editor-heading').textContent = art.title || 'Untitled Series';
    document.getElementById('ed-title').value = art.title || '';
    document.getElementById('ed-slug').value = art.slug || '';
    document.getElementById('ed-date').value = art.date || todayIso();
    document.getElementById('ed-excerpt').value = art.excerpt || '';
    document.getElementById('ed-featured').checked = Boolean(art.featured);
    document.getElementById('ed-cover-custom').value = art.coverImage || '';

    renderCategorySelect();
    populateCoverSelect(art.coverImage || '');
    updateCoverPreview(art.coverImage || '');
    renderTags();

    currentDevlogIndex = (art.devlogs || []).length - 1;
    renderDevlogTabs();

    if (autoAddDevlog) {
      addNewDevlogEntry();
    }
  }

  function createNewArticleSeries() {
    var data = ctx.getData();
    var firstCat = (data.categories && data.categories[0]) || { id: 'devlog', singularLabel: 'Devlog', label: 'Dev Logs' };
    var iso = todayIso();
    var uniqueSlug = 'new-devlog-series-' + Date.now().toString(36);

    var freshArticle = {
      slug: uniqueSlug,
      title: 'New Game Project — Devlogs',
      excerpt: 'Session-by-session build notes, prototypes, and technical lessons learned.',
      category: firstCat.id,
      categoryLabel: firstCat.singularLabel || firstCat.label,
      date: iso,
      displayDate: formatDisplayDate(iso, false),
      author: 'Duke',
      featured: false,
      coverImage: null,
      tags: ['Unity', firstCat.singularLabel || firstCat.label],
      devlogs: [
        {
          id: 'devlog-1',
          title: 'Devlog #1: Kickoff & Core Prototype',
          date: iso,
          displayDate: formatDisplayDate(iso, true),
          readTime: '2 min read',
          html: DEVLOG_TEMPLATE
        }
      ]
    };

    data.articles.unshift(freshArticle);
    ctx.markDirty();
    ctx.onDataMutated();

    openArticle(0, false);
    slugManuallyEdited = false;
    var titleEl = document.getElementById('ed-title');
    if (titleEl) {
      titleEl.focus();
      titleEl.select();
    }
    ctx.notify('Created new series! Edit the details and click Publish Live when ready.');
  }

  function addNewDevlogEntry() {
    var art = getActiveArticle();
    if (!art) return;
    if (!Array.isArray(art.devlogs)) art.devlogs = [];

    var nextNum = art.devlogs.length + 1;
    var iso = todayIso();
    var entry = {
      id: 'devlog-' + nextNum + '-' + Date.now().toString(36).slice(-3),
      title: 'Devlog #' + nextNum + ': ',
      date: iso,
      displayDate: formatDisplayDate(iso, true),
      readTime: '2 min read',
      html: DEVLOG_TEMPLATE
    };

    art.devlogs.push(entry);
    // Keep parent article date fresh with newest devlog
    art.date = iso;
    art.displayDate = formatDisplayDate(iso, false);
    document.getElementById('ed-date').value = iso;

    currentDevlogIndex = art.devlogs.length - 1;
    ctx.markDirty();
    renderDevlogTabs();
    ctx.onDataMutated();

    var dlTitle = document.getElementById('dl-title');
    if (dlTitle) {
      dlTitle.focus();
      dlTitle.setSelectionRange(dlTitle.value.length, dlTitle.value.length);
    }
  }

  function applyFormatting(type) {
    var ta = document.getElementById('dl-html');
    if (!ta) return;

    if (type === 'template') {
      if (ta.value.trim() && !window.confirm('Append the structured devlog template below your current draft?')) {
        return;
      }
      ta.value = ta.value.trim() ? ta.value.trim() + '\n\n' + DEVLOG_TEMPLATE : DEVLOG_TEMPLATE;
      ta.dispatchEvent(new Event('input'));
      ta.focus();
      return;
    }

    var start = ta.selectionStart;
    var end = ta.selectionEnd;
    var sel = ta.value.slice(start, end);
    var insert = '';

    switch (type) {
      case 'h3': insert = '<h3>' + (sel || 'Section Heading') + '</h3>\n'; break;
      case 'p': insert = '<p>' + (sel || 'Write your paragraph here.') + '</p>\n'; break;
      case 'bold': insert = '<strong>' + (sel || 'important text') + '</strong>'; break;
      case 'code': insert = '<code>' + (sel || 'GetComponent<T>()') + '</code>'; break;
      case 'pre': insert = '<pre><code>' + (sel || 'void Update()\n{\n    // code snippet\n}') + '</code></pre>\n'; break;
      case 'ul': insert = '<ul>\n  <li>' + (sel || 'First bullet point.') + '</li>\n  <li>Second bullet point.</li>\n</ul>\n'; break;
      case 'quote': insert = '<blockquote><p>' + (sel || 'Key design lesson or quote.') + '</p></blockquote>\n'; break;
      case 'link': {
        var href = window.prompt('Enter link URL (https://...):', 'https://');
        if (!href) return;
        insert = '<a href="' + escapeHtml(href.trim()) + '" target="_blank" rel="noopener noreferrer">' + (sel || 'Link label') + '</a>';
        break;
      }
      default: return;
    }

    ta.value = ta.value.slice(0, start) + insert + ta.value.slice(end);
    ta.selectionStart = ta.selectionEnd = start + insert.length;
    ta.dispatchEvent(new Event('input'));
    ta.focus();
  }

  function wireInputs() {
    // Series fields
    document.getElementById('ed-title').addEventListener('input', function (e) {
      var art = getActiveArticle();
      if (!art) return;
      art.title = e.target.value;
      document.getElementById('editor-heading').textContent = art.title || 'Untitled Series';
      if (!slugManuallyEdited) {
        var s = slugify(art.title.replace(/\s*[—–-]\s*devlogs?$/i, ''));
        if (s) {
          art.slug = s;
          document.getElementById('ed-slug').value = s;
        }
      }
      ctx.markDirty();
      ctx.onDataMutated();
    });

    document.getElementById('ed-slug').addEventListener('input', function (e) {
      var art = getActiveArticle();
      if (!art) return;
      slugManuallyEdited = true;
      art.slug = e.target.value.trim();
      ctx.markDirty();
    });

    document.getElementById('ed-category').addEventListener('change', function (e) {
      var art = getActiveArticle();
      if (!art) return;
      var cat = ctx.getData().categories.find(function (c) { return c.id === e.target.value; });
      if (!cat) return;
      art.category = cat.id;
      art.categoryLabel = cat.singularLabel || cat.label;
      ctx.markDirty();
      ctx.onDataMutated();
    });

    document.getElementById('ed-date').addEventListener('change', function (e) {
      var art = getActiveArticle();
      if (!art) return;
      art.date = e.target.value;
      art.displayDate = formatDisplayDate(art.date, false);
      ctx.markDirty();
      ctx.onDataMutated();
    });

    document.getElementById('ed-excerpt').addEventListener('input', function (e) {
      var art = getActiveArticle();
      if (!art) return;
      art.excerpt = e.target.value;
      ctx.markDirty();
    });

    document.getElementById('ed-featured').addEventListener('change', function (e) {
      var art = getActiveArticle();
      if (!art) return;
      if (e.target.checked) {
        ctx.getData().articles.forEach(function (a) { a.featured = false; });
      }
      art.featured = e.target.checked;
      ctx.markDirty();
      ctx.onDataMutated();
    });

    document.getElementById('ed-cover-select').addEventListener('change', function (e) {
      var art = getActiveArticle();
      if (!art) return;
      art.coverImage = e.target.value || null;
      document.getElementById('ed-cover-custom').value = e.target.value || '';
      updateCoverPreview(art.coverImage);
      ctx.markDirty();
      ctx.onDataMutated();
    });

    document.getElementById('ed-cover-custom').addEventListener('input', function (e) {
      var art = getActiveArticle();
      if (!art) return;
      var val = e.target.value.trim();
      art.coverImage = val || null;
      updateCoverPreview(art.coverImage);
      ctx.markDirty();
    });

    document.getElementById('ed-cover-upload').addEventListener('change', async function (e) {
      var file = e.target.files && e.target.files[0];
      e.target.value = '';
      var art = getActiveArticle();
      if (!file || !art) return;

      try {
        ctx.notify('Uploading cover image to GitHub…');
        var res = await window.AdminAuth.uploadCoverImage(file);
        art.coverImage = res.path;
        document.getElementById('ed-cover-custom').value = res.path;
        updateCoverPreview(res.path);
        ctx.markDirty();
        ctx.onDataMutated();
        ctx.notify('Cover uploaded to ' + res.path + '!');
      } catch (err) {
        ctx.notify(err.message || 'Cover upload failed', true);
      }
    });

    // Tag chips input
    var tagInput = document.getElementById('ed-tag-input');
    tagInput.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ',') return;
      e.preventDefault();
      var art = getActiveArticle();
      var val = tagInput.value.replace(/,/g, '').trim();
      if (!art || !val) return;
      if (!Array.isArray(art.tags)) art.tags = [];
      if (art.tags.indexOf(val) === -1) {
        art.tags.push(val);
        ctx.markDirty();
        renderTags();
      }
      tagInput.value = '';
    });

    document.getElementById('ed-tags-wrap').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-remove-tag]');
      if (!btn) return;
      var art = getActiveArticle();
      if (!art || !Array.isArray(art.tags)) return;
      art.tags.splice(parseInt(btn.dataset.removeTag, 10), 1);
      ctx.markDirty();
      renderTags();
    });

    // Devlog entry tabs & fields
    document.getElementById('ed-devlog-tabs').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-dl-idx]');
      if (!btn) return;
      currentDevlogIndex = parseInt(btn.dataset.dlIdx, 10);
      renderDevlogTabs();
    });

    document.getElementById('btn-add-devlog').addEventListener('click', addNewDevlogEntry);

    document.getElementById('dl-title').addEventListener('input', function (e) {
      var dl = getActiveDevlog();
      if (!dl) return;
      dl.title = e.target.value;
      var activeTab = document.querySelector('#ed-devlog-tabs .devlog-tab-btn.is-active');
      if (activeTab) activeTab.textContent = '#' + (currentDevlogIndex + 1) + ' · ' + (dl.title || 'Untitled');
      ctx.markDirty();
    });

    document.getElementById('dl-date').addEventListener('change', function (e) {
      var dl = getActiveDevlog();
      if (!dl) return;
      dl.date = e.target.value;
      dl.displayDate = formatDisplayDate(dl.date, true);
      ctx.markDirty();
    });

    document.getElementById('dl-readtime').addEventListener('input', function (e) {
      var dl = getActiveDevlog();
      if (!dl) return;
      dl.readTime = e.target.value;
      ctx.markDirty();
    });

    document.getElementById('dl-html').addEventListener('input', function (e) {
      var dl = getActiveDevlog();
      if (!dl) return;
      dl.html = e.target.value;
      var autoTime = estimateReadTime(dl.html);
      dl.readTime = autoTime;
      document.getElementById('dl-readtime').value = autoTime;
      renderLivePreview();
      ctx.markDirty();
    });

    document.getElementById('composer-toolbar').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-fmt]');
      if (!btn) return;
      applyFormatting(btn.dataset.fmt);
    });

    document.getElementById('btn-delete-devlog').addEventListener('click', function () {
      var art = getActiveArticle();
      var dl = getActiveDevlog();
      if (!art || !dl) return;
      if (!window.confirm('Delete devlog entry "' + dl.title + '"?')) return;
      art.devlogs.splice(currentDevlogIndex, 1);
      currentDevlogIndex = Math.max(0, currentDevlogIndex - 1);
      ctx.markDirty();
      renderDevlogTabs();
      ctx.onDataMutated();
      ctx.notify('Deleted devlog entry.');
    });

    document.getElementById('btn-delete-article').addEventListener('click', function () {
      var art = getActiveArticle();
      if (!art) return;
      if (!window.confirm('Delete entire series "' + art.title + '" and all ' + (art.devlogs || []).length + ' devlogs inside it?')) return;
      ctx.getData().articles.splice(currentArticleIndex, 1);
      currentArticleIndex = -1;
      currentDevlogIndex = -1;
      ctx.markDirty();
      ctx.onDataMutated();
      ctx.navigateToArticles();
      ctx.notify('Deleted series "' + art.title + '".');
    });

    document.getElementById('btn-back-to-articles').addEventListener('click', function () {
      ctx.navigateToArticles();
    });
  }

  function init(context) {
    ctx = context;
    wireInputs();
  }

  window.AdminEditor = {
    init: init,
    openArticle: openArticle,
    createNewArticleSeries: createNewArticleSeries,
    refreshCategories: renderCategorySelect,
    getActiveArticleIndex: function () { return currentArticleIndex; }
  };
})();
