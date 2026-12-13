#!/usr/bin/env node
/* ==========================================================================
   tools/test-admin-security.mjs — Automated Security & API Verification Suite
   Tests scrypt hashing, HMAC HttpOnly sessions, CSRF/Origin blocking,
   server-side XSS sanitization, journal schema validation, magic-byte image
   verification, and all /api/* Web-API handlers end-to-end.
   ========================================================================== */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  hashPassword,
  verifyPasswordAgainstHash,
  verifyAdminPassword,
  createSessionToken,
  verifySessionToken,
  sanitizeHtmlServer,
  validateAndSanitizeJournal,
  validateImageUpload
} from '../api/_lib/security.js';
import { GET as sessionGET } from '../api/auth/session.js';
import { POST as loginPOST } from '../api/auth/login.js';
import { POST as logoutPOST } from '../api/auth/logout.js';
import { GET as journalGET, PUT as journalPUT } from '../api/journal.js';
import { POST as uploadPOST } from '../api/upload-image.js';

let passed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error('       ', err.message);
    process.exitCode = 1;
  }
}

console.log('\nRunning Dukeelabs Admin Studio Security Test Suite...\n');

// 1. Password hashing & constant-time verification
await test('scrypt password hash verifies valid password and rejects wrong/malformed inputs', () => {
  const hash = hashPassword('SuperSecretStudioPass!2026');
  assert.ok(hash.startsWith('scrypt$'));
  assert.equal(verifyPasswordAgainstHash('SuperSecretStudioPass!2026', hash), true);
  assert.equal(verifyPasswordAgainstHash('WrongPass!2026', hash), false);
  assert.equal(verifyPasswordAgainstHash('', hash), false);
  assert.equal(verifyPasswordAgainstHash('SuperSecretStudioPass!2026', 'invalid-hash'), false);
});

// 2. HMAC-SHA256 stateless session tokens
await test('HMAC session token validates authentic token and rejects tampered/expired tokens', () => {
  const secret = '0123456789abcdef0123456789abcdef0123456789abcdef';
  const { token } = createSessionToken(secret, 3600);
  const verified = verifySessionToken(token, secret);
  assert.equal(verified?.sub, 'duke-admin');

  // Tamper payload
  const [payload, sig] = token.split('.');
  const tamperedPayload = Buffer.from(JSON.stringify({ sub: 'duke-admin', exp: 9999999999 })).toString('base64url');
  assert.equal(verifySessionToken(`${tamperedPayload}.${sig}`, secret), null);

  // Tamper signature
  assert.equal(verifySessionToken(`${payload}.AAAA${sig.slice(4)}`, secret), null);

  // Wrong secret
  assert.equal(verifySessionToken(token, 'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz'), null);

  // Expired token
  const expired = createSessionToken(secret, -10);
  assert.equal(verifySessionToken(expired.token, secret), null);
});

// 3. Server-side XSS HTML sanitizer
await test('sanitizeHtmlServer strips scripts, event handlers, iframes, SVGs, and javascript: URLs while preserving clean devlog HTML', () => {
  const malicious =
    '<h3>Update</h3>' +
    '<p onclick="alert(1)" style="color:red">Safe <strong>text</strong></p>' +
    '<script>fetch("https://evil.test")</script>' +
    '<img src="assets/icons/overdrive.png" onerror="alert(2)" alt="ok">' +
    '<svg onload="alert(3)"><circle/></svg>' +
    '<iframe src="https://evil.test"></iframe>' +
    '<a href="javascript:alert(4)">Bad link</a>' +
    '<a href="https://dukeelabs.com">Good link</a>' +
    '<pre><code class="language-csharp">int x = 1;</code></pre>';

  const clean = sanitizeHtmlServer(malicious);
  assert.ok(clean.includes('<h3>Update</h3>'));
  assert.ok(clean.includes('<strong>text</strong>'));
  assert.ok(clean.includes('<img src="assets/icons/overdrive.png" alt="ok">'));
  assert.ok(clean.includes('href="https://dukeelabs.com"'));
  assert.ok(clean.includes('rel="noopener noreferrer"'));
  assert.ok(clean.includes('<code class="language-csharp">int x = 1;</code>'));

  assert.ok(!/script/i.test(clean));
  assert.ok(!/onerror/i.test(clean));
  assert.ok(!/onclick/i.test(clean));
  assert.ok(!/onload/i.test(clean));
  assert.ok(!/iframe/i.test(clean));
  assert.ok(!/svg/i.test(clean));
  assert.ok(!/javascript:/i.test(clean));
  assert.ok(!/style=/i.test(clean));
});

// 4. Schema validator against real data/journal-data.json and malicious payloads
await test('validateAndSanitizeJournal accepts real data/journal-data.json and blocks invalid slugs or unknown categories', () => {
  const realData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/journal-data.json'), 'utf8'));
  const okRes = validateAndSanitizeJournal(realData);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.data.articles.length, realData.articles.length);

  // Unknown category
  const badCat = validateAndSanitizeJournal({
    categories: [{ id: 'devlog', label: 'Dev Logs', accent: '#2447E5' }],
    articles: [{ slug: 'test', title: 'Test', category: 'ghost-category', devlogs: [] }]
  });
  assert.equal(badCat.ok, false);

  // Path traversal slug
  const badSlug = validateAndSanitizeJournal({
    categories: [{ id: 'devlog', label: 'Dev Logs', accent: '#2447E5' }],
    articles: [{ slug: '../../etc/passwd', title: 'Evil', category: 'devlog', devlogs: [] }]
  });
  assert.equal(badSlug.ok, false);
});

