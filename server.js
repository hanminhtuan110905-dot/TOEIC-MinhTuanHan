'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {pipeline} = require('node:stream/promises');
const security = require('./http-security');
const rules=require('./js/exam-rules');
const vocabRules=require('./js/vocab-rules');
const {loadPreview,withPreview,assets:previewMedia,readPreviewMedia}=require('./listening-preview');
const root = fs.realpathSync(__dirname);
const store = require('./storage-path');
const media = path.join(root, 'assets');
const db = path.join(store, 'content.json');
const port = Number(process.env.PORT || 3002);
const bindHost = process.env.TOEIC_BIND_HOST || '127.0.0.1';
const password = process.env.ADMIN_PASSWORD;
const secureCookies = process.env.COOKIE_SECURE === '1';
const publicOrigin = process.env.PUBLIC_ORIGIN ? new URL(process.env.PUBLIC_ORIGIN).origin : null;
if (process.env.NODE_ENV === 'production' && !secureCookies) {
  console.error('Set COOKIE_SECURE=1 when running in production behind HTTPS.');
  process.exit(1);
}
if (!password || password.length < 12) { console.error('Set ADMIN_PASSWORD (at least 12 characters) before starting.'); process.exit(1); }
fs.mkdirSync(store,{recursive:true});
const auth = require('./auth-store');
const readingStore=require('./reading-store').createStore(path.join(store,'reading.sqlite'),{seed:require('./reading-seed'),batch:true});
const readingRoute=require('./reading-routes');
for (const dir of ['audio','images']) fs.mkdirSync(path.join(media,dir),{recursive:true});
if (!fs.existsSync(db)) fs.writeFileSync(db, JSON.stringify({sets:[],questions:[]},null,2));
const limited=security.createLimiter();
const adminSessions=security.createAdminSessions();
const previewPaths=new Set(previewMedia);
function cookies(req){return Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=').slice(0,2)).filter(x=>x.length===2));}
function setCookie(res,key,value,maxAge){res.setHeader('Set-Cookie',key+'='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+maxAge+(secureCookies?'; Secure':''));}
function authorized(req){return adminSessions.has(cookies(req).toeic_admin);}
const read=()=>{const d=JSON.parse(fs.readFileSync(db,'utf8'));d.vocabCollections ||= [];d.vocabWords ||= [];d.groups ||= [];return d;};
const listeningPreview=loadPreview(root);
const readLearner=()=>withPreview(read(),listeningPreview);
function write(data){
  const tmp=db+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify(data,null,2));
  fs.renameSync(tmp,db);
  trialCatalog.invalidate();
}
function reply(res,code,value){res.writeHead(code,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(value));}
function body(req,limit=22*1024*1024){return security.readJson(req,limit);}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.json':'application/json; charset=utf-8'};
async function serve(req,res,url){
  if (req.method!=='GET'&&req.method!=='HEAD') return reply(res,405,{error:'Phương thức không được hỗ trợ'});
  let item;
  try { item=security.assetRequest(url.pathname); } catch { return reply(res,400,{error:'Đường dẫn không hợp lệ'}); }
  if(!item)return reply(res,404,{error:'Không tìm thấy tệp'});
  const {name,media:isMedia}=item;
  const headers={'content-type':types[path.extname(name).toLowerCase()],'cache-control':isMedia?'private, no-store':'no-cache'};
  if(isMedia){
    const admin=authorized(req);
    if(!admin&&!auth.currentUser(cookies(req).toeic_user))return reply(res,404,{error:'Không tìm thấy tệp'});
    if(previewPaths.has(name)){
      const bytes=await readPreviewMedia(root,name).catch(()=>null);
      if(!bytes)return reply(res,404,{error:'Không tìm thấy tệp'});
      res.writeHead(200,headers);
      return res.end(req.method==='HEAD'?undefined:bytes);
    }
    if(!admin){
      const d=read();
      const published=new Set(d.sets.filter(set=>set.published).map(set=>set.id));
      const inUse=d.questions.some(question=>{
        if(!published.has(question.setId))return false;
        const q=resolved(question,d);
        return q.image===name||q.audio===name;
      })||d.vocabCollections.some(collection=>collection.published&&collection.cover===name);
      if(!inUse)return reply(res,404,{error:'Không tìm thấy tệp'});
    }
  }
  const file=await security.publicFile(root,name);
  if(!file)return reply(res,404,{error:'Không tìm thấy tệp'});
  res.writeHead(200,headers);
  if(req.method==='HEAD')return res.end();
  await pipeline(fs.createReadStream(file),res);
}
function validQuestion(q,sets){return q&&Number.isInteger(q.part)&&q.part>=1&&q.part<=7&&typeof q.question==='string'&&q.question.trim().length>0&&Array.isArray(q.options)&&(q.options.length===4||(q.part===2&&q.options.length===3))&&q.options.every(v=>typeof v==='string'&&v.trim())&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length&&sets.some(s=>s.id===q.setId);}
const safeText=v=>typeof v==='string'?v.trim().slice(0,10000):'';
const isTyped=s=>['full','mini','part'].includes(s?.kind);
const resolved=(q,d)=>rules.resolve(q,d.groups);
function readiness(s,d){return rules.inspect(s,d.questions,d.groups,p=>fs.existsSync(path.join(root,p))&&fs.statSync(path.join(root,p)).isFile());}
function groupOK(q,d){return !q.groupId||d.groups.some(g=>g.id===q.groupId&&g.setId===q.setId&&g.part===q.part);}
function checkDraft(q,d){const s=d.sets.find(s=>s.id===q.setId);return !isTyped(s)||!s.published;}
function nextQuestionId(d){let id;do{id=crypto.randomInt(100000000,999999999);}while(d.questions.some(q=>q.id===id));return id;}
function questionFields(q){return {part:q.part,question:safeText(q.question),options:q.options.map(safeText),answer:q.answer,explanation:safeText(q.explanation),transcript:safeText(q.transcript),passage:safeText(q.passage),image:safeText(q.image),audio:safeText(q.audio),difficulty:safeText(q.difficulty).slice(0,50),topic:safeText(q.topic).slice(0,120),groupId:safeText(q.groupId).slice(0,64)};}
const trialCatalog=require('./trial-catalog').createTrialCatalog({
  root, readingStore, readListening:readLearner, resolveQuestion:resolved, previewMedia, readPreviewMedia
});
const server=http.createServer({headersTimeout:15_000,requestTimeout:30_000,maxHeaderSize:16_384},async(req,res)=>{try{
 security.setSecurityHeaders(res,secureCookies);
 const url=new URL(req.url,'http://localhost');
 if(!['GET','HEAD'].includes(req.method)&&!security.sameOrigin(req,secureCookies,publicOrigin))return reply(res,403,{error:'Yêu cầu khác nguồn bị từ chối'});
 const trialPart=/^\/api\/trial\/([1-7])$/.exec(url.pathname);
 if(trialPart&&(req.method==='GET'||req.method==='POST')){
   if(limited('trial:'+req.socket.remoteAddress,90,300_000))return reply(res,429,{error:'Hãy thử lại sau vài phút'});
   const part=Number(trialPart[1]), bundle=trialCatalog.get(part);
   if(!bundle.groups.length)return reply(res,404,{error:'Chưa có bài thử khả dụng cho Part này.'});
   if(req.method==='GET')return reply(res,200,trialCatalog.publicBundle(part,bundle));
   const data=await body(req,2048);
   if(data?.id!==bundle.id)return reply(res,409,{error:'Bài thử đã đổi. Hãy mở lại Part này.'});
   const questions=bundle.groups.flatMap(group=>group.questions);
   if(!Array.isArray(data.answers)||data.answers.length!==questions.length||
      !data.answers.every((a,i)=>a===null||Number.isInteger(a)&&a>=0&&a<questions[i].options.length)){
     return reply(res,400,{error:'Câu trả lời không hợp lệ.'});
   }
   return reply(res,200,{correct:questions.filter((q,i)=>q.answer===data.answers[i]).length,
    review:questions.map(q=>({answer:q.answer,explanation:q.explanation,options:q.reviewOptions}))});
 }
 const trialMedia=/^\/api\/trial\/media\/([1-4])\/([0-4])\/(audio|image)$/.exec(url.pathname);
 if(trialMedia&&req.method==='GET'){
   if(limited('trial-media:'+req.socket.remoteAddress,120,300_000))return reply(res,429,{error:'Hãy thử lại sau vài phút'});
   const media=await trialCatalog.media(Number(trialMedia[1]),Number(trialMedia[2]),trialMedia[3]);
   if(!media)return reply(res,404,{error:'Chưa có học liệu cho bài thử.'});
   res.writeHead(200,{'content-type':types[media.ext]||'application/octet-stream','x-content-type-options':'nosniff','cache-control':'private, no-store'});
   return res.end(media.bytes);
 }
 const user=auth.currentUser(cookies(req).toeic_user);
 if((url.pathname.startsWith('/api/reading/')||url.pathname.startsWith('/api/admin/reading/'))&&await readingRoute({req,res,url,user,admin:authorized(req),store:readingStore,body,reply}))return;
 if(url.pathname==='/api/auth/me'&&req.method==='GET')return reply(res,200,{user:user?{id:user.id,email:user.email}:null,state:user?auth.readState(user.id):null});
 if(url.pathname==='/api/auth/register'&&req.method==='POST'){
   if(limited('register:'+req.socket.remoteAddress,5,3600000))return reply(res,429,{error:'Thử lại sau'});
   const b=await body(req,4096);const account=auth.register(b.email,b.password);
   auth.logout(cookies(req).toeic_user);
  setCookie(res,'toeic_user',auth.createSession(account),auth.sessionSeconds);return reply(res,201,{user:account});
 }
 if(url.pathname==='/api/auth/login'&&req.method==='POST'){
   if(limited('login:'+req.socket.remoteAddress,12))return reply(res,429,{error:'Thử lại sau 15 phút'});
   const b=await body(req,4096);const account=auth.login(b.email,b.password);
   if(!account)return reply(res,401,{error:'Email hoặc mật khẩu không đúng'});
   auth.logout(cookies(req).toeic_user);
  setCookie(res,'toeic_user',auth.createSession(account),auth.sessionSeconds);return reply(res,200,{user:account,state:auth.readState(account.id)});
 }
 if(url.pathname==='/api/auth/logout'&&req.method==='POST'){auth.logout(cookies(req).toeic_user);setCookie(res,'toeic_user','',0);return reply(res,200,{ok:true});}
 if(url.pathname==='/api/user/state'&&req.method==='PUT'){
   if(!user)return reply(res,401,{error:'Cần đăng nhập'});
   const b=await body(req,2*1024*1024);if(!b||typeof b!=='object'||Array.isArray(b))return reply(res,400,{error:'Dữ liệu không hợp lệ'});
   const allowed=['profile','settings','streak','xp','questionsDone','lastScore','errors','vocabState','vocabSession','myVocab','attempts','roadmap','theoryDone','lastActivityDate','activeSession'];const clean=Object.fromEntries(allowed.filter(k=>Object.hasOwn(b,k)).map(k=>[k,b[k]]));auth.saveState(user.id,clean);return reply(res,200,{ok:true});
 }
 if(url.pathname==='/api/vocab/library'&&req.method==='GET'){
   const preview=authorized(req)&&(!user||url.searchParams.get('preview')==='1');
   if(!user&&!preview)return reply(res,401,{error:'Cần đăng nhập tài khoản học viên',code:'LOGIN_REQUIRED'});
   const d=read();
   const collections=d.vocabCollections.filter(c=>c.published||(preview&&c.masterKey==='toeic-master-v2'));
   const ids=new Set(collections.map(c=>c.id));
   const words=d.vocabWords.filter(w=>ids.has(w.collectionId));
   return reply(res,200,{access:preview?'admin-preview':'learner',collections,words,masterPublished:collections.some(c=>c.masterKey==='toeic-master-v2'&&c.published)});
 }
 if(url.pathname==='/api/content'&&req.method==='GET'){if(!user)return reply(res,401,{error:'Cần đăng nhập'});const d=readLearner();return reply(res,200,{sets:d.sets.filter(s=>s.published),questions:d.questions.filter(q=>d.sets.some(s=>s.id===q.setId&&s.published)).map(q=>resolved(q,d)).map(({answer,explanation,transcript,...q})=>q),vocabCollections:d.vocabCollections.filter(c=>c.published),vocabWords:d.vocabWords.filter(w=>d.vocabCollections.some(c=>c.id===w.collectionId&&c.published))});}
 if(url.pathname==='/api/grade'&&req.method==='POST'){if(!user)return reply(res,401,{error:'Cần đăng nhập'});
   if(limited('grade:'+req.socket.remoteAddress,60,3600000))return reply(res,429,{error:'Vượt giới hạn chấm bài'});
   const b=await body(req,48*1024);
   if(!Array.isArray(b.ids)||b.ids.length===0||b.ids.length>200||
       !b.ids.every(id=>(Number.isSafeInteger(id)&&id>0)||(typeof id==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(id)))||
       new Set(b.ids).size!==b.ids.length){
     return reply(res,400,{error:'Danh sách câu không hợp lệ'});
   }
   const d=readLearner();
   const available=new Set(d.sets.filter(set=>set.published&&set.available!==false).map(set=>set.id));
   const requested=new Set(b.ids);
   const questions=new Map(d.questions.filter(q=>requested.has(q.id)&&available.has(q.setId)).map(q=>[q.id,q]));
   if(questions.size!==requested.size)return reply(res,400,{error:'Có câu chưa được xuất bản hoặc chưa đủ học liệu'});
   return reply(res,200,{result:b.ids.map(id=>{
     const q=questions.get(id);
     return {id,answer:q.answer,explanation:q.explanation,transcript:resolved(q,d).transcript};
   })});
 }

 if(url.pathname==='/api/admin/login'&&req.method==='POST'){if(limited('admin:'+req.socket.remoteAddress,8))return reply(res,429,{error:'Thử lại sau 15 phút'});const b=await body(req,1024);const digest=value=>crypto.createHash('sha256').update(value).digest();if(typeof b.password==='string'&&crypto.timingSafeEqual(digest(b.password),digest(password))){adminSessions.revoke(cookies(req).toeic_admin);setCookie(res,'toeic_admin',adminSessions.create(),8*3600);return reply(res,200,{ok:true});}return reply(res,401,{error:'Sai mật khẩu'});}
 if(url.pathname==='/api/admin/logout'&&req.method==='POST'){adminSessions.revoke(cookies(req).toeic_admin);setCookie(res,'toeic_admin','',0);return reply(res,200,{ok:true});}
 if(!url.pathname.startsWith('/api/'))return await serve(req,res,url);
 if(!url.pathname.startsWith('/api/admin/')||!authorized(req))return reply(res,401,{error:'Cần đăng nhập quản trị'});
 if(url.pathname==='/api/admin/users'&&req.method==='GET'){const p=Number(url.searchParams.get('page')||1);const status=url.searchParams.get('status')||'all';if(!Number.isInteger(p)||p<1||p>1000000||!['all','active','locked'].includes(status))return reply(res,400,{error:'Bộ lọc không hợp lệ'});return reply(res,200,auth.listUsers(url.searchParams.get('q'),status,p));}
 if(url.pathname==='/api/admin/users'&&req.method==='POST'){const b=await body(req,4096);return reply(res,201,auth.register(b.email,b.password));}
 const userMatch=url.pathname.match(/^\/api\/admin\/users\/([a-f0-9-]+)$/);
 if(userMatch&&req.method==='GET'){const item=auth.getUser(userMatch[1]);return item?reply(res,200,item):reply(res,404,{error:'Không thấy tài khoản'});}
 if(userMatch&&req.method==='PATCH'){const b=await body(req,1024);if(typeof b.locked!=='boolean')return reply(res,400,{error:'Trạng thái không hợp lệ'});const item=auth.setLocked(userMatch[1],b.locked);return item?reply(res,200,item):reply(res,404,{error:'Không thấy tài khoản'});}
 const revokeMatch=url.pathname.match(/^\/api\/admin\/users\/([a-f0-9-]+)\/revoke$/);
 if(revokeMatch&&req.method==='POST'){const n=auth.revokeUserSessions(revokeMatch[1]);return n===null?reply(res,404,{error:'Không thấy tài khoản'}):reply(res,200,{revoked:n});}
 if(url.pathname==='/api/admin/users-summary'&&req.method==='GET')return reply(res,200,auth.userCounts());
 let d=read();
 if(url.pathname==='/api/admin/content'&&req.method==='GET')return reply(res,200,d);
 if(url.pathname==='/api/admin/vocab-revision'&&req.method==='POST'){
   const b=await body(req,12*1024*1024);d=read();
   if(typeof b.preview!=='boolean')return reply(res,400,{error:'Thiếu lựa chọn xem trước hoặc cập nhật'});
   const plan=vocabRules.planRevision(d,b.revision);
   // Preview and apply must refer to the same set of changes and original values.
   const fingerprint=crypto.createHash('sha256').update(JSON.stringify({version:plan.stats.version,updates:plan.updates.map(x=>({id:x.word.id,current:x.word,fields:x.fields})),stats:plan.stats})).digest('hex');
   if(b.preview)return reply(res,200,{...plan.stats,fingerprint});
   if(b.fingerprint!==fingerprint)return reply(res,409,{error:'Dữ liệu đã thay đổi. Hãy xem trước lại trước khi cập nhật.'});
   if(!plan.updates.length)return reply(res,200,plan.stats);
   const backupName='content-before-vocab-revision-'+Date.now()+'-'+crypto.randomUUID()+'.json';
   fs.copyFileSync(db,path.join(store,backupName),fs.constants.COPYFILE_EXCL);
   vocabRules.applyRevision(plan);write(d);
   return reply(res,200,{...plan.stats,backup:backupName});
 }
 if(url.pathname==='/api/admin/vocab-import'&&req.method==='POST'){
   const b=await body(req,12*1024*1024);d=read();
   if(typeof b.preview!=='boolean')return reply(res,400,{error:'Thiếu lựa chọn xem trước hoặc nhập'});
   const plan=vocabRules.planImport(d,b,()=>crypto.randomUUID());
   if(b.preview)return reply(res,200,plan.stats);
   const result=vocabRules.applyImport(d,plan);write(d);return reply(res,200,result);
 }
 if(url.pathname==='/api/admin/vocab-collections'&&req.method==='POST'){
   const b=await body(req,4096);if(!safeText(b.title))return reply(res,400,{error:'Cần tên bộ từ'});
   const item={id:crypto.randomUUID(),title:safeText(b.title).slice(0,120),category:safeText(b.category).slice(0,60)||'TOEIC',cover:safeText(b.cover).slice(0,250),published:false};d.vocabCollections.push(item);write(d);return reply(res,201,item);
 }
 let vocabMatch=url.pathname.match(/^\/api\/admin\/vocab-collections\/([a-f0-9-]+)$/);
 if(vocabMatch&&req.method==='PATCH'){
   const item=d.vocabCollections.find(c=>c.id===vocabMatch[1]);if(!item)return reply(res,404,{error:'Không thấy bộ từ'});const b=await body(req,4096);
   for(const k of ['title','category','cover'])if(typeof b[k]==='string')item[k]=safeText(b[k]).slice(0,k==='cover'?250:120);
   if(typeof b.published==='boolean')item.published=b.published;
   if(!item.title)return reply(res,400,{error:'Cần tên bộ từ'});write(d);return reply(res,200,item);
 }
 if(vocabMatch&&req.method==='DELETE'){d.vocabCollections=d.vocabCollections.filter(c=>c.id!==vocabMatch[1]);d.vocabWords=d.vocabWords.filter(w=>w.collectionId!==vocabMatch[1]);write(d);return reply(res,200,{ok:true});}
 if(url.pathname==='/api/admin/vocab-words'&&req.method==='POST'){
   const b=await body(req,16*1024);if(!d.vocabCollections.some(c=>c.id===b.collectionId)||!safeText(b.word)||!safeText(b.meaning))return reply(res,400,{error:'Chọn bộ từ, nhập từ và nghĩa'});
   d=read();if(!d.vocabCollections.some(c=>c.id===b.collectionId))return reply(res,404,{error:'Không thấy bộ từ'});const fields=vocabRules.wordFields(b);if(d.vocabWords.some(w=>w.collectionId===b.collectionId&&vocabRules.key(w.word)===vocabRules.key(fields.word)))return reply(res,409,{error:'Từ đã có trong bộ này'});const item={id:crypto.randomUUID(),collectionId:b.collectionId,...fields};d.vocabWords.push(item);write(d);return reply(res,201,item);
 }
 vocabMatch=url.pathname.match(/^\/api\/admin\/vocab-words\/([a-f0-9-]+)$/);
 if(vocabMatch&&req.method==='PATCH'){
   const b=await body(req,32*1024);d=read();const item=d.vocabWords.find(w=>w.id===vocabMatch[1]);if(!item)return reply(res,404,{error:'Không thấy từ'});
   const keys=['word','meaning','phonetic','ipaUk','ipaUs','ipaUkOrigin','ipaUsOrigin','type','example','exampleVi','topic','topics','parts','level','synonyms','meanings','variants','sources','reviewStatus','meaningOrigin','exampleOrigin','posOrigin','levelOrigin','topicOrigin'];
   const updates=Object.fromEntries(keys.filter(k=>Object.hasOwn(b,k)).map(k=>[k,b[k]]));
   if(Object.hasOwn(updates,'topic')&&!Object.hasOwn(updates,'topics'))updates.topics=updates.topic?[updates.topic]:[];
   const fields=vocabRules.wordFields({...item,...updates});
   if(d.vocabWords.some(w=>w.id!==item.id&&w.collectionId===item.collectionId&&vocabRules.key(w.word)===vocabRules.key(fields.word)))return reply(res,409,{error:'Từ đã có trong bộ này'});
   Object.assign(item,fields);write(d);return reply(res,200,item);
 }
 if(vocabMatch&&req.method==='DELETE'){d.vocabWords=d.vocabWords.filter(w=>w.id!==vocabMatch[1]);write(d);return reply(res,200,{ok:true});}

 if(url.pathname==='/api/admin/sets'&&req.method==='POST'){const b=await body(req,4096);d=read();if(!safeText(b.title))return reply(res,400,{error:'Cần tên bộ đề'});const set={id:crypto.randomUUID(),title:safeText(b.title).slice(0,120),level:safeText(b.level).slice(0,50),description:safeText(b.description).slice(0,1000),...(b.kind?rules.config(b):{kind:'legacy'}),published:false,createdAt:new Date().toISOString()};d.sets.push(set);write(d);return reply(res,201,set);}
 let match=url.pathname.match(/^\/api\/admin\/sets\/([a-f0-9-]+)$/);
 if(match&&req.method==='PATCH'){const b=await body(req,4096);d=read();const s=d.sets.find(x=>x.id===match[1]);if(!s)return reply(res,404,{error:'Không thấy bộ đề'});if(typeof b.title==='string'&&b.title.trim())s.title=safeText(b.title).slice(0,120);if(typeof b.level==='string')s.level=safeText(b.level).slice(0,50);if(typeof b.description==='string')s.description=safeText(b.description).slice(0,1000);if(typeof b.published==='boolean'){if(b.published&&isTyped(s)){const review=readiness(s,d);if(!review.ready)return reply(res,400,{error:'Chưa thể xuất bản: '+review.issues.slice(0,5).join(' | '),issues:review.issues});}if(b.published&&!d.questions.some(q=>q.setId===s.id))return reply(res,400,{error:'Bộ đề chưa có câu hỏi'});s.published=b.published;}write(d);return reply(res,200,s);}
 if(match&&req.method==='DELETE'){d.sets=d.sets.filter(x=>x.id!==match[1]);d.questions=d.questions.filter(q=>q.setId!==match[1]);d.groups=d.groups.filter(g=>g.setId!==match[1]);write(d);return reply(res,200,{ok:true});}
 if(url.pathname==='/api/admin/questions'&&req.method==='POST'){const b=await body(req,128*1024);d=read();if(!checkDraft(b,d))return reply(res,409,{error:'Ẩn đề trước khi chỉnh sửa nội dung'});if(!validQuestion(b,d.sets)||!groupOK(b,d))return reply(res,400,{error:'Câu hỏi/đáp án/Part hoặc bộ đề chưa hợp lệ'});const q={id:nextQuestionId(d),setId:b.setId,...questionFields(b)};d.questions.push(q);write(d);return reply(res,201,q);}
 match=url.pathname.match(/^\/api\/admin\/questions\/(\d+)$/);
 if(match&&req.method==='PATCH'){const b=await body(req,128*1024);d=read();const q=d.questions.find(q=>q.id===Number(match[1]));if(!q)return reply(res,404,{error:'Không thấy câu hỏi'});const merged={...q,...b,setId:q.setId};if(!checkDraft(q,d))return reply(res,409,{error:'Ẩn đề trước khi chỉnh sửa nội dung'});if(!validQuestion(merged,d.sets)||!groupOK(merged,d))return reply(res,400,{error:'Câu hỏi hoặc đáp án không hợp lệ'});Object.assign(q,questionFields(merged));write(d);return reply(res,200,q);}
 if(match&&req.method==='DELETE'){const q=d.questions.find(q=>q.id===Number(match[1]));if(q&&!checkDraft(q,d))return reply(res,409,{error:'Ẩn đề trước khi chỉnh sửa nội dung'});d.questions=d.questions.filter(q=>q.id!==Number(match[1]));write(d);return reply(res,200,{ok:true});}
 if(url.pathname==='/api/admin/import'&&req.method==='POST'){const b=await body(req,5*1024*1024);d=read();if(!Array.isArray(b.questions)||b.questions.length>500||!b.questions.every(q=>validQuestion({...q,setId:b.setId},d.sets)&&groupOK({...q,setId:b.setId},d)))return reply(res,400,{error:'JSON phải là mảng tối đa 500 câu đúng cấu trúc (Part 2 có thể có 3 phương án), bộ đề phải tồn tại'});if(!checkDraft({setId:b.setId},d))return reply(res,409,{error:'Ẩn đề trước khi nhập thêm câu'});for(const x of b.questions)d.questions.push({id:nextQuestionId(d),setId:b.setId,...questionFields(x)});write(d);return reply(res,200,{added:b.questions.length});}
 if(url.pathname==='/api/admin/review'&&req.method==='GET'){const s=d.sets.find(s=>s.id===url.searchParams.get('setId'));if(!s)return reply(res,404,{error:'Không thấy bộ đề'});return reply(res,200,readiness(s,d));}
 if(url.pathname==='/api/admin/groups'&&req.method==='POST'){const b=await body(req,128*1024);d=read();if(!d.sets.some(s=>s.id===b.setId)||!rules.groupSizes[b.part]||!safeText(b.title))return reply(res,400,{error:'Chọn bộ đề, Part 3/4/6/7 và tên nhóm'});if(!checkDraft(b,d))return reply(res,409,{error:'Ẩn đề trước khi sửa nhóm'});const g={id:crypto.randomUUID(),setId:b.setId,part:b.part,title:safeText(b.title).slice(0,120),audio:safeText(b.audio),image:safeText(b.image),passage:safeText(b.passage),transcript:safeText(b.transcript)};d.groups.push(g);write(d);return reply(res,201,g);}
 match=url.pathname.match(/^\/api\/admin\/groups\/([a-f0-9-]+)$/);
 if(match&&['PATCH','DELETE'].includes(req.method)){const b=req.method==='PATCH'?await body(req,128*1024):null;d=read();const g=d.groups.find(g=>g.id===match[1]);if(!g)return reply(res,404,{error:'Không thấy nhóm'});if(!checkDraft(g,d))return reply(res,409,{error:'Ẩn đề trước khi sửa nhóm'});if(req.method==='DELETE'){if(d.questions.some(q=>q.groupId===g.id))return reply(res,409,{error:'Chuyển câu hỏi khỏi nhóm trước khi xóa'});d.groups=d.groups.filter(x=>x.id!==g.id);write(d);return reply(res,200,{ok:true});}for(const k of ['title','audio','image','passage','transcript'])if(typeof b[k]==='string')g[k]=safeText(b[k]);if(!g.title)return reply(res,400,{error:'Cần tên nhóm'});write(d);return reply(res,200,g);}
 if(url.pathname==='/api/admin/media'&&req.method==='GET'){const items=[];for(const kind of ['images','audio'])for(const entry of fs.readdirSync(path.join(media,kind),{withFileTypes:true})){if(entry.isFile()&&/^[a-zA-Z0-9_.-]+$/.test(entry.name)&&types[path.extname(entry.name).toLowerCase()]){const relative='assets/'+kind+'/'+entry.name;const used=d.questions.filter(q=>q.image===relative||q.audio===relative).length+d.vocabCollections.filter(c=>c.cover===relative).length+d.groups.filter(g=>g.image===relative||g.audio===relative).length;items.push({path:relative,kind,used,bytes:fs.statSync(path.join(root,relative)).size});}}return reply(res,200,{items});}
 if(url.pathname==='/api/admin/sets/duplicate'&&req.method==='POST'){const b=await body(req,4096);d=read();const original=d.sets.find(s=>s.id===b.id);if(!original)return reply(res,404,{error:'Không thấy bộ đề'});const copy={...original,id:crypto.randomUUID(),title:(safeText(b.title)||original.title+' (bản sao)').slice(0,120),published:false,createdAt:new Date().toISOString()};const source=d.questions.filter(q=>q.setId===original.id);const groupMap=new Map();for(const g of d.groups.filter(g=>g.setId===original.id)){const id=crypto.randomUUID();groupMap.set(g.id,id);d.groups.push({...g,id,setId:copy.id});}d.sets.push(copy);for(const q of source)d.questions.push({...q,id:nextQuestionId(d),setId:copy.id,groupId:groupMap.get(q.groupId)||''});write(d);return reply(res,201,copy);}
 if(url.pathname==='/api/admin/upload'&&req.method==='POST'){const b=await body(req);if(typeof b.name!=='string'||b.name.length>255||typeof b.base64!=='string'||!b.base64.length)return reply(res,400,{error:'Cần tên và dữ liệu file hợp lệ'});const encoded=b.base64;const end=encoded.endsWith('==')?encoded.length-2:encoded.endsWith('=')?encoded.length-1:encoded.length;if(encoded.length%4!==0||/[^A-Za-z0-9+/]/.test(encoded.slice(0,end)))return reply(res,400,{error:'Dữ liệu file không hợp lệ'});const ext=path.extname(b.name).toLowerCase();const isImg=['.jpg','.jpeg','.png','.webp'].includes(ext),isAudio=['.mp3','.ogg','.wav'].includes(ext);if(!isImg&&!isAudio)return reply(res,400,{error:'Chỉ nhận jpg/png/webp/mp3/ogg/wav'});const bytes=Buffer.from(encoded,'base64');const magic=bytes.subarray(0,16);const imageOk=ext==='.png'?magic.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')):ext==='.jpg'||ext==='.jpeg'?magic.subarray(0,3).equals(Buffer.from('ffd8ff','hex')):ext==='.webp'?magic.toString('ascii',0,4)==='RIFF'&&magic.toString('ascii',8,12)==='WEBP':true;const audioOk=ext==='.mp3'?magic.toString('ascii',0,3)==='ID3'||(magic[0]===255&&(magic[1]&224)===224):ext==='.wav'?magic.toString('ascii',0,4)==='RIFF'&&magic.toString('ascii',8,12)==='WAVE':ext==='.ogg'?magic.toString('ascii',0,4)==='OggS':true;if(bytes.length>15*1024*1024)return reply(res,413,{error:'File tối đa 15 MB'});if(!bytes.length||!imageOk||!audioOk)return reply(res,400,{error:'Nội dung file không khớp định dạng'});const kind=isImg?'images':'audio';const filename=crypto.randomUUID()+ext;const relative=`assets/${kind}/${filename}`;fs.writeFileSync(path.join(root,relative),bytes,{flag:'wx'});return reply(res,201,{path:relative});}
 return reply(res,404,{error:'Không thấy API'});
 }catch(error){
  if(res.headersSent){if(!res.writableEnded)res.destroy();return;}
  if(Number.isInteger(error.status)&&error.status>=400&&error.status<500)return reply(res,error.status,{error:error.message});
  console.error('Request failed:',error.code||error.name);
  reply(res,500,{error:'Máy chủ chưa xử lý được yêu cầu'});
 }});
server.listen(port,bindHost,()=>{
  const { address, family, port: listeningPort } = server.address();
  const displayHost = address === '127.0.0.1' ? 'localhost' : family === 'IPv6' ? `[${address}]` : address;
  const baseUrl = publicOrigin || `http://${displayHost}:${listeningPort}`;
  console.log(`MinhtuanHanToeic: ${baseUrl} | Admin: ${baseUrl}/admin.html`);
});

