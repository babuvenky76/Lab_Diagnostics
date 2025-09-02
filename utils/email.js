const nodemailer = require('nodemailer');

async function sendMail({ to, subject, text, html }) {
  if (!process.env.SMTP_HOST) throw new Error('SMTP not configured');
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
  await transporter.sendMail({ from: process.env.SMTP_FROM || 'noreply@example.com', to, subject, text, html });
}

module.exports = { sendMail };
