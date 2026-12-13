/* ==========================================================================
   api/_lib/github-store.js — GitHub Contents API Storage Layer
   Reads & commits data/journal-data.json and uploaded cover images straight
   to Ali-Yousaf/duke-portfolio on GitHub, triggering automatic Vercel deploys.
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import { getServerConfig } from './security.js';

const JOURNAL_PATH = 'data/journal-data.json';
const COVER_DIR = 'assets/devlog-cover-imgs';

function githubHeaders(token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'dukeelabs-admin-studio/2.0',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export function readLocalJournalFallback() {
  const filePath = path.join(process.cwd(), JOURNAL_PATH);
  const raw = fs.readFileSync(filePath, 'utf8');
  return {
    data: JSON.parse(raw),
    sha: null,
    source: 'local-bundle'
  };
}

export async function readJournalFromGithub(tokenOverride = null) {
  const cfg = getServerConfig();
  const token = (tokenOverride || process.env.GITHUB_TOKEN || '').trim();
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${JOURNAL_PATH}?ref=${encodeURIComponent(cfg.branch)}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: githubHeaders(token),
    cache: 'no-store'
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`GitHub read failed (${res.status}): ${errText.slice(0, 180)}`);
  }

  const file = await res.json();
  const decoded = Buffer.from(file.content || '', 'base64').toString('utf8');
  return {
    data: JSON.parse(decoded),
    sha: file.sha || null,
    source: 'github'
  };
}

export async function readJournalResilient(tokenOverride = null) {
  try {
    return await readJournalFromGithub(tokenOverride);
  } catch (err) {
    console.error('[github-store] falling back to bundled journal JSON:', err.message);
    return readLocalJournalFallback();
  }
}

export async function writeJournalToGithub({ data, sha = null, message = 'devlog: update journal via Admin Studio', tokenOverride = null }) {
  const cfg = getServerConfig();
  const token = (tokenOverride || process.env.GITHUB_TOKEN || '').trim();
  if (!token) {
    const err = new Error('GITHUB_TOKEN is not configured on the server');
    err.status = 503;
    throw err;
  }

  let targetSha = sha;
  if (!targetSha) {
    const existing = await readJournalFromGithub(token);
    targetSha = existing.sha;
  }

  const contentStr = JSON.stringify(data, null, 2) + '\n';
  const encodedContent = Buffer.from(contentStr, 'utf8').toString('base64');

  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${JOURNAL_PATH}`;
  const safeMsg = String(message || 'devlog: update journal via Admin Studio')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 120);

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      ...githubHeaders(token),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: safeMsg,
      content: encodedContent,
      branch: cfg.branch,
      ...(targetSha ? { sha: targetSha } : {})
    })
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || `GitHub commit failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return {
    sha: body.content?.sha || null,
    commitSha: body.commit?.sha || null,
    commitUrl: body.commit?.html_url || null
  };
}

export async function uploadImageToGithub({ safeName, base64, tokenOverride = null }) {
  const cfg = getServerConfig();
  const token = (tokenOverride || process.env.GITHUB_TOKEN || '').trim();
  if (!token) {
    const err = new Error('GITHUB_TOKEN is not configured on the server');
    err.status = 503;
    throw err;
  }

  const repoPath = `${COVER_DIR}/${safeName}`;
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${repoPath}`;

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      ...githubHeaders(token),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: `devlog: upload cover image ${safeName}`,
      content: base64,
      branch: cfg.branch
    })
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || `GitHub image upload failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return {
    path: repoPath,
    commitSha: body.commit?.sha || null,
    commitUrl: body.commit?.html_url || null
  };
}
