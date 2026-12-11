'use strict';
const {DatabaseSync}=require('node:sqlite');
const crypto=require('node:crypto');
const path=require('node:path');
const fs=require('node:fs');
const R=require('./js/reading-rules');
const uid=()=>crypto.randomUUID();
function createStore(filename,{seed=[],batch=false,seedStarter=false,clock=Date.now,rand=Math.random}={}){
 const db=new DatabaseSync(filename);
 db.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS reading_units(id TEXT PRIMARY KEY, fingerprint TEXT NOT NULL UNIQUE, status TEXT NOT NULL CHECK(status IN ('draft','published','archived')), payload TEXT NOT NULL, updated INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS reading_sets(id TEXT PRIMARY KEY,title TEXT NOT NULL,status TEXT NOT NULL,payload TEXT NOT NULL,updated INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS reading_attempts(id TEXT PRIMARY KEY,user_id TEXT NOT NULL,status TEXT NOT NULL,payload TEXT NOT NULL,updated INTEGER NOT NULL); CREATE INDEX IF NOT EXISTS reading_attempt_owner ON reading_attempts(user_id,updated DESC); CREATE INDEX IF NOT EXISTS reading_unit_status ON reading_units(status); CREATE TABLE IF NOT EXISTS reading_meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);");
 const parse=JSON.parse;
 // Hide the retired Starter set without deleting attempts or their snapshots.
 const retired=db.prepare("SELECT id,payload FROM reading_sets WHERE title='Reading Starter 01 · Đề tự biên soạn'").all();
 const retiredSetIds=new Set(retired.map(r=>r.id));
 const retiredUnitIds=new Set(retired.flatMap(r=>parse(r.payload).unitIds||[]));
 const batchUnits=[],batchSets=[],batchUnitMap=new Map(),batchSetMap=new Map();
 const stableId=s=>{const h=crypto.createHash('sha256').update(s).digest('hex');return h.slice(0,8)+'-'+h.slice(8,12)+'-4'+h.slice(13,16)+'-8'+h.slice(17,20)+'-'+h.slice(20,32);};
 const transaction=fn=>{db.exec('BEGIN IMMEDIATE');try{const out=fn();db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}};
 const unit=r=>r?{...parse(r.payload),id:r.id,status:r.status,updated:r.updated}:null;
 const allUnits=(status)=>[...(status?db.prepare('SELECT * FROM reading_units WHERE status=? ORDER BY updated DESC,id').all(status):db.prepare('SELECT * FROM reading_units ORDER BY updated DESC,id').all()).filter(r=>!retiredUnitIds.has(r.id)).map(unit),...batchUnits.filter(u=>!status||u.status===status)];
 const getUnit=id=>batchUnitMap.get(id)||unit(db.prepare('SELECT * FROM reading_units WHERE id=?').get(id));
 const setFrom=r=>r?{...parse(r.payload),id:r.id,title:r.title,status:r.status,updated:r.updated}:null;
 const allSets=()=>[...db.prepare('SELECT * FROM reading_sets ORDER BY updated DESC,id').all().filter(r=>!retiredSetIds.has(r.id)&&!(parse(r.payload).unitIds||[]).some(id=>retiredUnitIds.has(id))).map(setFrom),...batchSets];
 const getSet=id=>batchSetMap.get(id)||setFrom(db.prepare('SELECT * FROM reading_sets WHERE id=?').get(id));
 function insertUnit(u,status){const id=uid();db.prepare('INSERT INTO reading_units(id,fingerprint,status,payload,updated) VALUES(?,?,?,?,?)').run(id,R.fingerprint(u),status,JSON.stringify(u),clock());return {...u,id,status};}
 function insertSet(title,units,kind,status,meta={}){const id=uid(),payload={kind,unitIds:units.map(u=>u.id),...meta};db.prepare('INSERT INTO reading_sets(id,title,status,payload,updated) VALUES(?,?,?,?,?)').run(id,title,status,JSON.stringify(payload),clock());return getSet(id);}
 if(!db.prepare('SELECT value FROM reading_meta WHERE key=?').get('seed-v1')){
  transaction(()=>{if(!db.prepare('SELECT value FROM reading_meta WHERE key=?').get('seed-v1')){
   const validated=seed.map(R.validate);if(validated.length&&(!R.fullOK(validated)||new Set(validated.map(R.fingerprint)).size!==validated.length))R.fail('Đề mẫu Reading không hợp lệ');
   if(seedStarter&&validated.length&&allUnits().length===0){const rows=validated.map(u=>insertUnit(u,'published'));insertSet('Reading Starter 01 · Đề tự biên soạn',rows,'full','published');}
   db.prepare('INSERT INTO reading_meta(key,value) VALUES(?,?)').run('seed-v1','1');
  }});
 }
 // Keep the reviewed content as a read-only overlay. Existing SQLite rows and
 // learner progress are untouched on startup; attempts still use the normal DB.
 const batchDir=path.join(__dirname,'data','reading-batch');
 if(batch&&fs.existsSync(batchDir)){
  const rows=fs.readdirSync(batchDir).filter(f=>/^\d+\.json$/.test(f)).sort().flatMap(f=>require(path.join(batchDir,f))).map(R.validate);
  if(new Set(rows.map(R.fingerprint)).size!==rows.length)R.fail('Lô Reading có nhóm trùng nhau');
   const grouped=new Map();
   for(const u of rows){const fp=R.fingerprint(u);let found=db.prepare('SELECT id FROM reading_units WHERE fingerprint=?').get(fp);if(found&&retiredUnitIds.has(found.id))found=null;const item=found?getUnit(found.id):{...u,id:stableId('reading-unit:'+fp),status:'published',updated:0};
    if(!found){batchUnits.push(item);batchUnitMap.set(item.id,item);}
    const k=JSON.stringify([u.book,u.test,u.part]);if(!grouped.has(k))grouped.set(k,[]);grouped.get(k).push(item);
   }
   const seen=new Map();
   for(const [k,items] of grouped){const [book,test,part]=JSON.parse(k),limit=part===5?30:part===6?16:54;let current=[],n=0;
    const emit=()=>{if(!current.length)return;const number=(seen.get(k)||0)+1;seen.set(k,number);const suffix=items.length>limit?' · Bài '+String(number).padStart(2,'0'):'';const s={id:stableId('reading-set:'+k+':'+number),title:book+' · '+test+' · Part '+part+suffix,status:'published',kind:'part',unitIds:current.map(u=>u.id),book,test,part,updated:0};batchSets.push(s);batchSetMap.set(s.id,s);current=[];n=0;};
    for(const item of items){if(n+item.questions.length>limit)emit();current.push(item);n+=item.questions.length;}emit();
   }
   const xanh=rows.filter(u=>u.book==='Xanh Cam'&&u.test==='Test 01');
   if(R.fullOK(xanh)){const s={id:stableId('reading-set:xanh-cam:test-01:full'),title:'Xanh Cam · Test 01 · Đề Reading',status:'published',kind:'full',unitIds:xanh.map(u=>{const fp=R.fingerprint(u);return db.prepare('SELECT id FROM reading_units WHERE fingerprint=?').get(fp)?.id||stableId('reading-unit:'+fp)}),book:'Xanh Cam',test:'Test 01',updated:0};batchSets.push(s);batchSetMap.set(s.id,s);}
 }
 function matchUnits(u,filter){return (!filter.part||u.part===Number(filter.part))&&(!filter.status||u.status===filter.status)&&(!filter.topic||u.topic===filter.topic)&&(!filter.level||u.level===filter.level)&&(!filter.q||R.norm([u.id,u.title,u.topic,u.source,...u.documents.map(d=>d.text),...u.questions.map(q=>q.question)].join(' ')).includes(R.norm(filter.q)));}
 function brief(u){return {id:u.id,part:u.part,title:u.title,topic:u.topic,level:u.level,source:u.source,book:u.book,test:u.test,status:u.status,documentCount:u.documents.length,count:u.questions.length,updated:u.updated};}
 function adminList(filter={}){
  const all=allUnits(),list=all.filter(u=>matchUnits(u,filter));
  const page=Math.max(1,Math.min(100000,Math.floor(Number(filter.page)||1))),size=25;
  return {items:list.slice((page-1)*size,page*size).map(brief),total:list.length,page,size,counts:R.totals(all.filter(u=>u.status==='published')),drafts:all.filter(u=>u.status==='draft').length,archived:all.filter(u=>u.status==='archived').length,topics:R.topics,levels:R.levels,sets:allSets().map(setBrief)};
 }
 function planImport(rows){
  if(!Array.isArray(rows)||rows.length<1||rows.length>500)R.fail('Tệp cần 1–500 nhóm câu');
  const known=new Set([...db.prepare('SELECT fingerprint FROM reading_units').all().map(r=>r.fingerprint),...batchUnits.map(R.fingerprint)]),added=[],duplicates=[];
  for(let i=0;i<rows.length;i++){let u;try{u=R.validate(rows[i]);}catch(e){R.fail('Nhóm '+(i+1)+': '+e.message);}const k=R.fingerprint(u);if(known.has(k)){duplicates.push(u.title);continue;}known.add(k);added.push(u);}
  const summary={input:rows.length,added:added.length,duplicate:duplicates.length,questions:added.reduce((s,u)=>s+u.questions.length,0),examples:added.slice(0,5).map(u=>u.title),duplicateExamples:duplicates.slice(0,5)};
  return {added,summary,token:crypto.createHash('sha256').update(JSON.stringify({added,summary})).digest('hex')};
 }
 function importRows(rows,preview,token){
  if(typeof preview!=='boolean')R.fail('Cần xác định xem trước');
  if(preview){const p=planImport(rows);return {...p.summary,token:p.token};}
  return transaction(()=>{const p=planImport(rows);if(token!==p.token)R.fail('Dữ liệu đã thay đổi, hãy xem trước lại',409);for(const u of p.added)insertUnit(u,'draft');return p.summary;});
 }
 function saveUnit(id,raw){
  if(id&&batchUnitMap.has(id))R.fail('Nhóm dữ liệu đi kèm chỉ đọc',409);
  return transaction(()=>{const u=R.validate(raw),k=R.fingerprint(u);const existing=db.prepare('SELECT id FROM reading_units WHERE fingerprint=?').get(k);if((existing&&existing.id!==id)||batchUnits.some(x=>R.fingerprint(x)===k))R.fail('Nhóm câu đã có trong ngân hàng',409);
   if(!id)return insertUnit(u,'draft');const old=getUnit(id);if(!old)R.fail('Không tìm thấy nhóm',404);if(old.status==='published')R.fail('Chuyển nhóm về nháp trước khi sửa',409);
   db.prepare('UPDATE reading_units SET payload=?,fingerprint=?,updated=? WHERE id=?').run(JSON.stringify(u),k,clock(),id);return getUnit(id);
  });
 }
 function changeStatus(id,status){if(batchUnitMap.has(id))R.fail('Nhóm dữ liệu đi kèm chỉ đọc',409);if(!['draft','published','archived'].includes(status))R.fail('Trạng thái không hợp lệ');return transaction(()=>{const u=getUnit(id);if(!u)R.fail('Không tìm thấy nhóm',404);if(status==='published')R.validate(u);db.prepare('UPDATE reading_units SET status=?,updated=? WHERE id=?').run(status,clock(),id);return getUnit(id);});}
 function setUnits(s){const ids=s.unitIds;if(!Array.isArray(ids)||new Set(ids).size!==ids.length||ids.some(id=>retiredUnitIds.has(id)))return null;const units=ids.map(getUnit);if(units.some(u=>!u||u.status!=='published'))return null;return units;}
 function setBrief(s){const units=setUnits(s);return {...s,available:!!units&&(s.kind==='full'?R.fullOK(units):units.length>0&&new Set(units.map(u=>u.part)).size===1),counts:units?R.totals(units):null};}
 function createSet(config){
  const title=R.txt(config.title,160);if(!title)R.fail('Nhập tên đề');const kind=config.kind;if(!['full','part'].includes(kind))R.fail('Loại đề không hợp lệ');
  return transaction(()=>{
   let units;if(Array.isArray(config.unitIds)&&config.unitIds.length){if(config.unitIds.length>100||new Set(config.unitIds).size!==config.unitIds.length)R.fail('ID nhóm trùng hoặc quá nhiều');units=config.unitIds.map(getUnit);if(units.some(u=>!u||u.status!=='published'))R.fail('Chỉ chọn nhóm đã xuất bản');}
   else units=R.select(allUnits('published'),{...config,mode:'exam',full:kind==='full'},rand);
   const totals=R.totals(units);
   if(kind==='full'&&!R.fullOK(units)||kind==='part'&&(new Set(units.map(u=>u.part)).size!==1||units.reduce((s,u)=>s+u.questions.length,0)>R.counts[units[0].part]))R.fail('Đề không đúng cấu trúc');
   units=units.slice().sort((a,b)=>a.part-b.part||a.documents.length-b.documents.length);
   return setBrief(insertSet(title,units,kind,'draft'));
  });
 }
 function changeSet(id,status){if(!['draft','published','archived'].includes(status))R.fail('Trạng thái đề không hợp lệ');return transaction(()=>{const s=getSet(id);if(!s)R.fail('Không tìm thấy đề',404);if(status==='published'&&!setBrief(s).available)R.fail('Đề có nhóm chưa xuất bản hoặc sai cấu trúc');db.prepare('UPDATE reading_sets SET status=?,updated=? WHERE id=?').run(status,clock(),id);return setBrief(getSet(id));});}
 function readAttempt(row){return row?parse(row.payload):null;}
 function saveAttempt(a){db.prepare('UPDATE reading_attempts SET status=?,payload=?,updated=? WHERE id=? AND user_id=?').run(a.status,JSON.stringify(a),clock(),a.id,a.userId);}
 function owned(userId,id){const a=readAttempt(db.prepare('SELECT payload FROM reading_attempts WHERE id=? AND user_id=?').get(id,userId));if(!a)R.fail('Không tìm thấy bài làm',404);if(R.expire(a,clock()))saveAttempt(a);return a;}
 function active(userId){const rows=db.prepare("SELECT payload FROM reading_attempts WHERE user_id=? AND status='active' ORDER BY updated DESC").all(userId);for(const r of rows){const a=readAttempt(r);if(R.expire(a,clock()))saveAttempt(a);else return a;}return null;}
 function options(config){const units=allUnits('published').filter(u=>matchUnits(u,config));const part=Number(config.part);if(![5,6,7].includes(part))R.fail('Chọn Part');const possible=Array(R.counts[part]+1).fill(false);possible[0]=true;for(const u of units.filter(u=>u.part===part)){const n=u.questions.length;for(let i=possible.length-1;i>=n;i--)if(possible[i-n])possible[i]=true;}return {counts:possible.flatMap((v,i)=>v&&i?[i]:[]),total:units.filter(u=>u.part===part).reduce((s,u)=>s+u.questions.length,0)};}
 function summary(userId){const units=allUnits('published'),a=active(userId),history=db.prepare("SELECT payload FROM reading_attempts WHERE user_id=? AND status='submitted' ORDER BY updated DESC").all(userId).map(readAttempt);const metrics={attempts:history.length,questions:0,correct:0};for(const x of history){const r=R.result(x);metrics.questions+=r.total;metrics.correct+=r.correct;}const filters={};for(const p of [5,6,7])filters[p]={topics:[...new Set(units.filter(u=>u.part===p).map(u=>u.topic))].sort(),levels:[...new Set(units.filter(u=>u.part===p).map(u=>u.level))]};return {counts:R.totals(units),fullReady:!!R.buildFull(units,()=>.5),filters,sets:allSets().filter(s=>s.status==='published').map(setBrief).filter(s=>s.available),active:a?{id:a.id,title:a.title,mode:a.mode,answered:Object.keys(a.answers).length,total:R.flat(a.units).length}:null,metrics};}
 function start(userId,c){
  return transaction(()=>{if(active(userId))R.fail('Đang có bài chưa nộp. Tiếp tục hoặc bỏ bài đó trước.',409);
   let units,title,full=false;if(c.setId){if(retiredSetIds.has(c.setId))R.fail('Đề đã ngừng sử dụng',404);const s=getSet(c.setId);if(!s||s.status!=='published'||!setBrief(s).available)R.fail('Đề chưa khả dụng',404);units=setUnits(s);full=s.kind==='full';title=s.title;if(!['exam','practice'].includes(c.mode)||full&&c.mode!=='exam')R.fail('Chế độ không hợp lệ');}
   else{units=R.select(allUnits('published'),c,rand);full=!!c.full;title=full?'Reading · Đề ngẫu nhiên':'Part '+c.part+' · '+(c.topic||'Luyện tổng hợp');}
   const now=clock(),n=units.reduce((s,u)=>s+u.questions.length,0),minutes=full?75:Math.max(1,Math.ceil(n*({5:.5,6:.6,7:1}[units[0].part]||.75)));
   const a={id:uid(),userId,title,mode:c.mode,...(full&&!c.setId?{randomFull:true}:{}),status:'active',startedAt:now,deadline:c.mode==='exam'?now+minutes*60000:null,submittedAt:null,units:R.snapshot(units),answers:{},flags:{},index:0};
   db.prepare('INSERT INTO reading_attempts(id,user_id,status,payload,updated) VALUES(?,?,?,?,?)').run(a.id,userId,a.status,JSON.stringify(a),now);return R.publicAttempt(a,now);
  });
 }
 function get(userId,id){return transaction(()=>R.publicAttempt(owned(userId,id),clock()));}
 function update(userId,id,b){return transaction(()=>{const a=owned(userId,id);if(a.status!=='active')return R.publicAttempt(a,clock());R.update(a,b,clock());saveAttempt(a);return R.publicAttempt(a,clock());});}
 function finish(userId,id,abandon=false){return transaction(()=>{const a=owned(userId,id);if(a.status==='active'){a.status=abandon?'abandoned':'submitted';a.submittedAt=clock();saveAttempt(a);}return R.publicAttempt(a,clock());});}
 function history(userId,page=1){active(userId);page=Math.max(1,Math.min(100000,Math.floor(Number(page)||1)));const size=20,rows=db.prepare("SELECT payload FROM reading_attempts WHERE user_id=? AND status='submitted' ORDER BY updated DESC LIMIT ? OFFSET ?").all(userId,size,(page-1)*size);return {items:rows.map(readAttempt).map(a=>({id:a.id,title:a.title,mode:a.mode,submittedAt:a.submittedAt,deadline:a.deadline,...R.result(a)})),total:Number(db.prepare("SELECT count(*) AS n FROM reading_attempts WHERE user_id=? AND status='submitted'").get(userId).n),page,size};}
 function errors(userId,page=1){active(userId);const rows=db.prepare("SELECT payload FROM reading_attempts WHERE user_id=? AND status='submitted' ORDER BY updated DESC").all(userId).map(readAttempt);const seen=new Set(),items=[];for(const a of rows){for(const q of R.flat(a.units)){if(seen.has(q.id))continue;seen.add(q.id);const picked=a.answers[q.id];if(picked===q.answer)continue;items.push({attemptId:a.id,index:q.number-1,part:q.part,question:q.question,picked:Number.isInteger(picked)?picked:null,answer:q.answer,options:q.options,explanation:q.explanation,submittedAt:a.submittedAt});}}
  page=Math.max(1,Math.min(100000,Math.floor(Number(page)||1)));const size=20;return {items:items.slice((page-1)*size,page*size),total:items.length,page,size};
 }
 function trialUnits(part){
  const set=batchSets.find(item=>item.book==='Xanh Cam'&&item.test==='Test 01'&&item.part===part);
  const units=set?setUnits(set)||[]:[];
  if(part===5)return units.slice(0,5);
  const group=units.find(unit=>unit.questions.length>=3&&unit.questions.length<=5);
  return group?[group]:[];
 }
 return {adminList,getUnit,saveUnit,changeStatus,importRows,createSet,changeSet,summary,trialUnits,options,start,get,update,finish,history,errors,close:()=>db.close()};
}
module.exports={createStore};
