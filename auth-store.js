'use strict';
const { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto');
const path = require('node:path');
const normalizeEmail = require('./js/auth-email');
const dataDir = require('./storage-path');
const sessionSeconds = 7 * 24 * 60 * 60;
const db = new DatabaseSync(path.join(dataDir,'users.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash BLOB NOT NULL, salt BLOB NOT NULL, created_at TEXT NOT NULL, state TEXT NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);`);
// Additive migration: preserves all existing users and progress.
if(!db.prepare('PRAGMA table_info(users)').all().some(c=>c.name==='locked'))db.exec('ALTER TABLE users ADD COLUMN locked INTEGER NOT NULL DEFAULT 0');
const derive=(password,salt)=>crypto.scryptSync(password,salt,64,{N:16384,r:8,p:1});
function register(email,password) {
  email=normalizeEmail(email);
  if(!email)throw Object.assign(Error('Email không hợp lệ'),{status:400});
  if(typeof password!=='string'||password.length<12||password.length>128){
    throw Object.assign(Error('Mật khẩu cần 12–128 ký tự'),{status:400});
  }
  const salt=crypto.randomBytes(32), id=crypto.randomUUID();
  try {
    db.prepare('INSERT INTO users(id,email,password_hash,salt,created_at) VALUES (?,?,?,?,?)')
      .run(id,email,derive(password,salt),salt,new Date().toISOString());
  } catch(error) {
    if(error.errcode===2067)throw Object.assign(Error('Email đã được sử dụng'),{status:400});
    throw error;
  }
  return {id,email};
}
const dummySalt=Buffer.alloc(32,91),dummyHash=derive('random-password',dummySalt);
function login(email,password){email=normalizeEmail(email);if(!email)throw Object.assign(Error('Email không hợp lệ'),{status:400});if(typeof password!=='string'||password.length<12||password.length>128)return null;const user=db.prepare('SELECT * FROM users WHERE email=?').get(email);const hash=derive(password,user?.salt||dummySalt);const expected=user?.password_hash||dummyHash;if(!crypto.timingSafeEqual(hash,expected)||!user||user.locked)return null;return {id:user.id,email:user.email};}
function createSession(user){db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());const token=crypto.randomBytes(32).toString('base64url');db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES (?,?,?)').run(crypto.createHash('sha256').update(token).digest('hex'),user.id,Date.now()+sessionSeconds*1000);return token;}
const tokenHash=token=>crypto.createHash('sha256').update(token).digest('hex');
function currentUser(token){if(typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))return null;return db.prepare('SELECT users.id,users.email FROM users JOIN sessions ON sessions.user_id=users.id WHERE sessions.token_hash=? AND sessions.expires_at>? AND users.locked=0').get(tokenHash(token),Date.now())||null;}
function logout(token){if(token)db.prepare('DELETE FROM sessions WHERE token_hash=?').run(tokenHash(token));}
function readState(id){return JSON.parse(db.prepare('SELECT state FROM users WHERE id=?').get(id)?.state||'{}');}
function saveState(id,value){db.prepare('UPDATE users SET state=? WHERE id=?').run(JSON.stringify(value),id);}
function summarizeUser(row){let s={};try{s=JSON.parse(row.state)||{};}catch{}const number=v=>typeof v==='number'&&Number.isFinite(v)?v:null;const string=v=>typeof v==='string'?v.slice(0,160):'';const attempts=Array.isArray(s.attempts)?s.attempts.slice(0,20).filter(a=>a&&typeof a==='object').map(a=>({date:string(a.date),kind:string(a.kind),correct:number(a.correct),total:number(a.total),score:number(a.score)})):[];return {id:row.id,email:row.email,createdAt:row.created_at,locked:!!row.locked,name:string(s.profile?.name),target:number(s.profile?.target),questionsDone:number(s.questionsDone),lastScore:number(s.lastScore),streak:number(s.streak),lastActivityDate:string(s.lastActivityDate),attempts};}
function userCounts(){const x=db.prepare('SELECT COUNT(*) AS total, COALESCE(SUM(locked),0) AS locked FROM users').get();return {total:x.total,locked:x.locked};}
function listUsers(query,status,page){const term='%'+String(query||'').slice(0,254)+'%';const where="WHERE email LIKE ? AND (?='all' OR locked=?)";const params=[term,status,status==='locked'?1:0];const total=db.prepare('SELECT COUNT(*) AS n FROM users '+where).get(...params).n;const rows=db.prepare('SELECT id,email,created_at,locked,state FROM users '+where+' ORDER BY created_at DESC,id LIMIT 50 OFFSET ?').all(...params,(page-1)*50);return {items:rows.map(r=>{const {attempts,...summary}=summarizeUser(r);return summary;}),total,page,pageSize:50,counts:userCounts()};}
function getUser(id){const r=db.prepare('SELECT id,email,created_at,locked,state FROM users WHERE id=?').get(id);return r?summarizeUser(r):null;}
function setLocked(id,locked){if(!getUser(id))return null;db.exec('BEGIN');try{db.prepare('UPDATE users SET locked=? WHERE id=?').run(locked?1:0,id);if(locked)db.prepare('DELETE FROM sessions WHERE user_id=?').run(id);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}return getUser(id);}
function revokeUserSessions(id){if(!getUser(id))return null;return db.prepare('DELETE FROM sessions WHERE user_id=?').run(id).changes;}
module.exports={register,login,createSession,currentUser,logout,readState,saveState,listUsers,getUser,setLocked,revokeUserSessions,userCounts,sessionSeconds};
