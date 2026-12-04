'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = __dirname;
const store = path.join(root, 'storage');
const media = path.join(root, 'assets');
const db = path.join(store, 'content.json');
const port = Number(process.env.PORT || 3002);
const password = process.env.ADMIN_PASSWORD;
if (!password || password.length < 12) { console.error('Set ADMIN_PASSWORD (at least 12 characters) before starting.'); process.exit(1); }
fs.mkdirSync(store,{recursive:true});
for (const dir of ['audio','images']) fs.mkdirSync(path.join(media,dir),{recursive:true});
if (!fs.existsSync(db)) fs.writeFileSync(db, JSON.stringify({sets:[],questions:[]},null,2));
const secret=crypto.randomBytes(32);
const read=()=>JSON.parse(fs.readFileSync(db,'utf8'));
function write(data){const tmp=db+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data,null,2));fs.renameSync(tmp,db);}
function reply(res,code,value){res.writeHead(code,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(value));}
function body(req,limit=22*1024*1024){return new Promise((resolve,reject)=>{let chunks=[],n=0;req.on('data',c=>{n+=c.length;if(n>limit){reject(Error('Request too large'));req.destroy();}else chunks.push(c)});req.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))}catch{reject(Error('Invalid JSON'))}});req.on('error',reject)});}
function token(){const exp=Date.now()+8*3600000;const sig=crypto.createHmac('sha256',secret).update(String(exp)).digest('hex');return `${exp}.${sig}`;}
function authorized(req){const raw=(req.headers.authorization||'').replace(/^Bearer /,'');const [exp,sig]=raw.split('.');if(!exp||!sig||Number(exp)<Date.now())return false;const expected=crypto.createHmac('sha256',secret).update(exp).digest('hex');return sig.length===expected.length&&crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(expected));}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.json':'application/json; charset=utf-8'};
function serve(req,res,url){let name=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);const full=path.resolve(root,'.'+name);if(!full.startsWith(root+path.sep)||full.startsWith(store+path.sep))return reply(res,404,{error:'Not found'});fs.readFile(full,(e,data)=>{if(e)return reply(res,404,{error:'Not found'});res.writeHead(200,{'content-type':types[path.extname(full)]||'application/octet-stream','x-content-type-options':'nosniff','cache-control':'no-cache'});res.end(data)});}
function validQuestion(q,sets){return q&&Number.isInteger(q.part)&&q.part>=1&&q.part<=7&&typeof q.question==='string'&&q.question.trim().length>0&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(v=>typeof v==='string'&&v.trim())&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4&&sets.some(s=>s.id===q.setId);}
const safeText=v=>typeof v==='string'?v.trim().slice(0,10000):'';
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/api/content'&&req.method==='GET'){const d=read();return reply(res,200,{sets:d.sets.filter(s=>s.published),questions:d.questions.filter(q=>d.sets.some(s=>s.id===q.setId&&s.published))});}
 if(url.pathname==='/api/admin/login'&&req.method==='POST'){const b=await body(req,1024);const a=Buffer.from(String(b.password||'')),c=Buffer.from(password);if(a.length===c.length&&crypto.timingSafeEqual(a,c))return reply(res,200,{token:token()});return reply(res,401,{error:'Sai mật khẩu'});}
 if(!url.pathname.startsWith('/api/'))return serve(req,res,url);
 if(!url.pathname.startsWith('/api/admin/')||!authorized(req))return reply(res,401,{error:'Cần đăng nhập quản trị'});
 const d=read();
 if(url.pathname==='/api/admin/content'&&req.method==='GET')return reply(res,200,d);
 if(url.pathname==='/api/admin/sets'&&req.method==='POST'){const b=await body(req,2048);if(!safeText(b.title))return reply(res,400,{error:'Cần tên bộ đề'});const set={id:crypto.randomUUID(),title:safeText(b.title).slice(0,120),level:safeText(b.level).slice(0,50),published:false,createdAt:new Date().toISOString()};d.sets.push(set);write(d);return reply(res,201,set);}
 let match=url.pathname.match(/^\/api\/admin\/sets\/([a-f0-9-]+)$/);
 if(match&&req.method==='PATCH'){const s=d.sets.find(x=>x.id===match[1]);if(!s)return reply(res,404,{error:'Không thấy bộ đề'});const b=await body(req,2048);if(typeof b.title==='string'&&b.title.trim())s.title=safeText(b.title).slice(0,120);if(typeof b.published==='boolean')s.published=b.published;write(d);return reply(res,200,s);}
 if(match&&req.method==='DELETE'){d.sets=d.sets.filter(x=>x.id!==match[1]);d.questions=d.questions.filter(q=>q.setId!==match[1]);write(d);return reply(res,200,{ok:true});}
 if(url.pathname==='/api/admin/questions'&&req.method==='POST'){const b=await body(req,128*1024);if(!validQuestion(b,d.sets))return reply(res,400,{error:'Câu hỏi/đáp án/Part hoặc bộ đề chưa hợp lệ'});const q={id:crypto.randomInt(100000000,999999999),setId:b.setId,part:b.part,question:safeText(b.question),options:b.options.map(safeText),answer:b.answer,explanation:safeText(b.explanation),transcript:safeText(b.transcript),passage:safeText(b.passage),image:safeText(b.image),audio:safeText(b.audio)};d.questions.push(q);write(d);return reply(res,201,q);}
 match=url.pathname.match(/^\/api\/admin\/questions\/(\d+)$/);
 if(match&&req.method==='DELETE'){d.questions=d.questions.filter(q=>q.id!==Number(match[1]));write(d);return reply(res,200,{ok:true});}
 if(url.pathname==='/api/admin/import'&&req.method==='POST'){const b=await body(req,5*1024*1024);if(!Array.isArray(b.questions)||b.questions.length>500||!b.questions.every(q=>validQuestion({...q,setId:b.setId},d.sets)))return reply(res,400,{error:'JSON phải là mảng tối đa 500 câu đúng cấu trúc, bộ đề phải tồn tại'});for(const x of b.questions)d.questions.push({id:crypto.randomInt(100000000,999999999),setId:b.setId,part:x.part,question:safeText(x.question),options:x.options.map(safeText),answer:x.answer,explanation:safeText(x.explanation),transcript:safeText(x.transcript),passage:safeText(x.passage),image:safeText(x.image),audio:safeText(x.audio)});write(d);return reply(res,200,{added:b.questions.length});}
 if(url.pathname==='/api/admin/upload'&&req.method==='POST'){const b=await body(req);const ext=path.extname(String(b.name||'')).toLowerCase();const isImg=['.jpg','.jpeg','.png','.webp'].includes(ext),isAudio=['.mp3','.ogg','.wav'].includes(ext);if(!isImg&&!isAudio)return reply(res,400,{error:'Chỉ nhận jpg/png/webp/mp3/ogg/wav'});const bytes=Buffer.from(String(b.base64||''),'base64');const magic=bytes.subarray(0,16);const imageOk=ext==='.png'?magic.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')):ext==='.jpg'||ext==='.jpeg'?magic.subarray(0,3).equals(Buffer.from('ffd8ff','hex')):ext==='.webp'?magic.toString('ascii',0,4)==='RIFF'&&magic.toString('ascii',8,12)==='WEBP':true;const audioOk=ext==='.mp3'?magic.toString('ascii',0,3)==='ID3'||(magic[0]===255&&(magic[1]&224)===224):ext==='.wav'?magic.toString('ascii',0,4)==='RIFF'&&magic.toString('ascii',8,12)==='WAVE':ext==='.ogg'?magic.toString('ascii',0,4)==='OggS':true;if(!bytes.length||!imageOk||!audioOk||bytes.length>15*1024*1024)return reply(res,400,{error:'File tối đa 15 MB'});const kind=isImg?'images':'audio';const filename=crypto.randomUUID()+ext;const relative=`assets/${kind}/${filename}`;fs.writeFileSync(path.join(root,relative),bytes,{flag:'wx'});return reply(res,201,{path:relative});}
 return reply(res,404,{error:'Không thấy API'});
 }catch(e){if(!res.headersSent)reply(res,400,{error:e.message||'Có lỗi xảy ra'});}});
server.listen(port,'127.0.0.1',()=>console.log(`MinhtuanHanToeic: http://localhost:${port} | Admin: http://localhost:${port}/admin.html`));
