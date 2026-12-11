'use strict';

const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');
const test = require('node:test');

const root = path.resolve(__dirname, '..');

async function startServer(dataDir, cleanups) {
  const env = {
    ...process.env,
    NODE_ENV: 'production',
    ADMIN_PASSWORD: 'isolated-test-admin-password',
    COOKIE_SECURE: '1',
    PORT: '0',
    TOEIC_BIND_HOST: '127.0.0.1',
    TOEIC_DATA_DIR: dataDir
  };
  delete env.PUBLIC_ORIGIN;
  const child = spawn(process.execPath, ['server.js'], { cwd: root, env });
  const exited = once(child, 'exit');
  let stderr = '';
  child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
  const stop = async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await exited;
  };
  cleanups.push(stop);
  const lines = readline.createInterface({ input: child.stdout });
  let port;
  try {
    for await (const line of lines) {
      port = line.match(/^MinhtuanHanToeic: http:\/\/localhost:(\d+)/)?.[1];
      if (port) break;
    }
  } finally {
    lines.close();
  }
  assert.ok(port, `Server did not start: ${stderr}`);
  return { url: `http://127.0.0.1:${port}`, stop };
}

function json(method, data, cookie) {
  const headers = { 'content-type': 'application/json' };
  if (cookie) headers.cookie = cookie;
  return { method, headers, body: JSON.stringify(data) };
}

test('learner cookie survives server replacement on the same data disk', { timeout: 20000 }, async () => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'toeic-session-'));
  const cleanups = [];
  try {
    const first = await startServer(dataDir, cleanups);
    const credentials = { email: 'learner@example.com', password: 'learner-test-password' };
    const registration = await fetch(first.url + '/api/auth/register', json('POST', credentials));
    assert.equal(registration.status, 201);
    const { user } = await registration.json();
    const login = await fetch(first.url + '/api/auth/login', json('POST', credentials));
    assert.equal(login.status, 200);
    const setCookie = login.headers.get('set-cookie');
    assert.match(setCookie, /Max-Age=604800/);
    assert.match(setCookie, /; HttpOnly; SameSite=Strict; .*; Secure$/);
    const cookie = setCookie.split(';', 1)[0];
    const progress = { questionsDone: 12 };
    const saved = await fetch(first.url + '/api/user/state', json('PUT', progress, cookie));
    assert.equal(saved.status, 200);
    await first.stop();

    const second = await startServer(dataDir, cleanups);
    const profile = await fetch(second.url + '/api/auth/me', { headers: { cookie } });
    assert.deepEqual(await profile.json(), { user, state: progress });
    const logout = await fetch(second.url + '/api/auth/logout', json('POST', {}, cookie));
    assert.equal(logout.status, 200);
    await second.stop();

    const third = await startServer(dataDir, cleanups);
    const loggedOut = await fetch(third.url + '/api/auth/me', { headers: { cookie } });
    assert.deepEqual(await loggedOut.json(), { user: null, state: null });
  } finally {
    await Promise.all(cleanups.map(stop => stop()));
    await fs.rm(dataDir, { recursive: true, force: true });
  }
});
