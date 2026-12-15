process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = require('node:crypto').randomBytes(32).toString('hex');
process.env.SMTP_HOST = 'smtp.example.invalid';
process.env.SMTP_PORT = '587';
process.env.SMTP_USER = 'smtp-test-user';
process.env.SMTP_PASS = require('node:crypto').randomBytes(32).toString('hex');
process.env.EMAIL_FROM = 'noreply@example.invalid';

const nodemailer = require('nodemailer');
const { test, after } = require('node:test');
const assert = require('node:assert/strict');

let transportOptions;
let sentMessage;
const originalCreateTransport = nodemailer.createTransport;

nodemailer.createTransport = (options) => {
  transportOptions = options;
  return {
    async sendMail(message) {
      sentMessage = message;
    },
  };
};

const { sendPasswordResetEmail } = require('../services/emailService');

test('Nodemailer sends reset messages through the configured transport API', async () => {
  const result = await sendPasswordResetEmail({
    to: 'student@example.invalid',
    name: 'Test Student',
    resetUrl: 'https://messmate.example/reset-password/test-token',
  });

  assert.deepEqual(result, { deliveredViaSmtp: true });
  assert.equal(transportOptions.host, 'smtp.example.invalid');
  assert.equal(transportOptions.port, 587);
  assert.equal(transportOptions.secure, false);
  assert.equal(transportOptions.auth.user, 'smtp-test-user');
  assert.equal(typeof transportOptions.auth.pass, 'string');
  assert.equal(sentMessage.from, 'noreply@example.invalid');
  assert.equal(sentMessage.to, 'student@example.invalid');
  assert.equal(sentMessage.subject, 'MessMate Password Reset Request');
  assert.match(sentMessage.text, /https:\/\/messmate\.example\/reset-password\/test-token/);
});

after(() => {
  nodemailer.createTransport = originalCreateTransport;
});
