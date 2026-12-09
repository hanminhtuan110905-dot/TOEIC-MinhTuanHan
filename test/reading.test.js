'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../js/reading-rules'),seed=require('../reading-seed'),{createStore}=require('../reading-store');
test('starter is 100 questions with intact groups and exact full Reading composition',()=>{
 const units=seed.map((u,i)=>({...R.validate(u),id:'u'+i}));assert.deepEqual(R.totals(units),{5:30,6:16,7:54,single:29,double:10,triple:15});assert.ok(R.fullOK(units));assert.equal(new Set(units.map(R.fingerprint)).size,units.length);assert.ok(R.fullOK(R.buildFull(units)));assert.equal(R.exact(units.filter(u=>u.part===6),3),null);assert.equal(R.select(units,{mode:'practice',part:6,count:8}).length,2);
});
test('server-side grading, owner isolation, deadline, answer redaction, and persisted history',t=>{
 let now=1700000000000;const s=createStore(':memory:',{seed,seedStarter:true,clock:()=>now,rand:()=>.5});t.after(()=>s.close());
 const a=s.start('alice',{mode:'exam',full:true});assert.equal(a.deadline-now,75*60000);assert.equal(a.units.flatMap(u=>u.questions).length,100);assert.ok(a.units.every(u=>u.questions.every(q=>!('answer' in q)&&!('explanation' in q))));assert.throws(()=>s.get('bob',a.id));assert.throws(()=>s.start('alice',{mode:'practice',part:5,count:5}));
 const q=a.units[0].questions[0];const updated=s.update('alice',a.id,{questionId:q.id,answer:0,flag:true,index:1});assert.equal(updated.answers[q.id],0);assert.equal(updated.flags[q.id],true);assert.equal(s.get('alice',a.id).index,1);assert.ok(!('answer' in updated.units[0].questions[0]));
 now=a.deadline;const ended=s.update('alice',a.id,{questionId:q.id,answer:1});assert.equal(ended.status,'submitted');assert.equal(ended.answers[q.id],0);assert.equal(ended.result.answered,1);assert.equal(ended.result.total,100);assert.equal(ended.result.correct,ended.units[0].questions[0].answer===0?1:0);assert.equal(s.history('alice').total,1);assert.equal(s.history('bob').total,0);assert.equal(s.errors('alice').total,100-ended.result.correct);
 const p=s.start('alice',{mode:'practice',part:5,count:2});const pq=p.units[0].questions[0];const graded=s.update('alice',p.id,{questionId:pq.id,answer:1});assert.ok('answer' in graded.units[0].questions[0]);assert.ok(!('answer' in graded.units[1].questions[0]));assert.throws(()=>s.update('alice',p.id,{questionId:pq.id,answer:2}));assert.equal(s.finish('alice',p.id,true).status,'abandoned');assert.equal(s.history('alice').total,1);
});
test('draft import, duplicates, named test references, and immutable attempt snapshots',t=>{
 const s=createStore(':memory:',{seed,seedStarter:true});t.after(()=>s.close());const newUnit={...seed[0],title:'Extra item',questions:[{...seed[0].questions[0],question:'Please review the _____ for order 900 before paying.'}]};
 const preview=s.importRows([newUnit,newUnit],true);assert.equal(preview.added,1);assert.equal(preview.duplicate,1);assert.equal(s.adminList().drafts,0);assert.throws(()=>s.importRows([newUnit],false,'wrong'));s.importRows([newUnit,newUnit],false,preview.token);
 const u=s.adminList({status:'draft'}).items[0];assert.equal(s.summary('u').counts[5],30);s.changeStatus(u.id,'published');assert.equal(s.summary('u').counts[5],31);
 const set=s.createSet({title:'One extra item',kind:'part',unitIds:[u.id]});s.changeSet(set.id,'published');const a=s.start('u',{mode:'exam',setId:set.id});assert.equal(a.units[0].id,u.id);
 s.changeStatus(u.id,'draft');s.saveUnit(u.id,{...newUnit,questions:[{...newUnit.questions[0],question:'Revised prompt'}]});assert.equal(s.get('u',a.id).units[0].questions[0].question,newUnit.questions[0].question);assert.ok(!s.summary('u').sets.some(x=>x.id===set.id));assert.equal(s.finish('u',a.id).result.total,1);
});

