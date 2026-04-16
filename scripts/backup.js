#!/usr/bin/env node
// Local backup script: downloads the SQLite DB from the deployed server.
// Usage:
//   APP_URL=https://your-app.up.railway.app ADMIN_TOKEN=xxxx node scripts/backup.js
// Or pass as args: node scripts/backup.js <url> <token>

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_URL = process.argv[2] || process.env.APP_URL;
const TOKEN = process.argv[3] || process.env.ADMIN_TOKEN;

if (!APP_URL || !TOKEN) {
  console.error('Usage: APP_URL=<url> ADMIN_TOKEN=<token> node scripts/backup.js');
  console.error('   or: node scripts/backup.js <url> <token>');
  process.exit(1);
}

const url = APP_URL.replace(/\/$/, '') + '/api/admin/backup';
const outDir = path.join(__dirname, '..', 'backups');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const outPath = path.join(outDir, `checkoil-backup-${stamp}.db`);

console.log(`Downloading backup from ${url} ...`);

try {
  const res = await fetch(url, { headers: { 'x-admin-token': TOKEN } });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outPath, buf);
  console.log(`✓ Saved: ${outPath} (${buf.length} bytes)`);
} catch (err) {
  console.error('✗ Backup failed:', err.message);
  process.exit(1);
}
