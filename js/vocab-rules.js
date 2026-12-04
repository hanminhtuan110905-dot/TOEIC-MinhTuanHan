/* Shared server/browser rules. No network, no dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.VocabRules=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const DAY=86400000;
const levels=['Beginner','Intermediate','Advanced'];
const text=(v,n=500)=>typeof v==='string'?v.trim().slice(0,n):'';
const key=v=>text(v,200).normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ');
const strings=(v,n=20,len=150)=>Array.isArray(v)?[...new Set(v.map(x=>text(x,len)).filter(Boolean))].slice(0,n):[];
const parts=v=>Array.isArray(v)?[...new Set(v.filter(x=>Number.isInteger(x)&&x>=1&&x<=7))].sort((a,b)=>a-b):[];
function schedule(old={},rating,now=Date.now()){
 if(![0,1,2].includes(rating))throw Error('Mức ôn không hợp lệ');
 const box=Number.isInteger(old.box)?Math.max(0,Math.min(5,old.box)):0;
 const next=rating===0?0:rating===1?Math.max(1,box-1):Math.min(5,box+1);
 const delay=rating===0?600000:rating===1?DAY:[0,1,3,7,14,30][next]*DAY;
 return {box:next,due:now+delay,lastReviewed:now,reviews:Math.max(0,Number(old.reviews)||0)+1,wrong:Math.max(0,Number(old.wrong)||0)+(rating===0?1:0)};
}
function due(p,now=Date.now()){return !!p&&(p.due==null||!Number.isFinite(Number(p.due))||Number(p.due)<=now);}
function matches(w,f){
 const q=key(f.q);
 return (!q||key(w.word).includes(q)||key(w.meaning).includes(q))&&
 (!f.level||w.level===f.level)&&(!f.part||(w.parts||[]).includes(Number(f.part)))&&
 (!f.topic||(w.topics||[w.topic]).includes(f.topic));
}
function wordFields(w){
 const word=text(w.term??w.word,100),meaning=text(w.meaning_vi??w.meaning,500);
 if(!word||!meaning||!/[a-z]/i.test(word))throw Error('Từ hoặc nghĩa không hợp lệ');
 const topics=strings(w.topics??(w.topic?[w.topic]:[]),6,80);
 return {word,meaning,phonetic:text(w.ipa??w.phonetic,160),ipaUk:text(w.ipa_uk??w.ipaUk,160),ipaUs:text(w.ipa_us??w.ipaUs,160),
 ipaUkOrigin:text(w.ipa_uk_origin??w.ipaUkOrigin,120),ipaUsOrigin:text(w.ipa_us_origin??w.ipaUsOrigin,120),type:text(w.part_of_speech??w.type,80),
 example:text(w.example_en??w.example,1000),exampleVi:text(w.example_vi??w.exampleVi,1000),
 topic:topics[0]||'',topics,parts:parts(w.parts),level:levels.includes(w.level)?w.level:'',sources:strings(w.sources,25,150),
 meanings:strings(w.meanings_vi??w.meanings,20,500),variants:strings(w.source_forms??w.variants,25,150),
 synonyms:strings(w.synonyms,10,100),reviewStatus:w.reviewStatus==='reviewed'?'reviewed':'draft',
 meaningOrigin:text(w.meaning_origin??w.meaningOrigin,120),exampleOrigin:text(w.example_origin??w.exampleOrigin,120),posOrigin:text(w.pos_origin??w.posOrigin,120),levelOrigin:text(w.level_origin??w.levelOrigin,120),topicOrigin:text(w.topic_origin??w.topicOrigin,120)};
}
function planImport(db,payload,makeId){
 const rows=payload?.words;
 if(!Array.isArray(rows)||rows.length<1||rows.length>5000)throw Error('JSON cần mảng words từ 1 đến 5.000 mục');
 if(!rows.every(w=>w&&typeof w==='object'&&!Array.isArray(w)))throw Error('Mỗi mục phải là một đối tượng');
 const collection=db.vocabCollections.find(c=>c.masterKey==='toeic-master-v2');
 const existing=new Set(db.vocabWords.filter(w=>w.collectionId===collection?.id).map(w=>key(w.word)));
 const elsewhere=new Set(db.vocabWords.filter(w=>w.collectionId!==collection?.id).map(w=>key(w.word)));
 const id=collection?.id||makeId();const items=[];let skipped=0,other=0;const examples=[];
 for(let i=0;i<rows.length;i++){
  let w;try{w=wordFields(rows[i]);}catch(e){throw Error('Dòng '+(i+1)+': '+e.message);}
  const k=key(w.word);if(existing.has(k)){skipped++;continue;}
  existing.add(k);if(elsewhere.has(k))other++;
  items.push({id:makeId(),collectionId:id,...w,reviewStatus:'draft'});
  if(examples.length<5)examples.push(w.word);
 }
 const stats={input:rows.length,added:items.length,skipped,duplicatesOtherCollections:other,collectionId:id,collectionExists:!!collection,published:!!collection?.published,examples};
 return {stats,items,collection:collection||{id,title:'TOEIC Master 3000',category:'TOEIC V2',cover:'',published:false,masterKey:'toeic-master-v2'}};
}
function applyImport(db,plan){
 if(plan.collection.published&&plan.items.length)throw Error('Ẩn bộ Master trước khi nhập thêm từ.');
 if(!plan.stats.collectionExists)db.vocabCollections.push(plan.collection);
 db.vocabWords.push(...plan.items);
 return plan.stats;
}
function blankExample(w){
 const s=text(w.example,1000),term=text(w.word,100);if(!s||!term)return '';
 const escaped=term.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
 const re=new RegExp('(^|[^A-Za-z])('+escaped+')(?=$|[^A-Za-z])','i');
 return re.test(s)?s.replace(re,(_,p)=>p+'_____'):'';
}
function shuffle(a,rand=Math.random){const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function choices(w,pool,field='meaning',rand=Math.random){
 const correct=text(w[field],500);if(!correct)return [];
 const used=new Set([key(correct)]),out=[];
 for(const v of shuffle(pool,rand)){const val=text(v[field],500);const k=key(val);if(v.id===w.id||!val||used.has(k))continue;used.add(k);out.push(val);if(out.length===3)break;}
 return out.length===3?shuffle([correct,...out],rand):[];
}
// Authored TOEIC-style practice prompts, independent of unverified automatic examples.
const wordFormRows=[
 ['Please submit your _____ by Friday.','application','applicant','apply','applicable'],
 ['Each _____ must provide two references.','applicant','application','apply','applicable'],
 ['Interested candidates may _____ online.','apply','application','applicant','applicable'],
 ['The budget is awaiting final _____.','approval','approve','approved','approving'],
 ['The manager will _____ the revised budget.','approve','approval','approved','approving'],
 ['Please _____ us of any changes.','inform','information','informative','informed'],
 ['For more _____, contact the reception desk.','information','inform','informative','informed'],
 ['The workshop was highly _____.','informative','inform','information','informed'],
 ['The new software has improved employee _____.','productivity','productive','production','produce'],
 ['The meeting was very _____.','productive','productivity','production','produce'],
 ['The factory can _____ five hundred units per day.','produce','productive','productivity','production'],
 ['We need a _____ delivery service.','reliable','reliability','reliably','rely'],
 ['The company is known for the _____ of its equipment.','reliability','reliable','reliably','rely'],
 ['The machine operates _____ even in cold weather.','reliably','reliability','reliable','rely'],
 ['The launch was a great _____.','success','successful','successfully','succeed'],
 ['The position requires a professional _____.','qualification','qualify','qualified','qualifying'],
 ['All _____ applicants will be invited to an interview.','qualified','qualification','qualify','qualifies'],
 ['Our prices remain highly _____.','competitive','compete','competition','competitor'],
 ['Our main _____ has just opened another store.','competitor','competition','competitive','compete'],
 ['Small businesses must _____ with larger companies.','compete','competition','competitive','competitor'],
 ['The annual _____ attracts firms from across the country.','competition','compete','competitive','competitor'],
 ['The new process is more _____ than the old one.','efficient','efficiently','efficiency','efficiencies'],
 ['The team handled the orders _____.','efficiently','efficient','efficiency','efficiencies'],
 ['The new policy is _____ immediately.','effective','effectively','effectiveness','effect'],
 ['All employees must _____ the safety training.','attend','attendance','attendee','attentive'],
 ['_____ at the briefing is mandatory.','attendance','attend','attendee','attentive'],
 ['Each _____ will receive a name badge.','attendee','attendance','attend','attentive'],
 ['Our team will _____ the annual conference.','organize','organization','organizational','organized'],
 ['The nonprofit _____ supports local schools.','organization','organize','organizational','organized'],
 ['The role requires strong _____ skills.','organizational','organization','organize','organized'],
 ['We expect a final _____ by next week.','decision','decide','decisive','decisively'],
 ['Please _____ to the inquiry within two business days.','respond','response','responsible','responsibility'],
 ['It is the supervisor’s _____ to approve the schedule.','responsibility','respond','response','responsibly'],
 ['The company plans to _____ a new product.','develop','development','developer','developed'],
 ['The research and _____ team is testing a prototype.','development','develop','developer','developed']
];
function wordForms(pool){const byTerm=new Map(pool.map(w=>[key(w.word),w]));return wordFormRows.filter(r=>byTerm.has(key(r[1]))).map(r=>({word:byTerm.get(key(r[1])),question:r[0],options:r.slice(1)}));}
return {DAY,levels,key,schedule,due,matches,wordFields,planImport,applyImport,blankExample,shuffle,choices,wordForms};
});