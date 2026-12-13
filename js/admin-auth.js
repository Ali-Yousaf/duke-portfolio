/* ==========================================================================
   js/admin-auth.js — Dual-Mode Secure Authentication & Persistence Client
   Supports:
     1) Server Password Mode: HttpOnly HMAC-SHA256 cookies + /api/* endpoints
     2) Verified GitHub Fine-Grained PAT Mode: enforces repo owner + push access
        via GitHub API, sessionStorage-only lifecycle (auto-wiped on close/logout).
   ========================================================================== */

(function () {
  var SESSION_PAT_KEY = 'duke_admin_gh_pat_v1';
  var JOURNAL_FILE_PATH = 'data/journal-data.json';
  var COVER_DIR_PATH = 'assets/devlog-cover-imgs';

  var authState = {
    authenticated: false,
    mode: 'none', // 'server-cookie' | 'github-pat' | 'none'
    owner: 'Ali-Yousaf',
    repo: 'duke-portfolio',
    branch: 'main',
    userLogin: null,
    expiresAt: null,
    serverAuthReady: false,
    serverPublishReady: false,
    serverAvailable: false
  };

  function getStoredPat() {
    try {
      return window.sessionStorage.getItem(SESSION_PAT_KEY) || '';
    } catch (_) {
      return '';
    }
  }

  function setStoredPat(token) {
    try {
      if (token) window.sessionStorage.setItem(SESSION_PAT_KEY, token);
      else window.sessionStorage.removeItem(SESSION_PAT_KEY);
    } catch (_) {}
  }

  function utf8ToBase64(str) {
    var bytes = new TextEncoder().encode(str);
    var binary = '';
    for (var i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function base64ToUtf8(b64) {
    var binary = atob(String(b64 || '').replace(/\s+/g, ''));
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  function githubHeaders(token) {
    return {
      Accept: 'application/vnd.github+json',
      Authorization: 'Bearer ' + token,
      'X-GitHub-Api-Version': '2022-11-28'
    };
  }

  async function verifyGithubToken(rawToken) {
    var token = String(rawToken || '').trim();
    if (!token || token.length < 20) {
      throw new Error('Please paste a valid GitHub Personal Access Token.');
    }

    var userRes = await fetch('https://api.github.com/user', {
      headers: githubHeaders(token),
      cache: 'no-store'
    });
    if (!userRes.ok) {
      throw new Error('GitHub rejected this token (HTTP ' + userRes.status + '). Check that it has not expired.');
    }
    var user = await userRes.json();
    if (!user || !user.login || user.login.toLowerCase() !== authState.owner.toLowerCase()) {
      throw new Error('Access denied: token must belong to repository owner "' + authState.owner + '".');
    }

    var repoUrl = 'https://api.github.com/repos/' + encodeURIComponent(authState.owner) + '/' + encodeURIComponent(authState.repo);
    var repoRes = await fetch(repoUrl, {
      headers: githubHeaders(token),
      cache: 'no-store'
    });
    if (!repoRes.ok) {
      throw new Error('Token cannot access ' + authState.owner + '/' + authState.repo + ' (HTTP ' + repoRes.status + ').');
    }
    var repoInfo = await repoRes.json();
    if (!repoInfo.permissions || !repoInfo.permissions.push) {
      throw new Error('Token lacks Contents Read & Write push permission on ' + authState.owner + '/' + authState.repo + '.');
    }

    return { login: user.login, token: token };
  }

  async function checkSession() {
    // 1. Query server session status first
    try {
      var res = await fetch('/api/auth/session', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store'
      });
      if (res.ok) {
        var json = await res.json();
        authState.serverAvailable = true;
        authState.serverAuthReady = Boolean(json.serverAuthReady);
        authState.serverPublishReady = Boolean(json.serverPublishReady);
        if (json.repo && json.repo.indexOf('/') !== -1) {
          var parts = json.repo.split('/');
          authState.owner = parts[0];
          authState.repo = parts[1];
        }
        if (json.branch) authState.branch = json.branch;

        if (json.authenticated) {
          authState.authenticated = true;
          authState.mode = 'server-cookie';
          authState.userLogin = authState.owner;
          authState.expiresAt = json.expiresAt || null;
          return Object.assign({}, authState);
        }
      }
    } catch (_) {
      authState.serverAvailable = false;
    }

    // 2. Check sessionStorage PAT if user signed in via GitHub Token in this tab
    var pat = getStoredPat();
    if (pat) {
      try {
        var verified = await verifyGithubToken(pat);
        authState.authenticated = true;
        authState.mode = 'github-pat';
        authState.userLogin = verified.login;
        authState.expiresAt = null;
        return Object.assign({}, authState);
      } catch (_) {
        setStoredPat('');
      }
    }

    authState.authenticated = false;
    authState.mode = 'none';
    authState.userLogin = null;
    authState.expiresAt = null;
    return Object.assign({}, authState);
  }

  async function loginWithPassword(password) {
    var res = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'DukeAdmin'
      },
      body: JSON.stringify({ password: String(password || '') })
    });
    var json = await res.json().catch(function () { return {}; });
    if (!res.ok) {
      throw new Error(json.error || 'Authentication failed (HTTP ' + res.status + ')');
    }

    setStoredPat('');
    authState.authenticated = true;
    authState.mode = 'server-cookie';
    authState.userLogin = authState.owner;
    authState.expiresAt = json.expiresAt || null;
    authState.serverPublishReady = Boolean(json.serverPublishReady);
    return Object.assign({}, authState);
  }

  async function loginWithGithubToken(token) {
    var verified = await verifyGithubToken(token);
    setStoredPat(verified.token);
    authState.authenticated = true;
    authState.mode = 'github-pat';
    authState.userLogin = verified.login;
    authState.expiresAt = null;
    return Object.assign({}, authState);
  }

  async function logout() {
    setStoredPat('');
    if (authState.mode === 'server-cookie' || authState.serverAvailable) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'X-Requested-With': 'DukeAdmin' }
        });
      } catch (_) {}
    }
    authState.authenticated = false;
    authState.mode = 'none';
    authState.userLogin = null;
    authState.expiresAt = null;
  }

  async function loadJournal() {
    if (authState.mode === 'github-pat') {
      var pat = getStoredPat();
      var url = 'https://api.github.com/repos/' + encodeURIComponent(authState.owner) + '/' +
        encodeURIComponent(authState.repo) + '/contents/' + JOURNAL_FILE_PATH +
        '?ref=' + encodeURIComponent(authState.branch);
      var res = await fetch(url, { headers: githubHeaders(pat), cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Failed to load journal from GitHub (HTTP ' + res.status + ')');
      }
      var file = await res.json();
      var parsed = JSON.parse(base64ToUtf8(file.content));
      return { data: parsed, sha: file.sha || null, source: 'github' };
    }

    // Server cookie mode or fallback
    try {
      var apiRes = await fetch('/api/journal', { credentials: 'same-origin', cache: 'no-store' });
      if (apiRes.ok) {
        var json = await apiRes.json();
        return { data: json.data, sha: json.sha || null, source: json.source || 'api' };
      }
    } catch (_) {}

    var staticRes = await fetch('data/journal-data.json', { cache: 'no-store' });
    if (!staticRes.ok) throw new Error('Could not load data/journal-data.json');
    return { data: await staticRes.json(), sha: null, source: 'local' };
  }

  async function publishJournal(data, sha, commitMessage) {
    if (!authState.authenticated) {
      throw new Error('You must sign in before publishing.');
    }

    var safeMsg = String(commitMessage || 'devlog: update journal via Admin Studio')
      .replace(/[\r\n]+/g, ' ')
      .trim()
      .slice(0, 120);

    if (authState.mode === 'server-cookie') {
      var res = await fetch('/api/journal', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'DukeAdmin'
        },
        body: JSON.stringify({ data: data, sha: sha, commitMessage: safeMsg })
      });
      var json = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        var err = new Error(json.error || 'Publish failed (HTTP ' + res.status + ')');
        err.status = res.status;
        throw err;
      }
      return json;
    }

    if (authState.mode === 'github-pat') {
      var pat = getStoredPat();
      if (!pat) throw new Error('GitHub session token missing. Please sign in again.');

      var targetSha = sha;
      if (!targetSha) {
        var current = await loadJournal();
        targetSha = current.sha;
      }

      var payload = Object.assign({}, data, {
        version: 1,
        updatedAt: new Date().toISOString()
      });
      var contentB64 = utf8ToBase64(JSON.stringify(payload, null, 2) + '\n');

      var ghUrl = 'https://api.github.com/repos/' + encodeURIComponent(authState.owner) + '/' +
        encodeURIComponent(authState.repo) + '/contents/' + JOURNAL_FILE_PATH;

      var ghRes = await fetch(ghUrl, {
        method: 'PUT',
        headers: Object.assign({}, githubHeaders(pat), { 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          message: safeMsg,
          content: contentB64,
          branch: authState.branch,
          sha: targetSha || undefined
        })
      });

      var ghJson = await ghRes.json().catch(function () { return {}; });
      if (!ghRes.ok) {
        var ghErr = new Error(
          ghRes.status === 409
            ? 'Remote journal changed on GitHub since you loaded it. Click "Sync Remote" first.'
            : (ghJson.message || 'GitHub publish failed (HTTP ' + ghRes.status + ')')
        );
        ghErr.status = ghRes.status;
        throw ghErr;
      }

      return {
        ok: true,
        data: payload,
        sha: ghJson.content && ghJson.content.sha ? ghJson.content.sha : null,
        commitSha: ghJson.commit && ghJson.commit.sha ? ghJson.commit.sha : null,
        commitUrl: ghJson.commit && ghJson.commit.html_url ? ghJson.commit.html_url : null
      };
    }

    throw new Error('No active publishing session.');
  }

  function readFileAsBase64(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || '')); };
      reader.onerror = function () { reject(new Error('Could not read selected image file')); };
      reader.readAsDataURL(file);
    });
  }

  async function uploadCoverImage(file) {
    if (!authState.authenticated) throw new Error('Sign in required to upload cover images.');
    if (!file) throw new Error('No file selected.');
    if (file.size > 2 * 1024 * 1024) throw new Error('Cover image must be under 2 MB.');
    if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) {
      throw new Error('Only PNG, JPEG, or WebP cover images are supported.');
    }

    var dataUrl = await readFileAsBase64(file);

    if (authState.mode === 'server-cookie') {
      var res = await fetch('/api/upload-image', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'DukeAdmin'
        },
        body: JSON.stringify({ filename: file.name, base64: dataUrl })
      });
      var json = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(json.error || 'Image upload failed');
      return json;
    }

    if (authState.mode === 'github-pat') {
      var pat = getStoredPat();
      var ext = file.type === 'image/png' ? 'png' : (file.type === 'image/webp' ? 'webp' : 'jpg');
      var base = file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 44) || 'cover';
      var safeName = base + '-' + Date.now().toString(36) + '.' + ext;
      var repoPath = COVER_DIR_PATH + '/' + safeName;
      var rawB64 = dataUrl.replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '');

      var ghUrl = 'https://api.github.com/repos/' + encodeURIComponent(authState.owner) + '/' +
        encodeURIComponent(authState.repo) + '/contents/' + repoPath;
      var ghRes = await fetch(ghUrl, {
        method: 'PUT',
        headers: Object.assign({}, githubHeaders(pat), { 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          message: 'devlog: upload cover image ' + safeName,
          content: rawB64,
          branch: authState.branch
        })
      });
      var ghJson = await ghRes.json().catch(function () { return {}; });
      if (!ghRes.ok) throw new Error(ghJson.message || 'GitHub cover upload failed');
      return {
        ok: true,
        path: repoPath,
        commitUrl: ghJson.commit && ghJson.commit.html_url ? ghJson.commit.html_url : null
      };
    }

    throw new Error('No active upload session.');
  }

  window.AdminAuth = {
    getState: function () { return Object.assign({}, authState); },
    checkSession: checkSession,
    loginWithPassword: loginWithPassword,
    loginWithGithubToken: loginWithGithubToken,
    logout: logout,
    loadJournal: loadJournal,
    publishJournal: publishJournal,
    uploadCoverImage: uploadCoverImage
  };
})();
