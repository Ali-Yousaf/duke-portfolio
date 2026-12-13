#!/usr/bin/env node
/* ==========================================================================
   tools/hash-password.mjs
   Generates a salted scrypt ADMIN_PASSWORD_HASH and random ADMIN_SESSION_SECRET
   ready to paste into Vercel Environment Variables or .env.local.
   Usage: node tools/hash-password.mjs [password]
   ========================================================================== */

import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { hashPassword } from '../api/_lib/security.js';

async function main() {
  let password = process.argv[2] || '';
  if (!password) {
    const rl = readline.createInterface({ input, output });
    password = (await rl.question('Enter your new Admin Studio password (min 10 chars): ')).trim();
    rl.close();
  }

  if (password.length < 8) {
    console.error('Error: Please choose a password of at least 8 characters.');
    process.exit(1);
  }

  const hash = hashPassword(password);
  const sessionSecret = crypto.randomBytes(32).toString('hex');

  console.log('\nAdd these Secret Environment Variables in Vercel Project Settings:\n');
  console.log(`ADMIN_PASSWORD_HASH=${hash}`);
  console.log(`ADMIN_SESSION_SECRET=${sessionSecret}`);
  console.log('GITHUB_TOKEN=<your fine-grained GitHub PAT with Contents: Read & Write on Ali-Yousaf/duke-portfolio>\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
