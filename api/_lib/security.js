/* ==========================================================================
   api/_lib/security.js — Hardened Server Security Core
   Zero external dependencies (pure Node.js built-in crypto).
   Provides constant-time scrypt/SHA-256 auth, HMAC-SHA256 HttpOnly sessions,
   strict Origin/CSRF validation, allowlist HTML sanitization, schema checks,
   and binary magic-byte image validation.
   ========================================================================== */

import crypto from 'node:crypto';

export const SESSION_COOKIE_NAME = 'duke_admin_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

/* ---------- Environment Configuration Inspection ---------- */
export function getServerConfig() {
  const hasPassword = Boolean(
    (process.env.ADMIN_PASSWORD_HASH && process.env.ADMIN_PASSWORD_HASH.trim()) ||
    (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim())
  );
  const hasSessionSecret = Boolean(
    process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16
  );
  const hasGithubToken = Boolean(
    process.env.GITHUB_TOKEN && process.env.GITHUB_TOKEN.trim()
  );

  return {
    owner: (process.env.GITHUB_OWNER || 'Ali-Yousaf').trim(),
    repo: (process.env.GITHUB_REPO || 'duke-portfolio').trim(),
    branch: (process.env.GITHUB_BRANCH || 'main').trim(),
    hasPassword,
    hasSessionSecret,
    hasGithubToken,
    serverAuthReady: hasPassword && hasSessionSecret,
    serverPublishReady: hasPassword && hasSessionSecret && hasGithubToken
  };
}

/* ---------- Constant-Time Password Hashing & Verification ---------- */
export function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plainPassword), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

function timingSafeHexEqual(aHex, bHex) {
  const a = Buffer.from(aHex, 'hex');
  const b = Buffer.from(bHex, 'hex');
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyPasswordAgainstHash(plainPassword, storedHash) {
  if (typeof plainPassword !== 'string' || typeof storedHash !== 'string') return false;
  const parts = storedHash.trim().split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !/^[a-f0-9]+$/i.test(expectedHex)) return false;
  try {
    const derived = crypto.scryptSync(plainPassword, salt, expectedHex.length / 2, {
      N: 16384,
      r: 8,
      p: 1
    });
    return timingSafeHexEqual(derived.toString('hex'), expectedHex);
  } catch (err) {
    console.error('[security] scrypt verification error:', err);
    return false;
  }
}

export function verifyAdminPassword(plainPassword) {
  if (typeof plainPassword !== 'string' || plainPassword.length === 0 || plainPassword.length > 256) {
    return false;
  }

  const storedHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  if (storedHash) {
    return verifyPasswordAgainstHash(plainPassword, storedHash);
  }

  const plainEnv = (process.env.ADMIN_PASSWORD || '').trim();
  if (plainEnv) {
    const a = crypto.createHash('sha256').update(plainPassword).digest();
    const b = crypto.createHash('sha256').update(plainEnv).digest();
    return crypto.timingSafeEqual(a, b);
  }

  return false;
}

/* ---------- Stateless HMAC-SHA256 Signed Sessions ---------- */
function base64UrlEncode(buf) {
  return Buffer.from(buf).toString('base64url');
}

function signPayload(payloadB64, secret) {
  return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

export function createSessionToken(secret = process.env.ADMIN_SESSION_SECRET, ttlSeconds = SESSION_TTL_SECONDS) {
  if (!secret || secret.length < 16) {
    throw new Error('ADMIN_SESSION_SECRET must be at least 16 characters');
  }
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: 'duke-admin',
    iat: now,
    exp: now + ttlSeconds,
    jti: crypto.randomBytes(12).toString('hex')
  };
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const sig = signPayload(payloadB64, secret);
  return { token: `${payloadB64}.${sig}`, payload };
}

export function verifySessionToken(token, secret = process.env.ADMIN_SESSION_SECRET) {
  if (!token || typeof token !== 'string' || !secret || secret.length < 16) return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx !== token.lastIndexOf('.')) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payloadB64 || !sig) return null;

  const expectedSig = signPayload(payloadB64, secret);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (!parsed || parsed.sub !== 'duke-admin' || typeof parsed.exp !== 'number' || now >= parsed.exp) {
      return null;
    }
    return parsed;
  } catch (_) {
    return null;
  }
}

