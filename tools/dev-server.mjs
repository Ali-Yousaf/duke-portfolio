#!/usr/bin/env node
/* ==========================================================================
   tools/dev-server.mjs — Local Full-Stack Static + Vercel API Dev Server
   Loads optional .env.local, serves static portfolio files, applies admin CSP
   headers, and executes the exact Web-API route handlers under /api/*.
   ========================================================================== */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const PORT = Number(process.env.PORT || 8780);

// Load .env.local if present (without overriding existing shell env vars)
const envLocalPath = path.join(ROOT, '.env.local');
if (fs.existsSync(envLocalPath)) {
  const lines = fs.readFileSync(envLocalPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !(key in process.env)) process.env[key] = val;
  }
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

const API_ROUTES = {
  '/api/auth/session': path.join(ROOT, 'api/auth/session.js'),
  '/api/auth/login': path.join(ROOT, 'api/auth/login.js'),
  '/api/auth/logout': path.join(ROOT, 'api/auth/logout.js'),
  '/api/journal': path.join(ROOT, 'api/journal.js'),
  '/api/upload-image': path.join(ROOT, 'api/upload-image.js')
};

const ADMIN_CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.github.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";

async function readRequestBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return chunks.length ? Buffer.concat(chunks) : undefined;
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || `localhost:${PORT}`}`);
    const pathname = decodeURIComponent(urlObj.pathname);

    // Handle API routes using exact Web Request/Response handlers
    if (pathname in API_ROUTES) {
      const mod = await import(pathToFileURL(API_ROUTES[pathname]).href);
      const handler = mod[req.method];
      if (typeof handler !== 'function') {
        res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: `Method ${req.method} not allowed` }));
        return;
      }

      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (Array.isArray(v)) v.forEach((item) => headers.append(k, item));
        else if (v != null) headers.set(k, v);
      }

      const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await readRequestBody(req);
      const webReq = new Request(urlObj.href, { method: req.method, headers, body });
      const webRes = await handler(webReq);

      const outHeaders = {};
      webRes.headers.forEach((val, key) => { outHeaders[key] = val; });
      const setCookies = typeof webRes.headers.getSetCookie === 'function' ? webRes.headers.getSetCookie() : [];
      if (setCookies.length) outHeaders['set-cookie'] = setCookies;

      res.writeHead(webRes.status, outHeaders);
      const buf = Buffer.from(await webRes.arrayBuffer());
      res.end(buf);
      return;
    }

    // Serve static files cleanly with traversal protection
    const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const filePath = path.resolve(ROOT, relPath);
    if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const headers = {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    };
    if (relPath === 'admin.html') {
      headers['X-Frame-Options'] = 'DENY';
      headers['X-Robots-Tag'] = 'noindex, nofollow, noarchive';
      headers['Cache-Control'] = 'no-store, max-age=0';
      headers['Content-Security-Policy'] = ADMIN_CSP;
    }

    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    console.error('[dev-server] error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Dukeelabs dev server listening on http://localhost:${PORT}`);
});
