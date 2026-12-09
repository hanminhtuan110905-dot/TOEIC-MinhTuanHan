'use strict';
const { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto');
const path = require('node:path');
const normalizeEmail = require('./js/auth-email');
const db = new DatabaseSync(path.join(__dirname,'storage','users.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash BLOB NOT NULL, salt BLOB NOT NULL, created_at TEXT NOT NULL, state TEXT NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);`);
// Additive migration: preserves all existing users and progress.
if(!db.prepare('PRAGMA table_info(users)').all().some(c=>c.name==='locked'))db.exec('ALTER TABLE users ADD COLUMN locked INTEGER NOT NULL DEFAULT 0');
const derive=(password,salt)=>crypto.scryptSync(password,salt,64,{N:16384,r:8,p:1});
function register(email,password){email=normalizeEmail(email);if(!email)throw Error('Email không hợp lệ');if(typeof password!=='string'||password.length<12||password.length>128)throw Error('Mật khẩu cần 12–128 ký tự');const salt=crypto.randomBytes(32),id=crypto.randomUUID();db.prepare('INSERT INTO users(id,email,password_hash,salt,created_at) VALUES (?,?,?,?,?)').run(id,email,derive(password,salt),salt,new Date().toISOString());return {id,email};}
const dummySalt=Buffer.alloc(32,91),dummyHash=derive('random-password',dummySalt);
function login(email,password){email=normalizeEmail(email);if(!email)throw Error('Email không hợp lệ');if(typeof password!=='string'||password.length<12||password.length>128)return null;const user=db.prepare('SELECT * FROM users WHERE email=?').get(email);const hash=derive(password,user?.salt||dummySalt);const expected=user?.password_hash||dummyHash;if(!crypto.timingSafeEqual(hash,expected)||!user||user.locked)return null;return {id:user.id,email:user.email};}
function createSession(user){db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());const token=crypto.randomBytes(32).toString('base64url');db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES (?,?,?)').run(crypto.createHash('sha256').update(token).digest('hex'),user.id,Date.now()+7*86400000);return token;}
const tokenHash=token=>crypto.createHash('sha256').update(token).digest('hex');
function currentUser(token){if(!token)return null;return db.prepare('SELECT users.id,users.email,users.state FROM users JOIN sessions ON sessions.user_id=users.id WHERE sessions.token_hash=? AND sessions.expires_at>? AND users.locked=0').get(tokenHash(token),Date.now())||null;}
function logout(token){if(token)db.prepare('DELETE FROM sessions WHERE token_hash=?').run(tokenHash(token));}
function readState(id){return JSON.parse(db.prepare('SELECT state FROM users WHERE id=?').get(id)?.state||'{}');}
function saveState(id,value){db.prepare('UPDATE users SET state=? WHERE id=?').run(JSON.stringify(value),id);}
function summarizeUser(row){let s={};try{s=JSON.parse(row.state)||{};}catch{}const number=v=>typeof v==='number'&&Number.isFinite(v)?v:null;const string=v=>typeof v==='string'?v.slice(0,160):'';const attempts=Array.isArray(s.attempts)?s.attempts.slice(0,20).filter(a=>a&&typeof a==='object').map(a=>({date:string(a.date),kind:string(a.kind),correct:number(a.correct),total:number(a.total),score:number(a.score)})):[];return {id:row.id,email:row.email,createdAt:row.created_at,locked:!!row.locked,name:string(s.profile?.name),target:number(s.profile?.target),questionsDone:number(s.questionsDone),lastScore:number(s.lastScore),streak:number(s.streak),lastActivityDate:string(s.lastActivityDate),attempts};}
function userCounts(){const x=db.prepare('SELECT COUNT(*) AS total, COALESCE(SUM(locked),0) AS locked FROM users').get();return {total:x.total,locked:x.locked};}
function listUsers(query,status,page){const term='%'+String(query||'').slice(0,254)+'%';const where="WHERE email LIKE ? AND (?='all' OR locked=?)";const params=[term,status,status==='locked'?1:0];const total=db.prepare('SELECT COUNT(*) AS n FROM users '+where).get(...params).n;const rows=db.prepare('SELECT id,email,created_at,locked,state FROM users '+where+' ORDER BY created_at DESC,id LIMIT 50 OFFSET ?').all(...params,(page-1)*50);return {items:rows.map(r=>{const {attempts,...summary}=summarizeUser(r);return summary;}),total,page,pageSize:50,counts:userCounts()};}
function getUser(id){const r=db.prepare('SELECT id,email,created_at,locked,state FROM users WHERE id=?').get(id);return r?summarizeUser(r):null;}
function setLocked(id,locked){if(!getUser(id))return null;db.exec('BEGIN');try{db.prepare('UPDATE users SET locked=? WHERE id=?').run(locked?1:0,id);if(locked)db.prepare('DELETE FROM sessions WHERE user_id=?').run(id);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}return getUser(id);}
function revokeUserSessions(id){if(!getUser(id))return null;return db.prepare('DELETE FROM sessions WHERE user_id=?').run(id).changes;}
db.exec("CREATE TABLE IF NOT EXISTS email_codes (email TEXT NOT NULL, purpose TEXT NOT NULL, digest BLOB NOT NULL, sent_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, tries_left INTEGER NOT NULL, PRIMARY KEY (email, purpose)); CREATE INDEX IF NOT EXISTS email_codes_expiry ON email_codes(expires_at);");

const codeSecret = crypto.randomBytes(32);
const codeDigest = (email, purpose, code) => crypto.createHmac('sha256', codeSecret)
  .update(JSON.stringify([email, purpose, code])).digest();
const findAccount = db.prepare('SELECT id, locked FROM users WHERE email=?');
const findCode = db.prepare('SELECT * FROM email_codes WHERE email=? AND purpose=?');
const removeCode = db.prepare('DELETE FROM email_codes WHERE email=? AND purpose=? AND digest=?');

function issueEmailCode(email, purpose) {
  const account = findAccount.get(email);
  const canSend = purpose === 'register' ? !account : account && !account.locked;
  if (!canSend) return null;

  const now = Date.now();
  const previous = findCode.get(email, purpose);
  if (previous && now - previous.sent_at < 60_000) return null;
  db.prepare('DELETE FROM email_codes WHERE expires_at <= ?').run(now);

  const code = String(crypto.randomInt(1_000_000)).padStart(6, '0');
  const digest = codeDigest(email, purpose, code);
  db.prepare('INSERT INTO email_codes VALUES (?, ?, ?, ?, ?, 5) ON CONFLICT(email, purpose) DO UPDATE SET digest=excluded.digest, sent_at=excluded.sent_at, expires_at=excluded.expires_at, tries_left=excluded.tries_left')
    .run(email, purpose, digest, now, now + 600_000);
  return {code, dismiss: () => removeCode.run(email, purpose, digest)};
}

function completeEmailCode(email, purpose, code, password) {
  if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
    throw Error('Mật khẩu cần 12–128 ký tự');
  }
  if (typeof code !== 'string' || !/^[0-9]{6}$/.test(code)) return false;

  db.exec('BEGIN IMMEDIATE');
  try {
    const ticket = findCode.get(email, purpose);
    let result = false;
    if (ticket && ticket.expires_at > Date.now() && ticket.tries_left > 0) {
      if (!crypto.timingSafeEqual(codeDigest(email, purpose, code), ticket.digest)) {
        db.prepare('UPDATE email_codes SET tries_left=tries_left-1 WHERE email=? AND purpose=?').run(email, purpose);
      } else {
        removeCode.run(email, purpose, ticket.digest);
        const account = findAccount.get(email);
        if (purpose === 'register' && !account) {
          result = register(email, password);
        } else if (purpose === 'reset' && account && !account.locked) {
          const salt = crypto.randomBytes(32);
          db.prepare('UPDATE users SET password_hash=?, salt=? WHERE id=?').run(derive(password, salt), salt, account.id);
          db.prepare('DELETE FROM sessions WHERE user_id=?').run(account.id);
          result = true;
        }
      }
    }
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

module.exports={register,login,createSession,currentUser,logout,readState,saveState,listUsers,getUser,setLocked,revokeUserSessions,userCounts,issueEmailCode,completeEmailCode};
