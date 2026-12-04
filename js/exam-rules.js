(function(root,factory){const rules=factory();if(typeof module==='object'&&module.exports)module.exports=rules;else root.ExamRules=rules;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const counts=[0,6,25,39,30,30,16,54];
const groupSizes={3:[3],4:[3],6:[4],7:[2,3,4,5]};
function target(set,part){return set.kind==='full'?counts[part]:set.kind==='part'?(set.part===part?set.target:0):set.kind==='mini'?(set.targets?.[part]||0):null;}
function config(b){const kind=b.kind;if(!['part','mini','full','legacy'].includes(kind))throw Error('Loại đề không hợp lệ');if(kind==='part'){if(!Number.isInteger(b.part)||b.part<1||b.part>7||!Number.isInteger(b.target)||b.target<1||b.target>200)throw Error('Chọn Part và số câu từ 1–200');return {kind,part:b.part,target:b.target};}if(kind==='mini'){const targets={};let sum=0;for(let p=1;p<=7;p++){const n=b.targets?.[p]??0;if(!Number.isInteger(n)||n<0||n>200)throw Error('Số câu mỗi Part không hợp lệ');targets[p]=n;sum+=n;}if(sum<1||sum>200)throw Error('Mini Test cần 1–200 câu');return {kind,targets};}return {kind};}
function inspect(set,questions,groups=[],exists=()=>true){const issues=[];const qs=questions.filter(q=>q.setId===set.id);const gs=groups.filter(g=>g.setId===set.id);const actual=counts.map((_,p)=>qs.filter(q=>q.part===p).length);
if(!qs.length)issues.push('Chưa có câu hỏi.');
for(let p=1;p<=7;p++){const expected=target(set,p);if(expected!==null&&actual[p]!==expected)issues.push('Part '+p+': '+actual[p]+'/'+expected+' câu.');}
const validPath=(s,kind)=>typeof s==='string'&&new RegExp('^assets/'+kind+'/[a-zA-Z0-9_.-]+$').test(s)&&exists(s);
for(const q of qs){const g=gs.find(x=>x.id===q.groupId&&x.part===q.part);const src=g||q;const label='Part '+q.part+' · #'+q.id+': ';
if(!Array.isArray(q.options)||q.options.length!==(q.part===2?3:4)||q.options.some(v=>!String(v).trim())||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length||!String(q.question||'').trim())issues.push(label+'Thiếu nội dung hoặc đáp án không đúng định dạng.');
if(groupSizes[q.part]&&!g)issues.push(label+'Chưa thuộc nhóm câu.');
if(q.part<=4&&!validPath(src.audio,'audio'))issues.push(label+'Thiếu file nghe.');
if(q.part===1&&!validPath(src.image,'images'))issues.push(label+'Thiếu ảnh.');
if(q.part>=6&&!String(src.passage||'').trim())issues.push(label+'Thiếu đoạn đọc.');
}
for(const g of gs){const n=qs.filter(q=>q.groupId===g.id).length;if(n&&!groupSizes[g.part]?.includes(n))issues.push('Nhóm '+g.title+': '+n+' câu, cần '+(groupSizes[g.part]||[]).join(' hoặc ')+'.');}
return {actual,issues,ready:issues.length===0,total:qs.length};}
function resolve(q,groups){const g=groups.find(g=>g.id===q.groupId&&g.setId===q.setId&&g.part===q.part);return g?{...q,audio:g.audio||'',image:g.image||'',passage:g.passage||'',transcript:g.transcript||''}:q;}
return {counts,groupSizes,target,config,inspect,resolve};
});
