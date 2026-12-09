'use strict';

const params = new URLSearchParams(location.search);
const next = params.get('next');
const allowedViews = ['practice', 'theory', 'vocab', 'errors', 'roadmap', 'stats', 'settings', 'soon', 'profile', 'dashboard', 'mock', 'placement','history'];
const destination = next === 'reading' ? 'index.html#practice/reading' : 'index.html' + (allowedViews.includes(next) ? '#' + next : '');

const byId = id => document.getElementById(id);
const form = byId('authForm');
const email = byId('email');
const password = byId('password');
const message = byId('authMessage');
const submit = byId('submitBtn');
const modeButtons = [...document.querySelectorAll('[data-mode]')];
let mode;
let submitting = false;

function selectMode(value) {
  mode = value === 'register' ? 'register' : 'login';
  const registering = mode === 'register';
  byId('authTitle').textContent = registering ? 'Đăng ký' : 'Đăng nhập';
  document.title = byId('authTitle').textContent + ' | MinhtuanHanToeic';
  submit.textContent = registering ? 'Tạo tài khoản' : 'Đăng nhập';
  password.autocomplete = registering ? 'new-password' : 'current-password';
  byId('passwordHint').hidden = !registering;
  for (const button of modeButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
  message.textContent = '';
  email.removeAttribute('aria-invalid');
  password.removeAttribute('aria-invalid');
}

function invalid(field, error) {
  field.setAttribute('aria-invalid', 'true');
  message.textContent = error;
  field.focus();
}

for (const button of modeButtons) button.addEventListener('click', () => selectMode(button.dataset.mode));
for (const field of [email, password]) {
  field.addEventListener('input', () => field.removeAttribute('aria-invalid'));
}
selectMode(params.get('mode'));
submit.disabled = false;

window.addEventListener('pageshow', async () => {
  if (submitting) return;
  try {
    const response = await fetch('/api/auth/me', {credentials: 'same-origin', cache: 'no-store'});
    if (response.ok && (await response.json()).user && !submitting) location.replace(destination);
  } catch {}
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitting) return;
  const address = window.normalizeToeicEmail(email.value);
  if (!address) {
    invalid(email, 'Nhập email đúng định dạng, ví dụ ten@example.com.');
    return;
  }
  if (password.value.length < 12 || password.value.length > 128) {
    invalid(password, 'Mật khẩu cần từ 12 đến 128 ký tự.');
    return;
  }

  submitting = true;
  submit.disabled = true;
  for (const button of modeButtons) button.disabled = true;
  message.textContent = 'Đang xử lý…';
  try {
    const response = await fetch('/api/auth/' + mode, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({email: address, password: password.value})
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.user) {
      message.textContent = data?.error || 'Không kết nối được máy chủ tài khoản. Hãy mở web qua địa chỉ của server TOEIC.';
    } else {
      location.replace(destination);
      return;
    }
  } catch {
    message.textContent = 'Không kết nối được máy chủ tài khoản. Thử tải lại trang.';
  }
  submitting = false;
  submit.disabled = false;
  for (const button of modeButtons) button.disabled = false;
});
