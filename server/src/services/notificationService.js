import { getDatabase } from '../config/database.js';
import { getEmailConfig } from '../config/email.js';
import { sendEmail, generateBalanceEmailHTML } from './emailService.js';
import { getMonthSummary } from './usageService.js';

export async function sendBalanceNotification(day) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const db = getDatabase();
  const config = getEmailConfig();

  if (!config.recipients.length) {
    console.log('No notification recipients configured');
    return { success: false, error: 'No recipients configured' };
  }

  try {
    // Get month summary for all cards
    const balances = getMonthSummary(year, month);

    // Check if any card has remaining balance
    const cardsWithBalance = balances.filter(b => b.remaining_balance > 0);

    if (cardsWithBalance.length === 0) {
      console.log(`No cards with remaining balance for ${year}-${month}`);

      // Log notification (no email sent)
      db.prepare(`
        INSERT INTO notification_log (notification_date, notification_day, email_sent_to, cards_with_balance, success, error_message)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        now.toISOString().split('T')[0],
        day,
        config.recipients.join(','),
        'none',
        true,
        'No balances to notify'
      );

      return { success: true, sent: false, reason: 'No balances' };
    }

    // Generate email HTML
    const html = generateBalanceEmailHTML(month, day, balances);
    if (!html) {
      return { success: true, sent: false, reason: 'No content to send' };
    }

    const monthNames = ['', '1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
    const subject = `[주유카드 알림] ${monthNames[month]} ${day}일 - 남은 연료 확인`;

    // Send email
    const result = await sendEmail(config.recipients, subject, html);

    // Log notification
    db.prepare(`
      INSERT INTO notification_log (notification_date, notification_day, email_sent_to, cards_with_balance, success, error_message)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      now.toISOString().split('T')[0],
      day,
      config.recipients.join(','),
      cardsWithBalance.map(c => c.card_name).join(','),
      result.success ? 1 : 0,
      result.error || null
    );

    return { success: result.success, sent: true, cardsWithBalance, ...result };
  } catch (error) {
    console.error('Notification error:', error);

    // Log failure
    db.prepare(`
      INSERT INTO notification_log (notification_date, notification_day, email_sent_to, cards_with_balance, success, error_message)
      VALUES (?, ?, ?, ?, 0, ?)
    `).run(
      now.toISOString().split('T')[0],
      day,
      config.recipients.join(','),
      null,
      error.message
    );

    return { success: false, error: error.message };
  }
}

export function getNotificationLogs(limit = 50) {
  const db = getDatabase();
  return db.prepare(`
    SELECT * FROM notification_log
    ORDER BY created_at DESC
    LIMIT ?
  `).all(limit);
}
