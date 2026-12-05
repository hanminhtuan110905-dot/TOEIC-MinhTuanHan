const test=require('node:test'),assert=require('node:assert/strict'),R=require('../js/vocab-rules');
const base={id:'hand-id',collectionId:'m',word:'hand',meaning:'đưa, trao',type:'n',example:'',exampleVi:'',meanings:['đưa, trao'],phonetic:'/hˈænd/',reviewStatus:'draft'};
const row={term:'hand',before:{meaning:base.meaning,type:base.type,example:'',exampleVi:'',meanings:base.meanings,phonetic:base.phonetic},after:{meaning:'đưa, trao tận tay',type:'v',meanings:['đưa, trao tận tay','n: bàn tay'],phonetic:'/hænd/'}};
const rev={schema:'toeic-master-revision-v1',version:'v3',rows:[row]};
function db(w={...base}){return {vocabCollections:[{id:'m',masterKey:'toeic-master-v2',published:true}],vocabWords:[w,{...base,id:'legacy-id',collectionId:'legacy'}],questions:[{id:'q'}]};}
test('revision preview, stable IDs and idempotent correction',()=>{
 const d=db(),old=JSON.stringify(d),p=R.planRevision(d,rev);assert.equal(p.stats.updated,1);assert.equal(JSON.stringify(d),old);R.applyRevision(p);
 assert.equal(d.vocabWords[0].id,'hand-id');assert.equal(d.vocabWords[0].type,'v');assert.equal(d.vocabWords[0].phonetic,'/hænd/');assert.equal(d.vocabWords[1].type,'n');assert.equal(d.questions[0].id,'q');assert.equal(d.vocabCollections[0].published,true);
 const repeat=R.planRevision(d,rev);assert.equal(repeat.stats.updated,0);assert.equal(repeat.stats.already,1);
});
test('revision skips manually modified, reviewed and missing words',()=>{
 assert.equal(R.planRevision(db({...base,example:'Admin example'}),rev).stats.conflicts,1);
 assert.equal(R.planRevision(db({...base,reviewStatus:'reviewed'}),rev).stats.reviewed,1);
 assert.equal(R.planRevision(db({...base,word:'other'}),rev).stats.missing,1);
});
test('revision cannot change IDs or other protected fields',()=>{
 assert.throws(()=>R.planRevision(db(),{...rev,rows:[{...row,before:{...row.before,id:'hand-id'},after:{...row.after,id:'new'}}]}));
 assert.throws(()=>R.planRevision(db(),{...rev,rows:[row,row]}));
});
test('word-form produce uses verb sense, not noun definition',()=>{
 const w={id:'p',word:'produce',type:'n',meaning:'nông sản'};
 const q=R.wordForms([w]).find(x=>x.options[0]==='produce');assert.equal(q.word.id,'p');assert.equal(q.word.type,'v');assert.equal(w.type,'n');assert.equal(q.word.meaning,'sản xuất, tạo ra');
});