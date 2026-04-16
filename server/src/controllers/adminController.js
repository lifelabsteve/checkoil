import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { getDatabase, closeDatabase } from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '../../../database/fuel_cards.db');

// Simple token auth for admin endpoints
export function requireAdminToken(req, res, next) {
  const token = process.env.ADMIN_TOKEN;
  if (!token) {
    return res.status(503).json({ error: 'ADMIN_TOKEN not configured on server' });
  }
  const provided = req.headers['x-admin-token'] || req.query.token;
  if (provided !== token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// GET /api/admin/backup  -> streams the SQLite .db file
export async function backupDatabase(req, res) {
  try {
    const db = getDatabase();
    // Checkpoint WAL so the main .db file is a consistent full copy
    db.pragma('wal_checkpoint(TRUNCATE)');

    // Create a safe snapshot via better-sqlite3's backup API to a temp file
    const tmpPath = path.join(path.dirname(DB_PATH), `backup-${Date.now()}.db`);
    await db.backup(tmpPath);

    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `checkoil-backup-${stamp}.db`;

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const stream = fs.createReadStream(tmpPath);
    stream.pipe(res);
    stream.on('close', () => {
      fs.unlink(tmpPath, () => {});
    });
    stream.on('error', (err) => {
      console.error('Backup stream error:', err);
      fs.unlink(tmpPath, () => {});
    });
  } catch (err) {
    console.error('Backup failed:', err);
    res.status(500).json({ error: err.message });
  }
}

// POST /api/admin/restore  -> replaces the SQLite .db file
// Expects multipart/form-data with field "database" (a .db file)
export function restoreDatabase(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded (field name must be "database")' });
  }

  const uploadedPath = req.file.path;
  try {
    // Validate it's a real SQLite DB via header sniff
    const fd = fs.openSync(uploadedPath, 'r');
    const header = Buffer.alloc(16);
    fs.readSync(fd, header, 0, 16, 0);
    fs.closeSync(fd);
    if (header.toString('utf8', 0, 15) !== 'SQLite format 3') {
      fs.unlink(uploadedPath, () => {});
      return res.status(400).json({ error: 'Uploaded file is not a valid SQLite database' });
    }

    // Close current DB handle so we can replace the file safely
    closeDatabase();

    // Remove WAL/SHM siblings to avoid stale journal mixing with the new DB
    for (const suffix of ['-wal', '-shm']) {
      const p = DB_PATH + suffix;
      if (fs.existsSync(p)) {
        try { fs.unlinkSync(p); } catch { /* ignore */ }
      }
    }

    // Move uploaded file into place (atomic on same filesystem)
    fs.copyFileSync(uploadedPath, DB_PATH);
    fs.unlink(uploadedPath, () => {});

    // Re-open and verify
    const db = getDatabase();
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();

    res.json({
      success: true,
      message: 'Database restored successfully',
      tables: tables.map((t) => t.name)
    });
  } catch (err) {
    console.error('Restore failed:', err);
    try { if (fs.existsSync(uploadedPath)) fs.unlinkSync(uploadedPath); } catch {}
    res.status(500).json({ error: err.message });
  }
}
