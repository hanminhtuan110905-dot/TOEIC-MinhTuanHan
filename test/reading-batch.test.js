'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {createStore}=require('../reading-store');
const R=require('../js/reading-rules');
const seed=require('../reading-seed');
const key=require('./fixtures/xanh-key.json');
test('reviewed Xanh Cam Test 01: original key, 97/100 and read-only catalog',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'toeic-reading-'));const file=path.join(dir,'trial.sqlite');
 try{
  let db=createStore(file,{seed});let baseline=db.summary('student');assert.equal(baseline.counts[5],30);
  const old=baseline.sets[0].id;db.close();
  db=createStore(file,{seed,batch:true});let s=db.summary('student');assert.equal(s.counts[5],1678);assert.equal(s.sets.find(x=>x.title.includes('Starter')).id,old);
  const sql=new DatabaseSync(file);assert.equal(sql.prepare('SELECT count(*) AS n FROM reading_units').get().n,seed.length);assert.equal(sql.prepare("SELECT value FROM reading_meta WHERE key='reading-batch-v1'").get(),undefined);sql.close();
  assert.equal(db.importRows([require('../data/reading-batch/00.json')[0]],true).duplicate,1);
  const full=s.sets.find(x=>x.book==='Xanh Cam'&&x.test==='Test 01'&&x.kind==='full');assert.ok(full);
  const economy=s.sets.filter(x=>x.book==='Economy Vol 1'&&x.test==='Test 01');assert.equal(economy.filter(x=>x.kind==='full').length,0);
  assert.deepEqual(economy.reduce((a,x)=>(a[x.part]=(a[x.part]||0)+x.counts[x.part],a),{}),{5:40,6:12,7:48});
  const a=db.start('student',{setId:full.id,mode:'exam'});const priv=db.getUnit(full.unitIds[0]);assert.ok(priv);
  const rows=a.units.flatMap(u=>u.questions.map(q=>({part:u.part,q})));assert.equal(rows.length,100);
  assert.deepEqual(rows.map(x=>x.q.originalNumber),Array.from({length:100},(_,i)=>101+i));
  const wrong=new Set([101,131,147]);for(const {q} of rows){const answer='ABCD'.indexOf(key[String(q.originalNumber)]);assert.equal(answer>=0,true);db.update('student',a.id,{questionId:q.id,answer:wrong.has(q.originalNumber)?(answer+1)%4:answer});}
  const result=db.finish('student',a.id);assert.equal(result.result.correct,97);assert.deepEqual(result.result.parts,{5:{correct:29,total:30},6:{correct:15,total:16},7:{correct:53,total:54}});
  assert.deepEqual(result.units.flatMap(u=>u.questions).filter(q=>result.result.errors.includes(q.id)).map(q=>q.originalNumber),[101,131,147]);
  const perfect=db.start('student',{setId:full.id,mode:'exam'});
  for(const q of perfect.units.flatMap(u=>u.questions))db.update('student',perfect.id,{questionId:q.id,answer:'ABCD'.indexOf(key[String(q.originalNumber)])});
  assert.equal(db.finish('student',perfect.id).result.correct,100);
  const part=s.sets.find(x=>x.book==='Intern'&&x.part===6);
  const practice=db.start('student',{setId:part.id,mode:'practice'});assert.equal(practice.units.flatMap(u=>u.questions).length,16);
  const first=practice.units[0].questions[0];assert.equal(Object.hasOwn(first,'answer'),false);
  const reviewed=db.update('student',practice.id,{questionId:first.id,answer:0});assert.equal(Object.hasOwn(reviewed.units[0].questions[0],'answer'),true);
  db.finish('student',practice.id);
  const intern7=s.sets.filter(x=>x.book==='Intern'&&x.part===7);
  assert.equal(intern7.reduce((n,x)=>n+x.counts[7],0),187);
  const p7=db.start('student',{setId:intern7[0].id,mode:'practice'});
  const group=p7.units[0];assert.ok(group.questions.length>=2);
  assert.equal(Object.hasOwn(group.questions[0],'answer'),false);
  const graded=db.update('student',p7.id,{questionId:group.questions[0].id,answer:0});
  assert.equal(Object.hasOwn(graded.units[0].questions[0],'explanation'),true);
  db.finish('student',p7.id);
  const stable=s.sets.length,totals=s.counts;db.close();db=createStore(file,{seed,batch:true});s=db.summary('student');assert.equal(s.sets.length,stable);assert.deepEqual(s.counts,totals);assert.equal(s.metrics.attempts,4);db.close();
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