export function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  });
  return out;
}

export function isHttpsRequest(request) {
  const proto = request.headers.get('x-forwarded-proto') || '';
  if (proto.toLowerCase() === 'https') return true;
  try {
    return new URL(request.url).protocol === 'https:';
  } catch (_) {
    return Boolean(process.env.VERCEL);
  }
}

export function buildSessionCookie(token, secure = true) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
    'HttpOnly',
    'SameSite=Strict'
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function buildLogoutCookie(secure = true) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
    'HttpOnly',
    'SameSite=Strict'
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function getSessionFromRequest(request) {
  const cookies = parseCookies(request.headers.get('cookie') || '');
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  return verifySessionToken(token);
}

/* ---------- CSRF & Same-Origin Enforcement ---------- */
export function assertSafeMutationRequest(request) {
  // 1. Custom header requirement prevents HTML form CSRF
  const customHeader = request.headers.get('x-requested-with');
  if (customHeader !== 'DukeAdmin') {
    return { ok: false, reason: 'Missing required X-Requested-With security header' };
  }

  // 2. Reject cross-site fetch metadata when present
  const fetchSite = (request.headers.get('sec-fetch-site') || '').toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return { ok: false, reason: 'Cross-site request blocked' };
  }

  // 3. Match Origin against Host when Origin is provided
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost.toLowerCase() !== host.toLowerCase()) {
        return { ok: false, reason: 'Origin mismatch blocked' };
      }
    } catch (_) {
      return { ok: false, reason: 'Invalid Origin header' };
    }
  }

  return { ok: true };
}

/* ---------- JSON Response Helpers ---------- */
export function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders
    }
  });
}

/* ---------- Strict Server-Side HTML Sanitizer (Allowlist) ---------- */
const ALLOWED_HTML_TAGS = new Set([
  'p', 'br', 'hr',
  'h2', 'h3', 'h4',
  'strong', 'b', 'em', 'i', 'u', 's', 'mark',
  'ul', 'ol', 'li',
  'blockquote', 'pre', 'code',
  'a', 'img', 'figure', 'figcaption',
  'span', 'div'
]);

const DANGEROUS_CONTAINER_RE = /<(script|style|iframe|object|embed|svg|math|form|noscript|template)[^>]*>[\s\S]*?<\/\1>/gi;
const DANGEROUS_SELF_RE = /<(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select|meta|link|base)[^>]*\/?>/gi;

function isSafeLinkOrSrc(raw) {
  if (!raw) return false;
  const val = raw.trim().replace(/[\u0000-\u001F\u007F]/g, '');
  if (!val) return false;
  // Disallow protocol-relative and dangerous URI schemes
  if (/^\/\//.test(val)) return false;
  if (/^(javascript|vbscript|data|file):/i.test(val)) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(val)) {
    return /^(https?|mailto):/i.test(val);
  }
  return true; // relative path like assets/...
}

