#!/usr/bin/env node
// Local restore script: uploads a SQLite DB file to the deployed server.
// Usage:
//   APP_URL=https://your-app.up.railway.app ADMIN_TOKEN=xxxx node scripts/restore.js <file.db>
//   or: node scripts/restore.js <file.db> <url> <token>

import fs from 'fs';
import path from 'path';

const FILE = process.argv[2];
const APP_URL = process.argv[3] || process.env.APP_URL;
const TOKEN = process.argv[4] || process.env.ADMIN_TOKEN;

if (!FILE || !APP_URL || !TOKEN) {
  console.error('Usage: node scripts/restore.js <file.db> [url] [token]');
  console.error('   or: APP_URL=<url> ADMIN_TOKEN=<token> node scripts/restore.js <file.db>');
  process.exit(1);
}

if (!fs.existsSync(FILE)) {
  console.error(`✗ File not found: ${FILE}`);
  process.exit(1);
}

const url = APP_URL.replace(/\/$/, '') + '/api/admin/restore';
const buf = fs.readFileSync(FILE);

console.log(`Uploading ${FILE} (${buf.length} bytes) to ${url} ...`);

try {
  // Use Blob + FormData (Node 18+)
  const fd = new FormData();
  fd.append('database', new Blob([buf]), path.basename(FILE));

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'x-admin-token': TOKEN },
    body: fd
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  console.log('✓ Restored:', data);
} catch (err) {
  console.error('✗ Restore failed:', err.message);
  process.exit(1);
}
