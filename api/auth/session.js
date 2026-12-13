/* ==========================================================================
   GET /api/auth/session — Inspect Admin Session & Server Capabilities
   Never leaks secrets; informs the UI whether server password login or
   direct GitHub Fine-Grained PAT mode is available.
   ========================================================================== */

import { getServerConfig, getSessionFromRequest, jsonResponse } from '../_lib/security.js';

export async function GET(request) {
  try {
    const cfg = getServerConfig();
    const session = getSessionFromRequest(request);

    return jsonResponse({
      authenticated: Boolean(session),
      mode: session ? 'server-cookie' : 'none',
      expiresAt: session ? session.exp * 1000 : null,
      serverAuthReady: cfg.serverAuthReady,
      serverPublishReady: cfg.serverPublishReady,
      repo: `${cfg.owner}/${cfg.repo}`,
      branch: cfg.branch
    });
  } catch (err) {
    console.error('[api/auth/session] error:', err);
    return jsonResponse({ error: 'Unable to verify session status' }, 500);
  }
}
