import { sendBalanceNotification, getNotificationLogs } from '../services/notificationService.js';
import { testEmailConnection } from '../config/email.js';

export async function testNotification(req, res) {
  try {
    const { day } = req.body;
    const notificationDay = day || 20;

    const result = await sendBalanceNotification(notificationDay);
    res.json({ success: result.success, data: result });
  } catch (error) {
    console.error('Test notification error:', error);
    res.status(500).json({ error: error.message });
  }
}

export async function getLogs(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const logs = getNotificationLogs(limit);
    res.json({ success: true, data: logs });
  } catch (error) {
    console.error('Get notification logs error:', error);
    res.status(400).json({ error: error.message });
  }
}

export async function testEmailSetup(req, res) {
  try {
    const result = await testEmailConnection();
    res.json({ success: result.success, error: result.error });
  } catch (error) {
    console.error('Test email setup error:', error);
    res.status(500).json({ error: error.message });
  }
}