function escapeAttr(val) {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function sanitizeHtmlServer(input) {
  if (typeof input !== 'string') return '';
  let html = input
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(DANGEROUS_CONTAINER_RE, '')
    .replace(DANGEROUS_SELF_RE, '');

  // Rewrite every remaining tag strictly against ALLOWED_HTML_TAGS & safe attributes
  html = html.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (full, rawTag, rawAttrs) => {
    const tag = rawTag.toLowerCase();
    const isClose = full.startsWith('</');
    if (!ALLOWED_HTML_TAGS.has(tag)) return '';
    if (isClose) return `</${tag}>`;

    const safeAttrs = [];
    const attrRe = /([a-zA-Z0-9:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let m;
    while ((m = attrRe.exec(rawAttrs || '')) !== null) {
      const name = m[1].toLowerCase();
      const val = m[2] ?? m[3] ?? m[4] ?? '';
      if (name.startsWith('on') || name === 'style' || name === 'srcdoc') continue;

      if (tag === 'a' && name === 'href' && isSafeLinkOrSrc(val)) {
        safeAttrs.push(`href="${escapeAttr(val.trim())}"`);
        if (/^https?:/i.test(val.trim())) {
          safeAttrs.push('target="_blank"', 'rel="noopener noreferrer"');
        }
      } else if (tag === 'img' && name === 'src' && isSafeLinkOrSrc(val)) {
        safeAttrs.push(`src="${escapeAttr(val.trim())}"`);
      } else if (tag === 'img' && name === 'alt') {
        safeAttrs.push(`alt="${escapeAttr(val.slice(0, 200))}"`);
      } else if ((tag === 'code' || tag === 'pre') && name === 'class' && /^language-[a-z0-9-]+$/i.test(val.trim())) {
        safeAttrs.push(`class="${escapeAttr(val.trim())}"`);
      }
    }

    const deduped = Array.from(new Set(safeAttrs));
    const attrStr = deduped.length ? ' ' + deduped.join(' ') : '';
    return `<${tag}${attrStr}>`;
  });

  return html.trim();
}

/* ---------- Journal Schema Validation & Sanitization ---------- */
const SAFE_HEX_RE = /^#[0-9a-fA-F]{6}$/;
const SAFE_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SAFE_CAT_ID_RE = /^[a-z0-9][a-z0-9-]{0,40}$/;

function cleanText(val, maxLen = 200) {
  return String(val == null ? '' : val).trim().slice(0, maxLen);
}

export function validateAndSanitizeJournal(payload) {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, error: 'Payload must be a JSON object' };
  }

  const rawCategories = payload.categories;
  const rawArticles = payload.articles;

  if (!Array.isArray(rawCategories) || rawCategories.length === 0) {
    return { ok: false, error: 'At least one category is required' };
  }
  if (rawCategories.length > 30) {
    return { ok: false, error: 'Maximum of 30 categories allowed' };
  }
  if (!Array.isArray(rawArticles)) {
    return { ok: false, error: 'Articles must be an array' };
  }
  if (rawArticles.length > 200) {
    return { ok: false, error: 'Maximum of 200 articles allowed' };
  }

  const seenCats = new Set();
  const categories = [];
  for (const raw of rawCategories) {
    if (!raw || typeof raw !== 'object') return { ok: false, error: 'Invalid category entry' };
    const id = cleanText(raw.id, 42).toLowerCase();
    const label = cleanText(raw.label, 50);
    if (!SAFE_CAT_ID_RE.test(id)) {
      return { ok: false, error: `Invalid category id "${id}" (use lowercase letters, numbers, hyphens)` };
    }
    if (!label) return { ok: false, error: `Category "${id}" requires a label` };
    if (seenCats.has(id)) return { ok: false, error: `Duplicate category id "${id}"` };
    seenCats.add(id);

    const accent = SAFE_HEX_RE.test(String(raw.accent || '')) ? String(raw.accent).toUpperCase() : '#2447E5';
    const singularLabel = cleanText(raw.singularLabel || label, 40) || label;
    const kicker = cleanText(raw.kicker || `${singularLabel.toUpperCase()} // NOTES`, 64);
    const description = cleanText(raw.description || '', 220);

    categories.push({ id, label, singularLabel, accent, kicker, description });
  }

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const seenSlugs = new Set();
  const articles = [];

  for (const raw of rawArticles) {
    if (!raw || typeof raw !== 'object') return { ok: false, error: 'Invalid article entry' };
    const slug = cleanText(raw.slug, 90);
    // Allow legacy spaces in existing slug ("Pakistan Game Jam") while rejecting traversal/XSS chars
    if (!slug || /[<>:"\\/?*#]/.test(slug) || slug.includes('..')) {
      return { ok: false, error: `Invalid article slug "${slug}"` };
    }
    if (seenSlugs.has(slug)) return { ok: false, error: `Duplicate article slug "${slug}"` };
    seenSlugs.add(slug);

    const title = cleanText(raw.title, 140);
    if (!title) return { ok: false, error: `Article "${slug}" requires a title` };

    const category = cleanText(raw.category, 42).toLowerCase();
    if (!catMap.has(category)) {
      return { ok: false, error: `Article "${title}" references unknown category "${category}"` };
    }
    const catObj = catMap.get(category);

    const date = SAFE_DATE_RE.test(String(raw.date || ''))
      ? String(raw.date)
      : new Date().toISOString().slice(0, 10);
    const displayDate = cleanText(raw.displayDate || date, 40);
    const excerpt = cleanText(raw.excerpt || '', 360);
    const author = cleanText(raw.author || 'Duke', 60) || 'Duke';
    const featured = Boolean(raw.featured);

    let coverImage = null;
    if (raw.coverImage && typeof raw.coverImage === 'string' && raw.coverImage.trim()) {
      const candidate = raw.coverImage.trim();
      if (!isSafeLinkOrSrc(candidate) || candidate.includes('..')) {
        return { ok: false, error: `Invalid cover image path on "${title}"` };
      }
      coverImage = candidate.slice(0, 300);
    }

    const tags = Array.isArray(raw.tags)
      ? Array.from(new Set(raw.tags.map((t) => cleanText(t, 36)).filter(Boolean))).slice(0, 14)
      : [];

    const rawDevlogs = Array.isArray(raw.devlogs) ? raw.devlogs : [];
    if (rawDevlogs.length > 250) {
      return { ok: false, error: `Article "${title}" exceeds 250 devlogs` };
    }

    const seenIds = new Set();
    const devlogs = [];
    for (let i = 0; i < rawDevlogs.length; i++) {
      const d = rawDevlogs[i];
      if (!d || typeof d !== 'object') return { ok: false, error: `Invalid devlog in "${title}"` };
      let id = cleanText(d.id || `devlog-${i + 1}`, 60).replace(/[^a-zA-Z0-9_-]/g, '-');
      if (!id) id = `devlog-${i + 1}`;
      if (seenIds.has(id)) id = `${id}-${i + 1}`;
      seenIds.add(id);

      const dTitle = cleanText(d.title, 160);
      if (!dTitle) return { ok: false, error: `A devlog in "${title}" is missing a title` };

      const dDate = SAFE_DATE_RE.test(String(d.date || '')) ? String(d.date) : date;
      const dDisplayDate = cleanText(d.displayDate || dDate, 40);
      const readTime = cleanText(d.readTime || '3 min read', 24);
      const html = sanitizeHtmlServer(String(d.html || ''));
      if (html.length > 100000) {
        return { ok: false, error: `Devlog "${dTitle}" exceeds 100 KB limit` };
      }

      devlogs.push({
        id,
        title: dTitle,
        date: dDate,
        displayDate: dDisplayDate,
        readTime,
        html
      });
    }

    articles.push({
      slug,
      title,
      excerpt,
      category,
      categoryLabel: catObj.singularLabel || catObj.label,
      date,
      displayDate,
      author,
      featured,
      coverImage,
      tags,
      devlogs
    });
  }

  const sanitized = {
    version: 1,
    updatedAt: new Date().toISOString(),
    categories,
    articles
  };

  if (JSON.stringify(sanitized).length > 1_500_000) {
    return { ok: false, error: 'Total journal size exceeds 1.5 MB safety limit' };
  }

  return { ok: true, data: sanitized };
}

/* ---------- Binary Magic-Byte Image Validation ---------- */
export function validateImageUpload(filename, base64Data) {
  if (typeof filename !== 'string' || typeof base64Data !== 'string') {
    return { ok: false, error: 'Missing filename or image data' };
  }

  const cleanedBase64 = base64Data.replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '').trim();
  const buffer = Buffer.from(cleanedBase64, 'base64');

  if (!buffer.length || buffer.length > 2 * 1024 * 1024) {
    return { ok: false, error: 'Image must be non-empty and under 2 MB' };
  }

  // Verify real file magic bytes
  let ext = null;
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
    ext = 'png';
  } else if (buffer.length >= 3 && buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
    ext = 'jpg';
  } else if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    ext = 'webp';
  }

  if (!ext) {
    return { ok: false, error: 'Only real PNG, JPEG, or WebP images are allowed' };
  }

  const baseName = filename
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'cover';

  const safeName = `${baseName}-${Date.now().toString(36)}.${ext}`;
  return { ok: true, safeName, buffer, base64: buffer.toString('base64') };
}
