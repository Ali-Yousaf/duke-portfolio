/* ==========================================================================
   articles-data.js — Unified Dynamic Dev Journal Store
   Hydrates categories, articles, and devlogs from data/journal-data.json
   and live /api/journal (when hosted on Vercel), with defense-in-depth
   HTML sanitization on every read.
   ========================================================================== */

(function () {
  var DEFAULT_CATEGORIES = [
    {
      id: 'devlog',
      label: 'Dev Logs',
      singularLabel: 'Devlog',
      accent: '#2447E5',
      kicker: 'DEVLOG // BUILD NOTES',
      description: 'Session-by-session build logs, gameplay systems, and iteration notes.'
    },
    {
      id: 'unity-tips',
      label: 'Unity Tips',
      singularLabel: 'Unity Tip',
      accent: '#5B2BE0',
      kicker: 'UNITY TIP // C# ARCHITECTURE',
      description: 'Practical Unity & C# optimization patterns and clean architecture.'
    },
    {
      id: 'tutorial',
      label: 'Tutorials',
      singularLabel: 'Tutorial',
      accent: '#187846',
      kicker: 'TUTORIAL // WALKTHROUGH',
      description: 'Step-by-step guides on game mechanics, tooling, and 3D workflows.'
    }
  ];

  var state = {
    loaded: false,
    updatedAt: null,
    categories: DEFAULT_CATEGORIES.slice(),
    articles: []
  };

  var listeners = [];

  /* ---------- Defense-in-Depth Client HTML Sanitizer ---------- */
  var ALLOWED_TAGS = {
    P: true, BR: true, HR: true,
    H2: true, H3: true, H4: true,
    STRONG: true, B: true, EM: true, I: true, U: true, S: true, MARK: true,
    UL: true, OL: true, LI: true,
    BLOCKQUOTE: true, PRE: true, CODE: true,
    A: true, IMG: true, FIGURE: true, FIGCAPTION: true,
    SPAN: true, DIV: true
  };

  function isSafeUrl(url, allowRelative) {
    if (!url) return false;
    var trimmed = String(url).trim();
    if (!trimmed) return false;
    if (allowRelative && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !trimmed.startsWith('//')) {
      return true;
    }
    try {
      var parsed = new URL(trimmed, window.location.origin);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:';
    } catch (_) {
      return false;
    }
  }

  function sanitizeNode(node) {
    var children = Array.prototype.slice.call(node.childNodes);
    children.forEach(function (child) {
      if (child.nodeType === 1) {
        var tag = child.tagName.toUpperCase();
        if (!ALLOWED_TAGS[tag]) {
          // Strip dangerous containers entirely (script, style, iframe, svg, object, form)
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED' || tag === 'SVG' || tag === 'NOSCRIPT') {
            child.parentNode && child.parentNode.removeChild(child);
            return;
          }
          // Unwrap unknown benign wrapper tags while keeping sanitized children
          sanitizeNode(child);
          while (child.firstChild) {
            child.parentNode.insertBefore(child.firstChild, child);
          }
          child.parentNode.removeChild(child);
          return;
        }

        // Strip all attributes except strict allowlist per tag
        var attrs = Array.prototype.slice.call(child.attributes);
        attrs.forEach(function (attr) {
          var name = attr.name.toLowerCase();
          var val = attr.value;
          if (name.startsWith('on') || name === 'style' || name === 'srcdoc') {
            child.removeAttribute(attr.name);
            return;
          }
          if (tag === 'A' && name === 'href') {
            if (!isSafeUrl(val, true)) {
              child.removeAttribute('href');
            } else {
              if (/^https?:/i.test(val.trim())) {
                child.setAttribute('target', '_blank');
                child.setAttribute('rel', 'noopener noreferrer');
              }
            }
            return;
          }
          if (tag === 'A' && (name === 'target' || name === 'rel')) return;
          if (tag === 'IMG' && name === 'src') {
            if (!isSafeUrl(val, true)) child.removeAttribute('src');
            return;
          }
          if (tag === 'IMG' && (name === 'alt' || name === 'loading')) return;
          if ((tag === 'CODE' || tag === 'PRE') && name === 'class') {
            if (/^language-[a-z0-9-]+$/i.test(val)) return;
          }
          child.removeAttribute(attr.name);
        });

        sanitizeNode(child);
      } else if (child.nodeType === 8) {
        // Remove HTML comments
        child.parentNode && child.parentNode.removeChild(child);
      }
    });
  }

  function sanitizeHtml(rawHtml) {
    if (!rawHtml) return '';
    if (typeof DOMParser === 'undefined') {
      return String(rawHtml).replace(/<script[\s\S]*?<\/script>/gi, '');
    }
    var doc = new DOMParser().parseFromString('<div>' + String(rawHtml) + '</div>', 'text/html');
    var root = doc.body.firstChild;
    if (!root) return '';
    sanitizeNode(root);
    return root.innerHTML;
  }

  /* ---------- Store Normalization & Query Helpers ---------- */
  function normalizeData(payload) {
    if (!payload || !Array.isArray(payload.articles)) return false;

    var cats = Array.isArray(payload.categories) && payload.categories.length
      ? payload.categories.slice()
      : DEFAULT_CATEGORIES.slice();

    // Ensure every article's category resolves cleanly to a category record
    var catMap = {};
    cats.forEach(function (c) { catMap[c.id] = c; });

    var articles = payload.articles.map(function (art) {
      var copy = Object.assign({}, art);
      var cat = catMap[copy.category];
      if (cat && !copy.categoryLabel) {
        copy.categoryLabel = cat.singularLabel || cat.label;
      } else if (cat) {
        copy.categoryLabel = cat.singularLabel || cat.label;
      }
      copy.devlogs = Array.isArray(copy.devlogs) ? copy.devlogs.slice() : [];
      return copy;
    });

    state.categories = cats;
    state.articles = articles;
    state.updatedAt = payload.updatedAt || null;
    state.loaded = true;
    return true;
  }

  function notifyListeners() {
    listeners.slice().forEach(function (fn) {
      try { fn(window.ArticleStore); } catch (err) { console.error('[ArticleStore] listener error:', err); }
    });
  }

  function entryCountLabel(article) {
    var n = (article && article.devlogs ? article.devlogs : []).length;
    return n + (n === 1 ? ' entry' : ' entries');
  }

  function getCategories() {
    return state.categories.slice();
  }

  function getCategoryById(id) {
    return state.categories.find(function (c) { return c.id === id; }) || null;
  }

  function getAll() {
    return state.articles.slice().sort(function (a, b) {
      return (b.date || '').localeCompare(a.date || '');
    });
  }

  function getFeatured() {
    var all = getAll();
    var explicit = all.find(function (a) { return a.featured; });
    return explicit || all[0] || null;
  }

  function getGrid() {
    var featured = getFeatured();
    return getAll().filter(function (a) { return !featured || a.slug !== featured.slug; });
  }

  function getBySlug(slug) {
    if (!slug) return null;
    return state.articles.find(function (a) { return a.slug === slug; }) || null;
  }

  function getSortedDevlogs(article) {
    return ((article && article.devlogs) || []).slice().sort(function (a, b) {
      return (a.date || '').localeCompare(b.date || '');
    });
  }

  function resolveDevlogHtml(devlog) {
    if (devlog && devlog.html != null) {
      return Promise.resolve(sanitizeHtml(devlog.html));
    }
    if (devlog && devlog.file) {
      return fetch(devlog.file).then(function (res) {
        if (!res.ok) throw new Error('Failed to load ' + devlog.file);
        return res.text();
      }).then(sanitizeHtml);
    }
    return Promise.resolve('<p><em>This devlog has no content yet.</em></p>');
  }

  function getStats() {
    var totalDevlogs = state.articles.reduce(function (sum, a) {
      return sum + ((a.devlogs && a.devlogs.length) || 0);
    }, 0);
    return {
      articles: state.articles.length,
      devlogs: totalDevlogs,
      categories: state.categories.length,
      updatedAt: state.updatedAt
    };
  }

  function onReady(fn) {
    if (typeof fn !== 'function') return;
    listeners.push(fn);
    if (state.loaded) {
      try { fn(window.ArticleStore); } catch (err) { console.error('[ArticleStore] listener error:', err); }
    }
  }

  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function refresh() {
    var staticPromise = fetchJson('data/journal-data.json')
      .then(function (data) {
        if (normalizeData(data)) notifyListeners();
        return data;
      })
      .catch(function (err) {
        console.error('[ArticleStore] static journal load failed:', err);
        return null;
      });

    // Also probe live /api/journal when served over HTTP(S) so newly published
    // admin commits appear immediately without waiting for static rebuilds.
    if (window.location && /^https?:$/i.test(window.location.protocol)) {
      fetchJson('/api/journal')
        .then(function (res) {
          var liveData = res && res.data ? res.data : res;
          if (!liveData || !Array.isArray(liveData.articles)) return;
          var changed = !state.loaded || liveData.updatedAt !== state.updatedAt || liveData.articles.length !== state.articles.length;
          if (changed && normalizeData(liveData)) {
            notifyListeners();
          }
        })
        .catch(function () {
          // Expected on pure static dev servers without /api routes
        });
    }

    return staticPromise;
  }

  window.ArticleStore = {
    getCategories: getCategories,
    getCategoryById: getCategoryById,
    getAll: getAll,
    getFeatured: getFeatured,
    getGrid: getGrid,
    getBySlug: getBySlug,
    getSortedDevlogs: getSortedDevlogs,
    resolveDevlogHtml: resolveDevlogHtml,
    entryCountLabel: entryCountLabel,
    sanitizeHtml: sanitizeHtml,
    getStats: getStats,
    onReady: onReady,
    refresh: refresh,
    isLoaded: function () { return state.loaded; }
  };

  refresh();
})();
