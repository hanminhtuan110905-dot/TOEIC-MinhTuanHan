'use strict';
const { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto');
const path = require('node:path');
const db = new DatabaseSync(path.join(__dirname,'storage','users.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash BLOB NOT NULL, salt BLOB NOT NULL, created_at TEXT NOT NULL, state TEXT NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);`);
const derive=(password,salt)=>crypto.scryptSync(password,salt,64,{N:16384,r:8,p:1});
const normalEmail=email=>String(email||'').trim().toLowerCase();
function register(email,password){email=normalEmail(email);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)throw Error('Email không hợp lệ');if(typeof password!=='string'||password.length<12||password.length>128)throw Error('Mật khẩu cần 12–128 ký tự');const salt=crypto.randomBytes(32),id=crypto.randomUUID();db.prepare('INSERT INTO users(id,email,password_hash,salt,created_at) VALUES (?,?,?,?,?)').run(id,email,derive(password,salt),salt,new Date().toISOString());return {id,email};}
const dummySalt=Buffer.alloc(32,91),dummyHash=derive('random-password',dummySalt);
function login(email,password){const user=db.prepare('SELECT * FROM users WHERE email=?').get(normalEmail(email));const hash=derive(String(password||''),user?.salt||dummySalt);const expected=user?.password_hash||dummyHash;if(!crypto.timingSafeEqual(hash,expected)||!user)return null;return {id:user.id,email:user.email};}
function createSession(user){db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());const token=crypto.randomBytes(32).toString('base64url');db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES (?,?,?)').run(crypto.createHash('sha256').update(token).digest('hex'),user.id,Date.now()+7*86400000);return token;}
const tokenHash=token=>crypto.createHash('sha256').update(token).digest('hex');
function currentUser(token){if(!token)return null;return db.prepare('SELECT users.id,users.email,users.state FROM users JOIN sessions ON sessions.user_id=users.id WHERE sessions.token_hash=? AND sessions.expires_at>?').get(tokenHash(token),Date.now())||null;}
function logout(token){if(token)db.prepare('DELETE FROM sessions WHERE token_hash=?').run(tokenHash(token));}
function readState(id){return JSON.parse(db.prepare('SELECT state FROM users WHERE id=?').get(id)?.state||'{}');}
function saveState(id,value){db.prepare('UPDATE users SET state=? WHERE id=?').run(JSON.stringify(value),id);}
module.exports={register,login,createSession,currentUser,logout,readState,saveState};
