const nodemailer = require('nodemailer');
const twilio = require('twilio');

const emailTransport = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  }
});

let twilioClient = null;
if (process.env.TWILIO_SID?.startsWith('AC') && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
}

async function sendEmail(to, subject, body) {
  await emailTransport.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html: body
  });
}

async function sendWhatsApp(to, message) {
  await twilioClient.messages.create({
    from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
    to: `whatsapp:${to}`,
    body: message
  });
}

async function sendSMS(to, message) {
  await twilioClient.messages.create({
    from: process.env.TWILIO_NUMBER,
    to,
    body: message
  });
}

async function notifyBookingConfirmation(booking, patient) {
  const message = `Your booking for ${booking.packageId.name} is confirmed for ${new Date(booking.appointmentDate).toLocaleString()}`;
  await Promise.all([
    sendEmail(patient.email, 'Booking Confirmation', message),
    sendWhatsApp(patient.phone, message),
    sendSMS(patient.phone, message)
  ]);
}

async function notifyReportReady(report, patient) {
  const message = `Your test report is ready. You can download it from your patient portal or use quick download code: ${report.downloadCode}`;
  await Promise.all([
    sendEmail(patient.email, 'Test Report Ready', message),
    sendWhatsApp(patient.phone, message),
    sendSMS(patient.phone, message)
  ]);
}

module.exports = {
  sendEmail,
  sendWhatsApp,
  sendSMS,
  notifyBookingConfirmation,
  notifyReportReady
};
