import { getEmailTransporter, getEmailConfig } from '../config/email.js';

export async function sendEmail(to, subject, html) {
  const transporter = getEmailTransporter();
  const config = getEmailConfig();

  const mailOptions = {
    from: config.from,
    to: Array.isArray(to) ? to.join(', ') : to,
    subject,
    html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
}

export function generateBalanceEmailHTML(month, day, balances) {
  const monthNames = ['', '1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
  const hasBalances = balances.some(b => b.remaining_balance > 0);

  if (!hasBalances) {
    return null; // Don't send email if no balances
  }

  const cardRows = balances
    .filter(b => b.remaining_balance > 0)
    .map(balance => `
      <tr>
        <td style="padding: 12px; border: 1px solid #ddd;"><strong>${balance.card_name}</strong></td>
        <td style="padding: 12px; border: 1px solid #ddd; text-align: center; color: #e74c3c; font-size: 18px;">
          <strong>${balance.remaining_balance.toFixed(1)}L</strong>
        </td>
        <td style="padding: 12px; border: 1px solid #ddd; text-align: center;">${balance.total_used.toFixed(1)}L</td>
        <td style="padding: 12px; border: 1px solid #ddd; text-align: center;">${balance.total_allocation}L</td>
      </tr>
    `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: 'Malgun Gothic', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">⛽ 주유카드 잔량 알림</h1>
      </div>

      <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #333; margin-bottom: 20px;">
          <strong>${monthNames[month]} ${day}일</strong> 기준 남은 연료량을 확인해주세요.
        </p>

        <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 5px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <thead>
            <tr style="background: #3498db; color: white;">
              <th style="padding: 12px; text-align: left;">카드</th>
              <th style="padding: 12px; text-align: center;">남은 연료</th>
              <th style="padding: 12px; text-align: center;">사용량</th>
              <th style="padding: 12px; text-align: center;">할당량</th>
            </tr>
          </thead>
          <tbody>
            ${cardRows}
          </tbody>
        </table>

        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin-top: 20px; border-radius: 5px;">
          <p style="margin: 0; color: #856404; font-size: 14px;">
            <strong>⚠️ 알림:</strong> 남은 연료는 이번 분기 안에 사용해주세요. 다음 분기로는 이월되지 않습니다.
          </p>
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="http://localhost:5173" style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
            📱 앱에서 확인하기
          </a>
        </div>

        <p style="text-align: center; color: #999; font-size: 12px; margin-top: 30px;">
          CheckOil System | 자동 발송 메일
        </p>
      </div>
    </body>
    </html>
  `;
}
