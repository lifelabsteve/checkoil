import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { requireAdminToken, backupDatabase, restoreDatabase } from '../controllers/adminController.js';

const router = express.Router();

// Store uploads in OS temp dir; restore controller validates and moves the file
const uploadDir = path.join(os.tmpdir(), 'checkoil-uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 100 * 1024 * 1024 } // 100 MB cap
});

router.get('/backup', requireAdminToken, backupDatabase);
router.post('/restore', requireAdminToken, upload.single('database'), restoreDatabase);

export default router;
