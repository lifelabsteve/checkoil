import cron from 'node-cron';
import { sendBalanceNotification } from '../services/notificationService.js';

const TIMEZONE = process.env.TIMEZONE || 'Asia/Seoul';

export function startScheduler() {
  if (process.env.ENABLE_SCHEDULER !== 'true') {
    console.log('Scheduler disabled');
    return;
  }

  console.log(`Starting scheduler (Timezone: ${TIMEZONE})`);

  // Every 20th at 09:00 KST
  cron.schedule('0 9 20 * *', async () => {
    console.log('Running scheduled notification (Day 20)...');
    try {
      const result = await sendBalanceNotification(20);
      console.log('Day 20 notification result:', result);
    } catch (error) {
      console.error('Day 20 notification failed:', error);
    }
  }, {
    timezone: TIMEZONE
  });

  // Every 25th at 09:00 KST
  cron.schedule('0 9 25 * *', async () => {
    console.log('Running scheduled notification (Day 25)...');
    try {
      const result = await sendBalanceNotification(25);
      console.log('Day 25 notification result:', result);
    } catch (error) {
      console.error('Day 25 notification failed:', error);
    }
  }, {
    timezone: TIMEZONE
  });

  console.log('✓ Scheduler started: Notifications on 20th and 25th at 09:00 KST');
}
