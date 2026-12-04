const test=require('node:test'),assert=require('node:assert/strict'),R=require('../js/vocab-rules');
test('normalize, validate and retain source metadata',()=>{
 const w=R.wordFields({term:'  Account ',meaning_vi:'tài khoản',ipa_us:'/a/',topics:['Tài chính','Tài chính'],parts:[1,1,8,5],level:'Beginner',sources:['ETS']});
 assert.equal(R.key(w.word),'account');assert.deepEqual(w.parts,[1,5]);assert.equal(w.ipaUs,'/a/');assert.deepEqual(w.topics,['Tài chính']);assert.throws(()=>R.wordFields({term:'',meaning_vi:'x'}));
});
test('import previews do not mutate, duplicate import is idempotent and legacy data survive',()=>{
 const db={sets:[{id:'exam'}],questions:[],vocabCollections:[{id:'old',published:true}],vocabWords:[{id:'oldword',collectionId:'old',word:'budget',meaning:'ngân sách'}]};let n=0;const id=()=>String(++n);
 const payload={words:[{term:'Budget',meaning_vi:'ngân sách'},{term:'budget',meaning_vi:'ngân sách'},{term:'invoice',meaning_vi:'hóa đơn'}]};
 let plan=R.planImport(db,payload,id);assert.equal(db.vocabWords.length,1);assert.equal(plan.stats.added,2);assert.equal(plan.stats.skipped,1);assert.equal(plan.stats.duplicatesOtherCollections,1);
 R.applyImport(db,plan);assert.equal(db.vocabWords.length,3);assert.equal(db.sets[0].id,'exam');assert.equal(plan.collection.published,false);
 plan=R.planImport(db,payload,id);assert.equal(plan.stats.added,0);R.applyImport(db,plan);assert.equal(db.vocabWords.length,3);
 db.vocabCollections[1].published=true;assert.throws(()=>R.applyImport(db,R.planImport(db,{words:[{term:'fee',meaning_vi:'phí'}]},id)));
});
test('SRS due and grade migration',()=>{
 const now=1700000000000;let p=R.schedule({},2,now);assert.equal(p.due,now+R.DAY);assert.equal(R.due(p,now),false);assert.equal(R.due(p,p.due),true);
 p=R.schedule(p,2,now);assert.equal(p.due,now+3*R.DAY);p=R.schedule(p,0,now);assert.equal(p.box,0);assert.equal(p.wrong,1);assert.equal(p.due,now+600000);assert.equal(R.due({box:2},now),true);
});
test('filter, cloze and unique options',()=>{
 const a={id:'a',word:'invoice',meaning:'hóa đơn',parts:[6],topics:['Tài chính'],level:'Beginner',example:'Please check the invoice.'};
 assert.equal(R.blankExample(a),'Please check the _____.');assert.equal(R.blankExample({...a,example:'Invoices arrived.'}),'');assert.equal(R.matches(a,{q:'hóa đơn',part:'6',topic:'Tài chính'}),true);
 const pool=[a,{id:'b',meaning:'biên nhận'},{id:'c',meaning:'hợp đồng'},{id:'d',meaning:'báo giá'},{id:'e',meaning:'hóa đơn'}];const opts=R.choices(a,pool,'meaning',()=>.5);assert.equal(opts.length,4);assert.equal(new Set(opts).size,4);assert.ok(opts.includes(a.meaning));
});

test('curated word forms require a published target and use four distinct options',()=>{const questions=R.wordForms([{id:'x',word:'application'},{id:'y',word:'attendee'}]);assert.equal(questions.length,2);for(const q of questions){assert.ok(q.question.includes('_____'));assert.equal(new Set(q.options).size,4);assert.equal(q.options[0],q.word.word);}});
