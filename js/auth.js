'use strict';

const params = new URLSearchParams(location.search);
const next = params.get('next');
const allowedViews = ['practice', 'theory', 'vocab', 'errors', 'roadmap', 'stats', 'settings', 'soon', 'profile', 'dashboard', 'mock', 'placement'];
const destination = next === 'reading' ? 'reading.html' : 'index.html' + (allowedViews.includes(next) ? '#' + next : '');

const byId = id => document.getElementById(id);
const form = byId('authForm');
const email = byId('email');
const password = byId('password');
const code = byId('emailCode');
const message = byId('authMessage');
const submit = byId('submitBtn');
const resend = byId('resendCode');
const changeEmail = byId('changeEmail');
const forgot = byId('forgotPassword');
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const titles = {login: 'Đăng nhập', register: 'Đăng ký', reset: 'Đặt lại mật khẩu'};
let mode;
let pendingEmail = '';
let submitting = false;
let resendAfter = 0;
let resendTimer;

function render() {
  const checkingCode = Boolean(pendingEmail);
  const reset = mode === 'reset';
  const login = mode === 'login';
  byId('authTitle').textContent = titles[mode];
  document.title = titles[mode] + ' | MinhtuanHanToeic';
  byId('codeFields').hidden = !checkingCode;
  byId('passwordFields').hidden = reset && !checkingCode;
  byId('passwordLabel').textContent = reset ? 'Mật khẩu mới' : 'Mật khẩu';
  byId('passwordHint').hidden = login;
  forgot.hidden = !login;
  email.readOnly = checkingCode;
  password.autocomplete = login ? 'current-password' : 'new-password';
  submit.textContent = login ? 'Đăng nhập' : !checkingCode ? 'Gửi mã qua email' : reset ? 'Đổi mật khẩu' : 'Xác nhận và tạo tài khoản';
  for (const button of modeButtons) {
    button.disabled = submitting;
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
  submit.disabled = submitting;
  changeEmail.disabled = submitting;
  resend.disabled = submitting || Date.now() < resendAfter;
}

function selectMode(value, clearPassword = true) {
  mode = Object.hasOwn(titles, value) ? value : 'login';
  pendingEmail = '';
  code.value = '';
  if (clearPassword) password.value = '';
  message.textContent = '';
  for (const field of [email, password, code]) field.removeAttribute('aria-invalid');
  render();
}

function invalid(field, error) {
  field.setAttribute('aria-invalid', 'true');
  message.textContent = error;
  field.focus();
}

async function post(action, body) {
  const response = await fetch('/api/auth/' + action, {
    method: 'POST',
    credentials: 'same-origin',
    headers: {'content-type': 'application/json'},
    body: JSON.stringify(body)
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw Error(data?.error || 'Không kết nối được máy chủ tài khoản.');
  return data;
}

async function sendCode(address) {
  await post(mode, {email: address});
  pendingEmail = address;
  code.value = '';
  resendAfter = Date.now() + 60_000;
  clearTimeout(resendTimer);
  resendTimer = setTimeout(render, 60_000);
  message.textContent = mode === 'reset'
    ? 'Nếu email có tài khoản, hệ thống sẽ gửi mã đặt lại mật khẩu.'
    : 'Kiểm tra hộp thư và mục thư rác để lấy mã. Nếu đã có tài khoản, hãy đăng nhập.';
}

for (const button of modeButtons) button.addEventListener('click', () => selectMode(button.dataset.mode));
for (const field of [email, password, code]) field.addEventListener('input', () => field.removeAttribute('aria-invalid'));
forgot.addEventListener('click', event => {
  event.preventDefault();
  selectMode('reset');
  email.focus();
});
changeEmail.addEventListener('click', () => {
  selectMode(mode, false);
  email.focus();
});
resend.addEventListener('click', async () => {
  if (submitting || !pendingEmail || Date.now() < resendAfter) return;
  submitting = true;
  render();
  try {
    await sendCode(pendingEmail);
    code.focus();
  } catch (error) {
    message.textContent = error.message;
  } finally {
    submitting = false;
    render();
  }
});

selectMode(params.get('mode'));
window.addEventListener('pageshow', async () => {
  if (submitting || mode === 'reset') return;
  try {
    const response = await fetch('/api/auth/me', {credentials: 'same-origin', cache: 'no-store'});
    if (response.ok && (await response.json()).user && !submitting && mode !== 'reset') location.replace(destination);
  } catch {}
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitting) return;
  const address = pendingEmail || window.normalizeToeicEmail(email.value);
  if (!address) {
    invalid(email, 'Nhập email đúng định dạng, ví dụ ten@example.com.');
    return;
  }
  if (pendingEmail && !/^[0-9]{6}$/.test(code.value.trim())) {
    invalid(code, 'Nhập đúng 6 chữ số trong email.');
    return;
  }
  if ((mode !== 'reset' || pendingEmail) && (password.value.length < 12 || password.value.length > 128)) {
    invalid(password, 'Mật khẩu cần từ 12 đến 128 ký tự.');
    return;
  }

  submitting = true;
  render();
  message.textContent = 'Đang xử lý…';
  let redirecting = false;
  try {
    if (mode === 'login') {
      await post('login', {email: address, password: password.value});
      redirecting = true;
      location.replace(destination);
    } else if (!pendingEmail) {
      await sendCode(address);
      render();
      code.focus();
    } else {
      await post(mode + '/verify', {email: address, code: code.value.trim(), password: password.value});
      if (mode === 'register') {
        redirecting = true;
        location.replace(destination);
      } else {
        selectMode('login');
        message.textContent = 'Đã đổi mật khẩu. Hãy đăng nhập bằng mật khẩu mới.';
        password.focus();
      }
    }
  } catch (error) {
    message.textContent = error.message;
  } finally {
    if (!redirecting) {
      submitting = false;
      render();
    }
  }
});
