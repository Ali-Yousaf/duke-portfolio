/* ==========================================================================
   POST /api/auth/login — Constant-Time Admin Login + HttpOnly Signed Cookie
   ========================================================================== */

import {
  assertSafeMutationRequest,
  buildSessionCookie,
  createSessionToken,
  getServerConfig,
  isHttpsRequest,
  jsonResponse,
  verifyAdminPassword
} from '../_lib/security.js';

export async function POST(request) {
  try {
    const csrf = assertSafeMutationRequest(request);
    if (!csrf.ok) {
      return jsonResponse({ error: csrf.reason }, 403);
    }

    const cfg = getServerConfig();
    if (!cfg.serverAuthReady) {
      return jsonResponse(
        {
          error: 'Server password login is not configured yet. Set ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD) and ADMIN_SESSION_SECRET in Vercel Environment Variables, or sign in with a GitHub Fine-Grained Token.',
          code: 'SERVER_AUTH_NOT_CONFIGURED'
        },
        503
      );
    }

    let body;
    try {
      body = await request.json();
    } catch (_) {
      return jsonResponse({ error: 'Invalid JSON request body' }, 400);
    }

    const password = typeof body?.password === 'string' ? body.password : '';
    if (!verifyAdminPassword(password)) {
      console.error('[api/auth/login] failed admin login attempt');
      return jsonResponse({ error: 'Invalid admin password' }, 401);
    }

    const { token, payload } = createSessionToken();
    const cookie = buildSessionCookie(token, isHttpsRequest(request));

    return jsonResponse(
      {
        authenticated: true,
        mode: 'server-cookie',
        expiresAt: payload.exp * 1000,
        serverPublishReady: cfg.serverPublishReady,
        repo: `${cfg.owner}/${cfg.repo}`,
        branch: cfg.branch
      },
      200,
      { 'Set-Cookie': cookie }
    );
  } catch (err) {
    console.error('[api/auth/login] unexpected error:', err);
    return jsonResponse({ error: 'Login failed due to a server error' }, 500);
  }
}
