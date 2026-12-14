const nodemailer = require('nodemailer');
const config = require('../config/env');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (config.smtp.host && config.smtp.user && config.smtp.pass) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    });
  }
  return transporter;
}

async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const mailTransporter = getTransporter();

  if (!mailTransporter) {
    if (!config.isProd) {
      console.log('====================================================');
      console.log(`[DEV PASSWORD RESET] Recipient: ${to} (${name})`);
      console.log(`[DEV PASSWORD RESET] Reset Link: ${resetUrl}`);
      console.log('====================================================');
    }
    return { deliveredViaSmtp: false };
  }

  await mailTransporter.sendMail({
    from: config.smtp.from,
    to,
    subject: 'MessMate Password Reset Request',
    text: `Hello ${name},\n\nUse the link below to reset your MessMate password (valid for 30 minutes):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; color: #252B27; max-width: 520px; margin: 0 auto;">
        <h2 style="color: #237A57;">MessMate Password Reset</h2>
        <p>Hello ${name},</p>
        <p>We received a request to reset your MessMate account password. This link is valid for 30 minutes.</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background-color: #237A57; color: #FFFFFF; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Reset Password
          </a>
        </p>
        <p style="color: #737B75; font-size: 13px;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });

  return { deliveredViaSmtp: true };
}

module.exports = {
  sendPasswordResetEmail,
};
