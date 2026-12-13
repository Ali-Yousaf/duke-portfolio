/* ==========================================================================
   POST /api/upload-image — Authenticated Cover Image Uploader
   Verifies HttpOnly admin session, CSRF headers, and real binary magic bytes
   (PNG/JPEG/WebP, max 2 MB), then commits directly to assets/devlog-cover-imgs/.
   ========================================================================== */

import { uploadImageToGithub } from './_lib/github-store.js';
import {
  assertSafeMutationRequest,
  getSessionFromRequest,
  jsonResponse,
  validateImageUpload
} from './_lib/security.js';

export async function POST(request) {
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
      return jsonResponse({ error: 'Invalid JSON payload' }, 400);
    }

    const checked = validateImageUpload(body?.filename, body?.base64);
    if (!checked.ok) {
      return jsonResponse({ error: checked.error }, 400);
    }

    const uploaded = await uploadImageToGithub({
      safeName: checked.safeName,
      base64: checked.base64
    });

    return jsonResponse({
      ok: true,
      path: uploaded.path,
      commitSha: uploaded.commitSha,
      commitUrl: uploaded.commitUrl
    });
  } catch (err) {
    console.error('[api/upload-image] POST error:', err);
    const status = err.status === 503 ? 503 : 500;
    return jsonResponse({ error: err.message || 'Image upload failed' }, status);
  }
}
