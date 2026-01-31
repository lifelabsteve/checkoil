import nodemailer from 'nodemailer';

let transporter = null;

export function getEmailTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }
  return transporter;
}

export function getEmailConfig() {
  return {
    from: process.env.EMAIL_FROM || 'CheckOil System <noreply@checkoil.app>',
    recipients: (process.env.NOTIFICATION_EMAILS || '').split(',').map(email => email.trim()).filter(Boolean)
  };
}

export async function testEmailConnection() {
  try {
    const transporter = getEmailTransporter();
    await transporter.verify();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
