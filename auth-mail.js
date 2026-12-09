'use strict';

const testInbox = process.env.TOEIC_MAIL_MODE === 'test' && process.env.NODE_ENV !== 'production';
const apiKey = process.env.BREVO_API_KEY;
const from = process.env.TOEIC_MAIL_FROM;
const ready = testInbox || Boolean(apiKey && from);

async function sendCode(email, purpose, code) {
  if (testInbox) {
    console.log('TOEIC_MAIL_TEST ' + JSON.stringify({email, purpose, code}));
    return;
  }

  const registering = purpose === 'register';
  const subject = registering ? 'Mã xác nhận đăng ký TOEIC' : 'Mã đặt lại mật khẩu TOEIC';
  const textContent = subject + ': ' + code + '\n\nMã có hiệu lực trong 10 phút. Nếu bạn không yêu cầu mã, hãy bỏ qua email này.';
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {'api-key': apiKey, 'content-type': 'application/json'},
    body: JSON.stringify({
      sender: {name: 'MinhtuanHanToeic', email: from},
      to: [{email}],
      subject,
      textContent
    }),
    signal: AbortSignal.timeout(8_000)
  });
  if (!response.ok) throw Error('Mail delivery failed: HTTP ' + response.status);
}

module.exports = {ready, sendCode};
