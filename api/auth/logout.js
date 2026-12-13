/* ==========================================================================
   POST /api/auth/logout — Immediately Expire HttpOnly Admin Session Cookie
   ========================================================================== */

import {
  assertSafeMutationRequest,
  buildLogoutCookie,
  isHttpsRequest,
  jsonResponse
} from '../_lib/security.js';

export async function POST(request) {
  try {
    const csrf = assertSafeMutationRequest(request);
    if (!csrf.ok) {
      return jsonResponse({ error: csrf.reason }, 403);
    }

    const cookie = buildLogoutCookie(isHttpsRequest(request));
    return jsonResponse({ authenticated: false }, 200, { 'Set-Cookie': cookie });
  } catch (err) {
    console.error('[api/auth/logout] error:', err);
    return jsonResponse({ error: 'Logout failed' }, 500);
  }
}
