import express from 'express';
import {
  testNotification,
  getLogs,
  testEmailSetup
} from '../controllers/notificationController.js';

const router = express.Router();

router.post('/test', testNotification);
router.get('/logs', getLogs);
router.get('/test-email', testEmailSetup);

export default router;