// 5. Magic-byte image validation
await test('validateImageUpload accepts real PNG bytes and rejects spoofed HTML/text masquerading as PNG', () => {
  const realPng = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00]).toString('base64');
  const okImg = validateImageUpload('../My Cover!!.png', `data:image/png;base64,${realPng}`);
  assert.equal(okImg.ok, true);
  assert.ok(/^my-cover-[a-z0-9]+\.png$/.test(okImg.safeName));

  const spoofed = Buffer.from('<script>alert(1)</script>').toString('base64');
  const badImg = validateImageUpload('evil.png', `data:image/png;base64,${spoofed}`);
  assert.equal(badImg.ok, false);
});

// 6. End-to-end API Route Handler Security Tests
process.env.ADMIN_PASSWORD_HASH = hashPassword('DukeUnitTestPass#2026');
process.env.ADMIN_SESSION_SECRET = 'test-secret-0123456789abcdef0123456789abcdef';
delete process.env.ADMIN_PASSWORD;

await test('verifyAdminPassword honors ADMIN_PASSWORD_HASH env var', () => {
  assert.equal(verifyAdminPassword('DukeUnitTestPass#2026'), true);
  assert.equal(verifyAdminPassword('wrong'), false);
});

await test('POST /api/auth/login blocks CSRF missing header and cross-site Origin with 403', async () => {
  const noHeaderReq = new Request('https://dukedev-peach.vercel.app/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Host: 'dukedev-peach.vercel.app' },
    body: JSON.stringify({ password: 'DukeUnitTestPass#2026' })
  });
  assert.equal((await loginPOST(noHeaderReq)).status, 403);

  const crossOriginReq = new Request('https://dukedev-peach.vercel.app/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Host: 'dukedev-peach.vercel.app',
      Origin: 'https://evil-attacker.example',
      'X-Requested-With': 'DukeAdmin'
    },
    body: JSON.stringify({ password: 'DukeUnitTestPass#2026' })
  });
  assert.equal((await loginPOST(crossOriginReq)).status, 403);
});

await test('PUT /api/journal and POST /api/upload-image reject unauthenticated requests with 401', async () => {
  const unauthJournal = new Request('https://dukedev-peach.vercel.app/api/journal', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Host: 'dukedev-peach.vercel.app',
      Origin: 'https://dukedev-peach.vercel.app',
      'X-Requested-With': 'DukeAdmin'
    },
    body: JSON.stringify({ data: {} })
  });
  assert.equal((await journalPUT(unauthJournal)).status, 401);

  const unauthUpload = new Request('https://dukedev-peach.vercel.app/api/upload-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Host: 'dukedev-peach.vercel.app',
      Origin: 'https://dukedev-peach.vercel.app',
      'X-Requested-With': 'DukeAdmin'
    },
    body: JSON.stringify({ filename: 'x.png', base64: '' })
  });
  assert.equal((await uploadPOST(unauthUpload)).status, 401);
});

await test('Login -> Session -> Logout flow sets HttpOnly SameSite=Strict Secure cookie and clears it cleanly', async () => {
  // Wrong password -> 401
  const badLogin = await loginPOST(new Request('https://dukedev-peach.vercel.app/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Host: 'dukedev-peach.vercel.app',
      Origin: 'https://dukedev-peach.vercel.app',
      'X-Requested-With': 'DukeAdmin',
      'X-Forwarded-Proto': 'https'
    },
    body: JSON.stringify({ password: 'wrong-password' })
  }));
  assert.equal(badLogin.status, 401);

  // Valid password -> 200 + HttpOnly cookie
  const goodLogin = await loginPOST(new Request('https://dukedev-peach.vercel.app/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Host: 'dukedev-peach.vercel.app',
      Origin: 'https://dukedev-peach.vercel.app',
      'X-Requested-With': 'DukeAdmin',
      'X-Forwarded-Proto': 'https'
    },
    body: JSON.stringify({ password: 'DukeUnitTestPass#2026' })
  }));
  assert.equal(goodLogin.status, 200);
  const setCookie = goodLogin.headers.get('set-cookie') || '';
  assert.ok(setCookie.includes('duke_admin_session='));
  assert.ok(setCookie.includes('HttpOnly'));
  assert.ok(setCookie.includes('SameSite=Strict'));
  assert.ok(setCookie.includes('Secure'));

  // Session check with issued cookie -> authenticated: true
  const cookiePair = setCookie.split(';')[0];
  const sessionRes = await sessionGET(new Request('https://dukedev-peach.vercel.app/api/auth/session', {
    method: 'GET',
    headers: { Cookie: cookiePair }
  }));
  const sessionBody = await sessionRes.json();
  assert.equal(sessionBody.authenticated, true);
  assert.equal(sessionBody.mode, 'server-cookie');

  // Logout clears cookie
  const logoutRes = await logoutPOST(new Request('https://dukedev-peach.vercel.app/api/auth/logout', {
    method: 'POST',
    headers: {
      Host: 'dukedev-peach.vercel.app',
      Origin: 'https://dukedev-peach.vercel.app',
      'X-Requested-With': 'DukeAdmin',
      'X-Forwarded-Proto': 'https'
    }
  }));
  assert.equal(logoutRes.status, 200);
  assert.ok((logoutRes.headers.get('set-cookie') || '').includes('Max-Age=0'));
});

await test('GET /api/journal returns valid journal payload with categories and articles', async () => {
  const res = await journalGET();
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body.data?.categories) && body.data.categories.length >= 5);
  assert.ok(Array.isArray(body.data?.articles) && body.data.articles.length >= 7);
});

console.log(`\nCompleted: ${passed} security tests passed.\n`);
