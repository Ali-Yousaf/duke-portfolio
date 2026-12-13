/* ==========================================================================
   js/admin-app.js — Dukeelabs Devlog Admin Studio Orchestrator
   Wires dual-mode authentication, 4 workspace views, live GitHub/Vercel
   publishing, inline one-click categorization, keyboard shortcuts, and
   JSON backup import/export. Zero inline handlers (strict CSP safe).
   ========================================================================== */

(function () {
  var journalData = { version: 1, updatedAt: null, categories: [], articles: [] };
  var remoteSha = null;
  var isDirty = false;
  var activeView = 'articles';
  var activeFilterCat = 'all';
  var searchQuery = '';
  var toastTimeout = null;

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (s) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s];
    });
  }

  function showToast(msg, isError) {
    var el = document.getElementById('adm-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('adm-toast--error', Boolean(isError));
    el.classList.add('is-visible');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () {
      el.classList.remove('is-visible');
    }, isError ? 4600 : 3000);
  }

  function setAuthError(msg) {
    var box = document.getElementById('auth-error-box');
    if (!box) return;
    if (!msg) {
      box.hidden = true;
      box.textContent = '';
    } else {
      box.hidden = false;
      box.textContent = msg;
    }
  }

  function setDirty(flag) {
    isDirty = Boolean(flag);
    var badge = document.getElementById('dirty-badge');
    var pubBtn = document.getElementById('btn-publish');
    if (badge) badge.hidden = !isDirty;
    if (pubBtn) pubBtn.textContent = isDirty ? 'Publish Live *' : 'Publish Live';
  }

  function switchAuthTab(mode) {
    var passTab = document.getElementById('tab-mode-password');
    var ghTab = document.getElementById('tab-mode-github');
    var passForm = document.getElementById('form-password-login');
    var ghForm = document.getElementById('form-github-login');

    var isPass = mode === 'password';
    passTab.classList.toggle('is-active', isPass);
    passTab.setAttribute('aria-selected', String(isPass));
    ghTab.classList.toggle('is-active', !isPass);
    ghTab.setAttribute('aria-selected', String(!isPass));
    passForm.hidden = !isPass;
    ghForm.hidden = isPass;
    setAuthError('');
  }

  function switchView(viewName) {
    activeView = viewName;
    document.querySelectorAll('[data-studio-view]').forEach(function (sec) {
      sec.hidden = sec.dataset.studioView !== viewName;
    });
    document.querySelectorAll('[data-nav-view]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.navView === viewName);
    });

    if (viewName === 'editor' && window.AdminEditor.getActiveArticleIndex() === -1 && journalData.articles.length) {
      window.AdminEditor.openArticle(0, false);
    }
    if (viewName === 'categories') {
      window.AdminCategories.render();
    }
    if (viewName === 'articles') {
      renderArticlesOverview();
    }
  }

  function updateStatsAndCounts() {
    var articles = journalData.articles || [];
    var cats = journalData.categories || [];
    var totalDevlogs = articles.reduce(function (sum, a) {
      return sum + ((a.devlogs && a.devlogs.length) || 0);
    }, 0);
    var featuredCount = articles.filter(function (a) { return a.featured; }).length;

    document.getElementById('stat-articles').textContent = String(articles.length);
    document.getElementById('stat-devlogs').textContent = String(totalDevlogs);
    document.getElementById('stat-categories').textContent = String(cats.length);
    document.getElementById('stat-featured').textContent = String(featuredCount || (articles.length ? 1 : 0));

    document.getElementById('nav-count-articles').textContent = String(articles.length);
    document.getElementById('nav-count-devlogs').textContent = String(totalDevlogs);
    document.getElementById('nav-count-categories').textContent = String(cats.length);
  }

  function getCategoryAccent(catId) {
    var found = (journalData.categories || []).find(function (c) { return c.id === catId; });
    return (found && found.accent) || '#2447E5';
  }

  function renderArticlesOverview() {
    updateStatsAndCounts();

    var chipsWrap = document.getElementById('admin-cat-filter-chips');
    if (activeFilterCat !== 'all' && !journalData.categories.some(function (c) { return c.id === activeFilterCat; })) {
      activeFilterCat = 'all';
    }
    window.AdminCategories.renderFilterChips(chipsWrap, activeFilterCat);

    var listEl = document.getElementById('admin-article-list');
    if (!listEl) return;

    var q = searchQuery.trim().toLowerCase();
    var indexed = (journalData.articles || []).map(function (art, idx) {
      return { art: art, idx: idx };
    });

    var filtered = indexed.filter(function (item) {
      var art = item.art;
      if (activeFilterCat !== 'all' && art.category !== activeFilterCat) return false;
      if (!q) return true;
      var hay = [
        art.title,
        art.slug,
        art.excerpt,
        art.categoryLabel,
        (art.tags || []).join(' '),
        (art.devlogs || []).map(function (d) { return d.title; }).join(' ')
      ].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (!filtered.length) {
      listEl.innerHTML = '<div class="adm-card"><p class="adm-hint">No devlog series match that filter. Try clearing the search or click <strong>+ New Series / Article</strong>.</p></div>';
      return;
    }

    listEl.innerHTML = filtered.map(function (item) {
      var art = item.art;
      var idx = item.idx;
      var accent = getCategoryAccent(art.category);
      var thumbHtml = art.coverImage
        ? '<img src="' + escapeHtml(art.coverImage) + '" alt="">'
        : '<div style="width:100%;height:100%;display:grid;place-items:center;background:' + escapeHtml(accent) + ';padding:4px;">' + escapeHtml((art.categoryLabel || 'LOG').slice(0, 10)) + '</div>';
      var count = (art.devlogs || []).length;
      var catOptions = window.AdminCategories.buildCategoryOptionsHtml(art.category);

      return (
        '<article class="article-row" data-article-idx="' + idx + '">' +
        '  <div class="article-row-thumb">' + thumbHtml + '</div>' +
        '  <div class="article-row-info">' +
        '    <h3>' + escapeHtml(art.title) + (art.featured ? ' <span class="featured-star">★ Featured</span>' : '') + '</h3>' +
        '    <p>' + escapeHtml(art.excerpt || 'No excerpt yet.') + '</p>' +
        '    <div class="article-row-meta">' +
        '      <span>' + count + (count === 1 ? ' devlog' : ' devlogs') + '</span>' +
        '      <span>·</span>' +
        '      <span>' + escapeHtml(art.displayDate || art.date || '') + '</span>' +
        '      <span>·</span>' +
        '      <span>slug: ' + escapeHtml(art.slug) + '</span>' +
        '    </div>' +
        '  </div>' +
        '  <div class="article-row-controls">' +
        '    <select class="inline-cat-select" data-inline-cat-slug="' + escapeHtml(art.slug) + '" aria-label="Change category for ' + escapeHtml(art.title) + '">' + catOptions + '</select>' +
        '    <button type="button" class="adm-btn adm-btn--gold adm-btn--sm" data-row-act="add-devlog" data-idx="' + idx + '">+ Devlog</button>' +
        '    <button type="button" class="adm-btn adm-btn--sm" data-row-act="edit" data-idx="' + idx + '">Edit</button>' +
        '    <a class="adm-btn adm-btn--sm" href="article.html?slug=' + encodeURIComponent(art.slug) + '" target="_blank" rel="noopener" title="Open live page">↗</a>' +
        '  </div>' +
        '</article>'
      );
    }).join('');
  }

  async function syncFromRemote(silent) {
    try {
      var loaded = await window.AdminAuth.loadJournal();
      journalData = loaded.data;
      remoteSha = loaded.sha;
      setDirty(false);
      renderArticlesOverview();
      window.AdminCategories.render();
      if (activeView === 'editor' && journalData.articles.length) {
        var idx = Math.max(0, Math.min(window.AdminEditor.getActiveArticleIndex(), journalData.articles.length - 1));
        window.AdminEditor.openArticle(idx, false);
      }
      document.getElementById('sidebar-sync-label').textContent = 'Synced (' + (loaded.source || 'live') + ')';
      if (!silent) showToast('Synced latest journal data (' + journalData.articles.length + ' series).');
    } catch (err) {
      showToast(err.message || 'Could not load journal data', true);
    }
  }

  async function publishChanges() {
    var pubBtn = document.getElementById('btn-publish');
    if (pubBtn) pubBtn.disabled = true;

    try {
      var customMsg = (document.getElementById('sec-commit-msg').value || '').trim();
      var totalLogs = (journalData.articles || []).reduce(function (s, a) { return s + ((a.devlogs || []).length); }, 0);
      var msg = customMsg || ('devlog: update journal (' + journalData.articles.length + ' series, ' + totalLogs + ' devlogs)');

      showToast('Publishing to GitHub main…');
      var res = await window.AdminAuth.publishJournal(journalData, remoteSha, msg);
      if (res.data) journalData = res.data;
      if (res.sha) remoteSha = res.sha;
      document.getElementById('sec-commit-msg').value = '';
      setDirty(false);
      renderArticlesOverview();
      document.getElementById('sidebar-sync-label').textContent = 'Published · Vercel deploying';
      showToast('Published to main! Live site updates in ~15 seconds.');
    } catch (err) {
      showToast(err.message || 'Publish failed', true);
    } finally {
      if (pubBtn) pubBtn.disabled = false;
    }
  }

  function enterStudio(authState) {
    document.getElementById('auth-gate').hidden = true;
    document.getElementById('studio-app').hidden = false;

    var badge = document.getElementById('auth-mode-badge');
    if (badge) {
      badge.textContent = authState.mode === 'server-cookie'
        ? 'HTTPONLY SESSION'
        : 'GITHUB PAT · ' + (authState.userLogin || 'OWNER');
    }
    document.getElementById('sidebar-repo-label').textContent =
      authState.owner + '/' + authState.repo + ' (' + authState.branch + ')';

    syncFromRemote(true);
    switchView('articles');
  }

  function showLoginGate(authState) {
    document.getElementById('studio-app').hidden = true;
    document.getElementById('auth-gate').hidden = false;

    var notice = document.getElementById('auth-server-notice');
    var lockBadge = document.getElementById('auth-lock-badge');

    if (authState.serverAuthReady) {
      lockBadge.textContent = 'SERVER AUTH';
      notice.className = 'auth-status-box';
      notice.innerHTML = '<strong>Server Password Login Ready:</strong> Sign in with your studio password (HttpOnly HMAC cookie) or switch to GitHub Token.';
      switchAuthTab('password');
    } else {
      lockBadge.textContent = 'PAT READY';
      notice.className = 'auth-status-box auth-status-box--warn';
      notice.innerHTML = '<strong>Instant GitHub Token Sign-In:</strong> Paste a Fine-Grained GitHub PAT scoped to <code>Ali-Yousaf/duke-portfolio</code> (Contents: Read &amp; Write). To enable 1-password login instead, add <code>ADMIN_PASSWORD_HASH</code>, <code>ADMIN_SESSION_SECRET</code> &amp; <code>GITHUB_TOKEN</code> in Vercel Settings.';
      switchAuthTab('github');
    }
  }

  function wireWorkspaceEvents() {
    // Auth mode switch tabs
    document.querySelectorAll('[data-auth-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        switchAuthTab(tab.dataset.authTab);
      });
    });

    // Server password login
    document.getElementById('form-password-login').addEventListener('submit', async function (e) {
      e.preventDefault();
      setAuthError('');
      var btn = document.getElementById('btn-login-password');
      var pwdInput = document.getElementById('input-admin-password');
      btn.disabled = true;
      btn.textContent = 'Verifying…';
      try {
        var state = await window.AdminAuth.loginWithPassword(pwdInput.value);
        pwdInput.value = '';
        enterStudio(state);
      } catch (err) {
        setAuthError(err.message || 'Login failed');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Sign In to Studio';
      }
    });

    // GitHub Fine-Grained Token login
    document.getElementById('form-github-login').addEventListener('submit', async function (e) {
      e.preventDefault();
      setAuthError('');
      var btn = document.getElementById('btn-login-github');
      var patInput = document.getElementById('input-github-token');
      btn.disabled = true;
      btn.textContent = 'Verifying with GitHub…';
      try {
        var state = await window.AdminAuth.loginWithGithubToken(patInput.value);
        patInput.value = '';
        enterStudio(state);
      } catch (err) {
        setAuthError(err.message || 'GitHub token verification failed');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Verify Token & Enter Studio';
      }
    });

    // Logout
    document.getElementById('btn-logout').addEventListener('click', async function () {
      if (isDirty && !window.confirm('You have unpublished changes. Sign out anyway?')) return;
      await window.AdminAuth.logout();
      setDirty(false);
      var state = await window.AdminAuth.checkSession();
      showLoginGate(state);
      showToast('Signed out cleanly.');
    });

    // Sidebar navigation
    document.querySelectorAll('[data-nav-view]').forEach(function (btn) {
      btn.addEventListener('click', function () { switchView(btn.dataset.navView); });
    });

    // Quick create buttons
    document.getElementById('btn-new-article').addEventListener('click', function () {
      switchView('editor');
      window.AdminEditor.createNewArticleSeries();
    });
    document.getElementById('btn-quick-new-article').addEventListener('click', function () {
      switchView('editor');
      window.AdminEditor.createNewArticleSeries();
    });
    document.getElementById('btn-quick-new-category').addEventListener('click', function () {
      switchView('categories');
      window.AdminCategories.resetForm();
      var inp = document.getElementById('cat-label');
      inp && inp.focus();
    });

    // Topbar actions
    document.getElementById('btn-publish').addEventListener('click', publishChanges);
    document.getElementById('btn-reload-remote').addEventListener('click', function () {
      if (isDirty && !window.confirm('Discard your unpublished local edits and reload from GitHub?')) return;
      syncFromRemote(false);
    });

    // Articles filter chips & search
    document.getElementById('admin-cat-filter-chips').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-filter-cat]');
      if (!chip) return;
      activeFilterCat = chip.dataset.filterCat || 'all';
      renderArticlesOverview();
    });

    document.getElementById('admin-article-search').addEventListener('input', function (e) {
      searchQuery = e.target.value || '';
      renderArticlesOverview();
    });

    // Articles list actions & inline one-click category change
    document.getElementById('admin-article-list').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-row-act]');
      if (!btn) return;
      var idx = parseInt(btn.dataset.idx, 10);
      if (btn.dataset.rowAct === 'edit') {
        switchView('editor');
        window.AdminEditor.openArticle(idx, false);
      } else if (btn.dataset.rowAct === 'add-devlog') {
        switchView('editor');
        window.AdminEditor.openArticle(idx, true);
      }
    });

    document.getElementById('admin-article-list').addEventListener('change', function (e) {
      var sel = e.target.closest('[data-inline-cat-slug]');
      if (!sel) return;
      window.AdminCategories.reassignArticleCategory(sel.dataset.inlineCatSlug, sel.value);
      renderArticlesOverview();
    });

    // Export / Import JSON backup
    document.getElementById('btn-export-json').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(journalData, null, 2) + '\n'], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'journal-data-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Downloaded journal-data.json backup.');
    });

    document.getElementById('input-import-json').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ''));
          if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.articles)) {
            throw new Error('JSON must contain "categories" and "articles" arrays.');
          }
          journalData = parsed;
          setDirty(true);
          renderArticlesOverview();
          window.AdminCategories.render();
          showToast('Imported backup (' + parsed.articles.length + ' series). Click Publish Live to save.');
        } catch (err) {
          showToast('Invalid JSON backup: ' + err.message, true);
        }
      };
      reader.readAsText(file);
    });

    // Keyboard shortcut: Ctrl/Cmd + S triggers publish prompt
    window.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        if (!document.getElementById('studio-app').hidden) {
          e.preventDefault();
          publishChanges();
        }
      }
    });

    // Warn before leaving with unsaved changes
    window.addEventListener('beforeunload', function (e) {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  async function boot() {
    var sharedContext = {
      getData: function () { return journalData; },
      markDirty: function () { setDirty(true); },
      notify: showToast,
      onCategoriesChanged: function () {
        renderArticlesOverview();
        window.AdminEditor.refreshCategories();
      },
      onDataMutated: function () {
        updateStatsAndCounts();
      },
      navigateToArticles: function () {
        switchView('articles');
      }
    };

    window.AdminCategories.init(sharedContext);
    window.AdminEditor.init(sharedContext);
    wireWorkspaceEvents();

    var state = await window.AdminAuth.checkSession();
    if (state.authenticated) {
      enterStudio(state);
    } else {
      showLoginGate(state);
    }
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
