/* ==========================================================================
   GET & PUT /api/journal — Live Dev Journal Store Endpoint
   - GET: Publicly readable live journal JSON (GitHub primary, bundled fallback)
   - PUT: Strictly authenticated Admin-only endpoint (HttpOnly HMAC session +
          CSRF check + allowlist HTML sanitization + GitHub Contents commit)
   ========================================================================== */

import { readJournalResilient, writeJournalToGithub } from './_lib/github-store.js';
import {
  assertSafeMutationRequest,
  getSessionFromRequest,
  jsonResponse,
  validateAndSanitizeJournal
} from './_lib/security.js';

export async function GET() {
  try {
    const result = await readJournalResilient();
    return jsonResponse({
      data: result.data,
      sha: result.sha,
      source: result.source
    });
  } catch (err) {
    console.error('[api/journal] GET error:', err);
    return jsonResponse({ error: 'Unable to load Dev Journal data' }, 500);
  }
}

export async function PUT(request) {
  try {
    const csrf = assertSafeMutationRequest(request);
    if (!csrf.ok) {
      return jsonResponse({ error: csrf.reason }, 403);
    }

    const session = getSessionFromRequest(request);
    if (!session) {
      return jsonResponse({ error: 'Unauthorized: valid admin session required' }, 401);
    }

    let body;
    try {
      body = await request.json();
    } catch (_) {
      return jsonResponse({ error: 'Invalid JSON request body' }, 400);
    }

    const payload = body?.data && typeof body.data === 'object' ? body.data : body;
    const validated = validateAndSanitizeJournal(payload);
    if (!validated.ok) {
      return jsonResponse({ error: validated.error }, 400);
    }

    const commitMessage = typeof body?.commitMessage === 'string' && body.commitMessage.trim()
      ? body.commitMessage.trim()
      : 'devlog: update journal via Dukeelabs Admin Studio';

    const result = await writeJournalToGithub({
      data: validated.data,
      sha: typeof body?.sha === 'string' ? body.sha : null,
      message: commitMessage
    });

    return jsonResponse({
      ok: true,
      data: validated.data,
      sha: result.sha,
      commitSha: result.commitSha,
      commitUrl: result.commitUrl
    });
  } catch (err) {
    console.error('[api/journal] PUT error:', err);
    const status = err.status === 409 ? 409 : (err.status === 503 ? 503 : 500);
    const msg = status === 409
      ? 'Remote journal changed since you loaded it. Reload latest data before publishing.'
      : (err.message || 'Failed to publish journal changes');
    return jsonResponse({ error: msg }, status);
  }
}
