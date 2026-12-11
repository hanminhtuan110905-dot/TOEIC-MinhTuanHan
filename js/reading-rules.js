'use strict';
// Pure server-side Reading rules. Units are atomic: one Part 5 item or a complete text group.
const crypto=require('node:crypto');
const counts={5:30,6:16,7:54};
const levels=['Beginner','Intermediate','Advanced'];
const topics={5:['Từ loại','Thì và thể','Đại từ','Giới từ','Liên từ','Mệnh đề quan hệ','So sánh','Từ vựng'],6:['Email','Thông báo','Thư','Bài viết'],7:['Email','Quảng cáo','Thông báo','Tin nhắn','Bài báo','Hóa đơn','Lịch trình','Tài liệu kết hợp']};
function fail(message,status=400){throw Object.assign(Error(message),{status});}
function txt(v,max=16000){if(typeof v!=='string')return '';if(v.length>max)fail('Nội dung quá dài');return v.trim();}
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function validate(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))fail('Nhóm câu không hợp lệ');
 const part=raw.part;if(![5,6,7].includes(part))fail('Chỉ hỗ trợ Part 5–7');
 const title=txt(raw.title,160),topic=txt(raw.topic,100),level=raw.level,source=txt(raw.source,200)||'Admin import';
 if(!title||!topic||!levels.includes(level))fail('Cần tiêu đề, dạng bài và cấp độ');
 const docs=raw.documents??[],qs=raw.questions;
 if(!Array.isArray(docs)||!Array.isArray(qs))fail('documents và questions phải là mảng');
 if(part===5&&(docs.length!==0||qs.length!==1)||part===6&&(docs.length!==1||![3,4].includes(qs.length))||part===7&&(docs.length<1||docs.length>3||qs.length<2||qs.length>5))fail('Part 5: 1 câu; Part 6: 1 đoạn/3–4 câu; Part 7: 1–3 đoạn/2–5 câu');
 const documents=docs.map(d=>{const title=txt(d?.title,160),text=txt(d?.text),translation=txt(d?.translation);if(!title||!text)fail('Thiếu tiêu đề hoặc đoạn đọc');return {title,text,translation};});
 const questions=qs.map((q,i)=>{
  const question=txt(q?.question,2000),explanation=txt(q?.explanation,5000),translation=txt(q?.translation,3000);
  if(!question||!explanation||!Array.isArray(q.options)||q.options.length!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3)fail('Câu '+(i+1)+': cần nội dung, 4 đáp án, đáp án đúng và lời giải');
  const options=q.options.map(x=>txt(x,2000));if(options.some(x=>!x)||new Set(options.map(norm)).size!==4)fail('Câu '+(i+1)+': đáp án trống hoặc trùng');
  const optionExplanations=q.optionExplanations??[];if(!Array.isArray(optionExplanations)||![0,4].includes(optionExplanations.length))fail('optionExplanations cần 0 hoặc 4 mục');
  const originalNumber=q.originalNumber??q.original_number;
  if(originalNumber!==undefined&&(!Number.isInteger(originalNumber)||originalNumber<1||originalNumber>10000))fail('Số câu gốc không hợp lệ');
  return {question,options,answer:q.answer,explanation,translation,optionExplanations:optionExplanations.map(x=>txt(x,3000)),skill:txt(q.skill,100)||topic,...(originalNumber===undefined?{}:{originalNumber})};
 });
 if(part===6){for(let i=1;i<=questions.length;i++)if(!documents[0].text.includes('['+i+']'))fail('Đoạn Part 6 phải có đủ chỗ trống theo số câu');}
 if(new Set(questions.map(q=>norm(q.question)+'|'+q.options.map(norm).sort().join('|'))).size!==questions.length)fail('Câu hỏi trùng trong nhóm');
 const book=txt(raw.book,100),test=txt(raw.test,100);
 return {part,title,topic,level,source,documents,questions,...(book?{book}:{}),...(test?{test}:{})};
}
function fingerprint(u){return hash(JSON.stringify([u.part,u.documents.map(d=>norm(d.text)),u.questions.map(q=>[norm(q.question),q.options.map(norm).sort()]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))]));}
function randomize(a,rand=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function exact(units,n,rand=Math.random){if(n===0)return [];if(!Number.isInteger(n)||n<1||n>100)return null;const dp=Array(n+1).fill(null);dp[0]=[];for(const u of randomize(units,rand)){const size=u.questions.length;for(let k=n;k>=size;k--)if(dp[k]===null&&dp[k-size]!==null)dp[k]=[...dp[k-size],u];if(dp[n]!==null)return dp[n];}return null;}
function totals(units){const result={5:0,6:0,7:0,single:0,double:0,triple:0};for(const u of units){result[u.part]+=u.questions.length;if(u.part===7)result[['','single','double','triple'][u.documents.length]]+=u.questions.length;}return result;}
function fullOK(units){const n=totals(units);return n[5]===30&&n[6]===16&&n[7]===54&&n.single===29&&n.double===10&&n.triple===15&&units.filter(u=>u.part===7&&u.documents.length>1).every(u=>u.questions.length===5);}
function buildFull(units,rand=Math.random){
 const parts=[exact(units.filter(u=>u.part===5),30,rand),exact(units.filter(u=>u.part===6),16,rand),exact(units.filter(u=>u.part===7&&u.documents.length===1),29,rand),exact(units.filter(u=>u.part===7&&u.documents.length===2&&u.questions.length===5),10,rand),exact(units.filter(u=>u.part===7&&u.documents.length===3&&u.questions.length===5),15,rand)];
 return parts.some(x=>!x)?null:parts.flat();
}
function select(units,config,rand=Math.random){
 const mode=config.mode;if(!['practice','exam'].includes(mode))fail('Chế độ không hợp lệ');
 if(config.full){if(mode!=='exam')fail('Reading đầy đủ cần chế độ thi');const full=buildFull(units,rand);if(!full)fail('Kho chưa đủ cấu trúc 30/16/54 và đoạn đơn/kép/ba');return full;}
 const part=config.part;if(![5,6,7].includes(part))fail('Chọn Part');
 const n=config.count;if(!Number.isInteger(n)||n<1||n>counts[part])fail('Số câu không hợp lệ');
 const subset=units.filter(u=>u.part===part&&(!config.topic||u.topic===config.topic)&&(!config.level||u.level===config.level));
 const chosen=exact(subset,n,rand);if(!chosen)fail('Không đủ nhóm nguyên vẹn cho '+n+' câu. Hãy chọn số khác hoặc bỏ bộ lọc.');
 return chosen;
}
function snapshot(units){let i=0;return units.map(u=>({id:u.id,part:u.part,title:u.title,topic:u.topic,level:u.level,source:u.source,book:u.book,test:u.test,documents:u.documents,questions:u.questions.map((q,j)=>({...q,id:u.id+':'+j,number:++i}))}));}
function flat(units){return units.flatMap(u=>u.questions.map(q=>({...q,part:u.part,unitId:u.id})));}
function result(attempt){const parts={5:{correct:0,total:0},6:{correct:0,total:0},7:{correct:0,total:0}};let correct=0,answered=0;const errors=[];for(const q of flat(attempt.units)){const a=attempt.answers[q.id];parts[q.part].total++;if(Number.isInteger(a))answered++;if(a===q.answer){correct++;parts[q.part].correct++;}else errors.push(q.id);}const total=flat(attempt.units).length;return {correct,answered,total,percent:Math.round(correct/total*100),parts,errors};}
function publicAttempt(a,now=Date.now()){
 const done=a.status==='submitted';
 const units=a.units.map(u=>({...u,documents:u.documents.map(d=>({title:d.title,text:d.text,...(done?{translation:d.translation}:{})})),questions:u.questions.map(q=>{const reveal=done||a.mode==='practice'&&Number.isInteger(a.answers[q.id]);const {answer,explanation,translation,optionExplanations,...safe}=q;return reveal?{...safe,answer,explanation,translation,optionExplanations}:safe;})}));
 return {id:a.id,mode:a.mode,title:a.title,...(a.randomFull?{randomFull:true}:{}),status:a.status,startedAt:a.startedAt,deadline:a.deadline,submittedAt:a.submittedAt,serverNow:now,units,answers:a.answers,flags:a.flags,index:a.index,result:done?result(a):null};
}
function expire(a,now=Date.now()){if(a.status==='active'&&a.deadline&&now>=a.deadline){a.status='submitted';a.submittedAt=a.deadline;return true;}return false;}
function update(a,b,now=Date.now()){
 if(expire(a,now)||a.status!=='active')return a;
 const q=flat(a.units),target=q.find(x=>x.id===b.questionId);
 if(Object.hasOwn(b,'answer')){if(!target||!Number.isInteger(b.answer)||b.answer<0||b.answer>3)fail('Đáp án không hợp lệ');if(a.mode==='practice'&&Object.hasOwn(a.answers,target.id)&&a.answers[target.id]!==b.answer)fail('Câu luyện đã chấm, không đổi đáp án',409);a.answers[target.id]=b.answer;}
 if(Object.hasOwn(b,'flag')){if(!target||typeof b.flag!=='boolean')fail('Đánh dấu không hợp lệ');if(b.flag)a.flags[target.id]=true;else delete a.flags[target.id];}
 if(Object.hasOwn(b,'index')){if(!Number.isInteger(b.index)||b.index<0||b.index>=q.length)fail('Vị trí câu không hợp lệ');a.index=b.index;}
 return a;
}
module.exports={counts,levels,topics,fail,txt,norm,validate,fingerprint,exact,totals,fullOK,buildFull,select,snapshot,flat,result,publicAttempt,expire,update};
