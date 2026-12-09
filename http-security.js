"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const policy = [
  "default-src 'none'", "base-uri 'none'", "frame-ancestors 'none'", "object-src 'none'",
  "form-action 'self'", "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: blob:",
  "media-src 'self' blob:", "connect-src 'self'"
].join("; ");

function setSecurityHeaders(res, secure) {
  res.setHeader("Content-Security-Policy", policy);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (secure) res.setHeader("Strict-Transport-Security", "max-age=31536000");
}

function sameOrigin(req, secure, publicOrigin) {
  const site = req.headers["sec-fetch-site"];
  if (site === "cross-site" || site === "same-site") return false;
  const origin = req.headers.origin;
  if (origin === undefined) return true;
  try {
    const expected = publicOrigin || new URL((secure ? "https://" : "http://") + req.headers.host).origin;
    return origin === expected;
  } catch {
    return false;
  }
}

function createLimiter(clock = Date.now) {
  const requests = new Map();
  const capacity = 4096;
  let sweepAt = 0;
  return function limited(key, max = 8, span = 15 * 60_000) {
    const now = clock();
    if (now >= sweepAt) {
      for (const [name, entry] of requests) if (entry.expires <= now) requests.delete(name);
      sweepAt = now + 60_000;
    }
    let entry = requests.get(key);
    if (!entry || entry.expires <= now) {
      if (!entry && requests.size >= capacity) return true;
      entry = {used: 0, expires: now + span};
      requests.set(key, entry);
    }
    if (entry.used >= max) return true;
    entry.used++;
    return false;
  };
}

function createAdminSessions(clock = Date.now) {
  const sessions = new Map();
  const tokenHash = raw => crypto.createHash("sha256").update(raw).digest("hex");
  const valid = raw => typeof raw === "string" && /^[A-Za-z0-9_-]{43}$/.test(raw);
  return {
    create() {
      const now = clock();
      for (const [key, expiry] of sessions) if (expiry <= now) sessions.delete(key);
      if (sessions.size >= 512) sessions.delete(sessions.keys().next().value);
      const token = crypto.randomBytes(32).toString("base64url");
      sessions.set(tokenHash(token), now + 8 * 3_600_000);
      return token;
    },
    has(raw) {
      return valid(raw) && (sessions.get(tokenHash(raw)) || 0) > clock();
    },
    revoke(raw) {
      if (valid(raw)) sessions.delete(tokenHash(raw));
    }
  };
}

const safeMediaTypes = {
  images: new Set([".jpg", ".jpeg", ".png", ".webp"]),
  audio: new Set([".mp3", ".ogg", ".wav"])
};
const publicFiles = new Set([
  "index.html", "auth.html", "admin.html", "reading.html", "reading-admin.html",
  "css/admin-v2.css", "css/reading.css", "css/refresh.css", "css/site-notice.css",
  "css/study.css", "css/style.css", "css/vocab-v2.css",
  "js/admin-vocab-v2.js", "js/admin.js", "js/app.js", "js/auth-email.js", "js/auth.js",
  "js/data.js", "js/exam-rules.js", "js/learning-views.js", "js/listening.js", "js/navigation.js",
  "js/progress-view.js", "js/reading-admin.js", "js/reading-client.js", "js/site-notice.js",
  "js/vocab-rules.js", "js/vocab-v2.js", "assets/icons/book-open.svg"
]);

function assetRequest(pathname) {
  const name = decodeURIComponent(pathname === "/" ? "/index.html" : pathname).slice(1);
  if (publicFiles.has(name)) return {name, media: false};
  const match = /^assets\/(audio|images)\/([^./\\\x00-\x1f][^/\\\x00-\x1f]*)$/.exec(name);
  if (!match || !safeMediaTypes[match[1]].has(path.extname(name).toLowerCase())) return null;
  return {name, media: true};
}

// Require the disk path to match the intended public path, including its parent directories.
async function publicFile(root, name) {
  const target = path.join(root, name);
  const actual = await fs.promises.realpath(target).catch(() => null);
  if (actual !== target) return null;
  const stat = await fs.promises.stat(actual).catch(() => null);
  return stat?.isFile() ? actual : null;
}

function requestError(status, message) {
  return Object.assign(Error(message), {status});
}

async function readJson(req, limit) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "")) {
    req.resume();
    throw requestError(415, "Yêu cầu phải gửi dữ liệu JSON");
  }
  if (Number(req.headers["content-length"]) > limit) {
    req.resume();
    throw requestError(413, "Dữ liệu gửi lên quá lớn");
  }
  let size = 0;
  let tooLarge = false;
  const chunks = [];
  await new Promise((resolve,reject)=>{
    req.on("data", chunk => {
      size += chunk.length;
      if (size > limit) {
        chunks.length = 0;
        if (!tooLarge) {
          tooLarge = true;
          reject(requestError(413, "Dữ liệu gửi lên quá lớn"));
        }
      } else chunks.push(chunk);
    });
    req.once("end", resolve);
    req.once("error", reject);
    req.once("aborted", () => reject(requestError(400, "Kết nối đã bị gián đoạn")));
  });
  let value;
  try { value = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw requestError(400, "JSON không hợp lệ"); }
  if (!value || typeof value !== "object" || Array.isArray(value)) throw requestError(400, "Cần gửi một đối tượng JSON");
  return value;
}

module.exports = {setSecurityHeaders,sameOrigin,createLimiter,createAdminSessions,assetRequest,publicFile,readJson};
