'use strict';
(()=>{
const root=document.getElementById('rdRoot'),accountEl=document.getElementById('rdAccount');
const embedded=Boolean(document.getElementById('readingPractice'));
const prefix=embedded?'#practice/reading':'#';
const parts={5:{en:'Incomplete Sentences',vi:'Hoàn thành câu',count:30,time:'Từ loại · Ngữ pháp · Từ vựng',icon:'Aa'},6:{en:'Text Completion',vi:'Hoàn thành đoạn văn',count:16,time:'Từ nối · Ngữ cảnh · Điền câu',icon:'¶'},7:{en:'Reading Comprehension',vi:'Đọc hiểu',count:54,time:'Đoạn đơn · Đoạn kép · Đoạn ba',icon:'▤'}};
const levels={Beginner:'Cơ bản',Intermediate:'Trung cấp',Advanced:'Nâng cao'};
let summary=null,user=null,attempt=null,route={type:'home'},ticket=0,busy=false,clockOffset=0,timer=null,timedOut=false,reviewIndex=0,notice='';
let optionsTicket=0;
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt=n=>Number(n||0).toLocaleString('vi-VN');
const date=n=>new Date(n).toLocaleString('vi-VN');
const letter=i=>['A','B','C','D'][i]||'—';
const btn=(action,label,cls='btn btn-ghost',attrs='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';
async function api(path,method='GET',data){
 const r=await fetch('/api/reading/'+path,{method,credentials:'same-origin',cache:'no-store',headers:{'content-type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});
 let v;try{v=await r.json();}catch{throw Object.assign(Error('Máy chủ trả dữ liệu không hợp lệ'),{status:r.status});}if(!r.ok)throw Object.assign(Error(v.error||'Không thể kết nối'),{status:r.status});return v;
}
function set(html){
 root.innerHTML=html;
 if(embedded)for(const link of root.querySelectorAll('a[href^="#"]'))link.setAttribute('href',prefix+'/'+link.getAttribute('href').slice(1));
 root.setAttribute('aria-busy','false');
}
function loading(){root.setAttribute('aria-busy','true');root.innerHTML='<div class="rd-loading"><span class="rd-spinner"></span> Đang tải…</div>';}
function errorMessage(e){return '<div class="rd-alert" role="alert">'+esc(e.message||e)+'</div>';}
function alertUser(message){notice=String(message);const el=$('rdNotice');if(el){el.textContent=notice;el.hidden=!notice;}}
function nav(type,partOrId,index){let h=type==='home'?'#overview':type==='part'?'#part/'+partOrId:type==='attempt'?'#attempt/'+partOrId:type==='review'?'#review/'+partOrId+'/'+(index||0):'#'+type+(partOrId?'/'+partOrId:'');if(embedded){goReadingPath(h.slice(1));return;}if(location.hash===h)loadRoute();else location.hash=h;}
function readRoute(){const [type,id,idx]=location.hash.slice(embedded ? prefix.length+1 : 1).split('/');if(type==='part'&&[5,6,7].includes(Number(id)))return {type,part:Number(id)};if(['attempt','review'].includes(type)&&/^[a-f0-9-]{36}$/.test(id||''))return {type,id,index:Math.max(0,Math.floor(Number(idx)||0))};if(['history','errors'].includes(type))return {type,page:Math.max(1,Math.min(100000,Number(id)||1))};return {type:'home'};}
function tabs(active){return '<nav class="rd-tabs" aria-label="Reading">'+[['home','Tổng quan'],['history','Lịch sử làm bài'],['errors','Sổ lỗi sai']].map(([k,t])=>'<a class="'+(active===k?'active':'')+'" href="'+(k==='home'?'#overview':'#'+k)+'">'+t+'</a>').join('')+'</nav>';}
function top(title,sub,active='home'){return '<div class="rd-page-head"><div><span class="eyebrow">READING CENTER</span><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></div><a class="rd-link" href="index.html#practice">← Về luyện tập</a></div>'+tabs(active);}
function countFor(s){return [5,6,7].reduce((n,p)=>n+(s.counts[p]||0),0);}
function activeCard(){const a=summary?.active;if(!a)return '';return '<div class="rd-resume"><div><span class="rd-tag">Bài đang làm</span><h3>'+esc(a.title)+'</h3><p>'+fmt(a.answered)+' / '+fmt(a.total)+' câu đã trả lời</p></div><div class="rd-inline">'+btn('resume','Tiếp tục →','btn btn-primary','data-id="'+esc(a.id)+'"')+btn('abandon','Bỏ bài','btn btn-ghost','data-id="'+esc(a.id)+'"')+'</div></div>';}
function noticeBox(){return '<div id="rdNotice" class="rd-alert" role="status" '+(notice?'':'hidden')+'>'+esc(notice)+'</div>';}
function home(){
 const s=summary,m=s.metrics,accuracy=m.questions?Math.round(m.correct/m.questions*100)+'%':'—';
 const cards=Object.entries(parts).map(([p,x])=>'<article class="rd-part"><div class="rd-part-top"><span class="rd-part-icon">'+x.icon+'</span><span class="rd-tag">PART '+p+'</span></div><h2>'+x.vi+'</h2><p class="rd-en">'+x.en+'</p><p class="rd-muted">'+x.time+'</p><div class="rd-part-count"><strong>'+fmt(s.counts[p])+'</strong><span>câu hiện có<br>Chuẩn đề: '+x.count+' câu</span></div><a class="btn btn-primary" href="#part/'+p+'">Luyện Part '+p+' →</a></article>').join('');
 const books=[...new Set(s.sets.filter(x=>x.book).map(x=>x.book))];
 const randomExam=s.fullReady?btn('full','Thi đề ngẫu nhiên →','btn rd-random-exam'):'<p class="rd-random-unavailable">Kho Reading chưa đủ nhóm câu để ghép đề 100 câu.</p>';
 const sets=s.sets.map(x=>'<article class="rd-set" data-book="'+esc(x.book||'Đề mẫu')+'" data-test="'+esc(x.test||'Starter')+'"><div><span class="rd-tag">'+(x.kind==='full'?'ĐỀ READING':'PART '+(x.part||''))+'</span><h3>'+esc(x.title)+'</h3><p>'+fmt(countFor(x))+' câu</p></div><div class="rd-inline">'+btn('set-start',x.kind==='full'?'Thi đề gốc →':'Luyện có giờ →','btn btn-primary btn-sm','data-id="'+esc(x.id)+'"')+(x.kind==='part'?btn('set-practice','Luyện →','btn btn-ghost btn-sm','data-id="'+esc(x.id)+'"'):'')+'</div></article>').join('');
 set(top('Luyện đọc hiểu TOEIC','Chọn Bộ → Test → Part để làm bài Reading.')+noticeBox()+activeCard()+'<section class="rd-hero"><div><span class="rd-hero-label">TOEIC READING · PART 5–7</span><h2>Thi thử Reading</h2><p>Ghép đề 100 câu từ kho Reading đã xuất bản. Làm trong 75 phút và xem lời giải sau khi nộp.</p>'+randomExam+'</div><div class="rd-hero-number"><b>100</b><span>câu hỏi / 75 phút</span><div class="rd-hero-line"></div><small>30 · 16 · 54</small></div></section><div class="rd-section-title"><div><h2>Đề gốc theo bộ</h2><p>Chọn bộ và Test để xem đề đầy đủ hoặc từng Part có sẵn.</p></div></div><div class="rd-fields"><label>Bộ<select id="rdBook"><option value="">Chọn bộ nghe đọc</option>'+books.map(b=>'<option value="'+esc(b)+'">'+esc(b)+'</option>').join('')+'<option value="Đề mẫu">Đề mẫu</option></select></label><label>Test<select id="rdTest" disabled><option value="">Chọn Test</option></select></label></div><div id="rdCatalog" class="rd-set-list">'+(sets||'<p class="rd-muted">Chưa có bộ đề xuất bản.</p>')+'</div><div class="rd-section-title"><div><h2>Luyện theo dạng</h2><p>Chọn mục tiêu và số câu phù hợp với thời gian của bạn.</p></div></div><div class="rd-part-grid">'+cards+'</div><p class="rd-footnote">Kết quả là số câu đúng, không quy đổi điểm TOEIC chính thức.</p>');
 updateCatalog();
}
function updateCatalog(){const book=$('rdBook'),test=$('rdTest'),list=$('rdCatalog');if(!book||!test||!list)return;const selected=test.value,entries=[...list.querySelectorAll('[data-book]')],tests=[...new Set(entries.filter(x=>x.dataset.book===book.value).map(x=>x.dataset.test))];test.innerHTML='<option value="">Chọn Test</option>'+tests.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');test.value=tests.includes(selected)?selected:'';test.disabled=!book.value;entries.forEach(x=>x.hidden=!book.value||!test.value||x.dataset.book!==book.value||x.dataset.test!==test.value);}
function partPage(p){
 const x=parts[p],filters=summary.filters[p];set(top('Part '+p+' · '+x.vi,x.en+' — luyện theo dạng, trình độ và số câu.')+noticeBox()+activeCard()+'<a class="rd-back" href="#overview">← Tổng quan Reading</a><div class="rd-part-banner"><div><span class="rd-tag">PART '+p+'</span><h2>'+x.vi+'</h2><p>'+x.time+'</p></div><strong>'+fmt(summary.counts[p])+' <small>câu hiện có</small></strong></div><section class="rd-config"><div class="rd-section-title"><div><h2>Tùy chỉnh lượt luyện</h2><p>Nhóm đoạn văn được giữ nguyên, không tách câu khỏi bài đọc.</p></div></div><form id="rdConfig"><div class="rd-fields"><label>Dạng bài<select name="topic"><option value="">Tất cả dạng</option>'+filters.topics.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></label><label>Trình độ<select name="level"><option value="">Tất cả cấp độ</option>'+filters.levels.map(l=>'<option value="'+esc(l)+'">'+esc(levels[l]||l)+'</option>').join('')+'</select></label></div><fieldset id="rdCountGroup" class="rd-count-group" aria-describedby="rdCountNote" disabled><legend>Số câu</legend><div id="rdQuickCounts" class="rd-quick-counts"></div><label class="rd-count-select">Tất cả mốc<select name="count" id="rdCount"><option>Đang tải…</option></select></label></fieldset><p class="rd-muted" id="rdCountNote" aria-live="polite"></p><div class="rd-mode-grid"><button name="mode" value="practice" class="rd-mode" type="submit" disabled><span class="rd-mode-icon">✓</span><strong>Luyện tập</strong><span>Biết đáp án và lời giải ngay khi chọn. Không giới hạn thời gian.</span><b>Bắt đầu luyện →</b></button><button name="mode" value="exam" class="rd-mode" type="submit" disabled><span class="rd-mode-icon">◷</span><strong>Luyện có giờ</strong><span>Có đồng hồ. Xem đáp án sau khi nộp.</span><b>Bắt đầu luyện có giờ →</b></button></div></form></section>');
 updateOptions();
}
async function updateOptions(){
 const form=$('rdConfig');if(!form||route.type!=='part')return;
 const t=++optionsTicket,p=route.part,fd=new FormData(form),select=$('rdCount');
 const group=$('rdCountGroup'),quick=$('rdQuickCounts');
 group.disabled=true;quick.replaceChildren();select.innerHTML='<option value="">Đang tải…</option>';form.querySelectorAll('button[type=submit]').forEach(b=>b.disabled=true);$('rdCountNote').textContent='Đang kiểm tra số câu phù hợp…';
 try{const v=await api('options?'+new URLSearchParams({part:p,topic:fd.get('topic'),level:fd.get('level')}));if(t!==optionsTicket||form!==$('rdConfig'))return;
  const counts=v.counts,defaultCount=counts.includes(10)?10:counts.includes(8)?8:counts.at(-1);
  select.innerHTML=counts.length?counts.map(n=>'<option value="'+n+'">'+n+' câu</option>').join(''):'<option value="">Không đủ câu</option>';
  if(counts.length)select.value=String(defaultCount);
  const preferred={5:[5,10,20,30],6:[4,8,10,12,16],7:[5,10,20,30,54]}[p];
  const quickCounts=[...new Set([...preferred.filter(n=>counts.includes(n)),...(defaultCount===undefined?[]:[defaultCount])])].sort((a,b)=>a-b);
  quick.innerHTML=quickCounts.map(n=>btn('count',n+' câu','btn rd-count-choice','data-count="'+n+'" aria-pressed="'+(n===defaultCount)+'"')).join('');
  group.disabled=!counts.length;
  form.querySelectorAll('button[type=submit]').forEach(b=>b.disabled=!counts.length);
  $('rdCountNote').textContent=counts.length?fmt(v.total)+' câu phù hợp với bộ lọc.':'Không đủ câu phù hợp. Hãy thử đổi bộ lọc.';
 }catch(e){if(t===optionsTicket&&form===$('rdConfig')){select.innerHTML='<option value="">Không tải được số câu</option>';$('rdCountNote').textContent=e.message;}}
}
function syncQuickCounts(){
 const selected=$('rdCount').value;
 $('rdQuickCounts').querySelectorAll('[data-count]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.count===selected)));
}
function qNumber(q){return attempt.randomFull?100+q.number:q.originalNumber??(flat(attempt).length===100?100+q.number:q.number);}
function flat(a){return a.units.flatMap(u=>u.questions.map(q=>({u,q}))); }
function sync(a){attempt=a;clockOffset=a.serverNow-Date.now();timedOut=false;}
function stopTimer(){if(timer){clearInterval(timer);timer=null;}}
function timeText(ms){const n=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
function startTimer(){stopTimer();if(!attempt||attempt.status!=='active'||!attempt.deadline||route.type!=='attempt')return;
 function tick(){const left=attempt.deadline-(Date.now()+clockOffset),el=$('rdTimer');if(el){el.textContent=timeText(left);el.classList.toggle('rd-urgent',left<300000);}if(left<=0&&!timedOut&&!busy){timedOut=true;submit(true);}}
 tick();timer=setInterval(tick,250);
}
function documentPane(u,reveal){
 return '<section id="rdDocumentPane" class="rd-document-pane" aria-label="Đoạn văn"><div class="rd-pane-head"><div><span class="eyebrow">READING MATERIAL</span><h3>'+esc(u.title)+'</h3></div><span class="rd-tag">'+u.documents.length+' đoạn</span></div><div id="rdDocs" class="rd-doc-scroll">'+u.documents.map((d,i)=>'<article class="rd-document"><span class="rd-doc-label">DOCUMENT '+(i+1)+'</span><h4>'+esc(d.title)+'</h4><div class="rd-text">'+esc(d.text)+'</div>'+(reveal&&d.translation?'<details class="rd-translation"><summary>Bản dịch tiếng Việt</summary><p>'+esc(d.translation)+'</p></details>':'')+'</article>').join('')+'</div></section>';
}
function questionPane(u,q,index,review){
 const selected=attempt.answers[q.id],revealed=Object.hasOwn(q,'answer'),disabled=review||revealed||busy;
 const opts=q.options.map((o,i)=>{let c='';if(revealed)c=i===q.answer?'correct':i===selected?'wrong':'';else if(i===selected)c='selected';return '<button class="rd-option '+c+'" type="button" data-action="answer" data-index="'+i+'" '+(disabled?'disabled':'')+' aria-pressed="'+(selected===i)+'"><span class="rd-letter">'+letter(i)+'</span><span>'+esc(o)+'</span>'+(revealed&&i===q.answer?'<b>✓</b>':revealed&&i===selected?'<b>×</b>':'')+'</button>';}).join('');
 const explain=revealed?'<div class="rd-feedback '+(selected===q.answer?'correct':'wrong')+'"><strong>'+(selected===q.answer?'✓ Chính xác':selected===undefined?'Chưa trả lời':'× Chưa đúng')+'</strong><p>Đáp án đúng: '+letter(q.answer)+' · '+esc(q.options[q.answer])+'</p></div><div class="rd-explain"><h4>Giải thích</h4><p>'+esc(q.explanation)+'</p>'+(q.optionExplanations?.some(Boolean)?'<ul>'+q.optionExplanations.map((t,i)=>t?'<li><b>'+letter(i)+'.</b> '+esc(t)+'</li>':'').join('')+'</ul>':'')+(q.translation?'<div class="rd-translation-inline"><b>Dịch:</b> '+esc(q.translation)+'</div>':'')+'</div>':'';
 const total=flat(attempt).length;return '<section id="rdQuestionPane" class="rd-question-pane"><div id="rdQuestion" class="rd-question-scroll"><div class="rd-question-label"><span class="rd-tag">PART '+u.part+' · CÂU '+qNumber(q)+'</span>'+(!review?btn('flag',attempt.flags[q.id]?'⚑ Đã đánh dấu':'⚐ Đánh dấu','rd-flag '+(attempt.flags[q.id]?'active':'')): '')+'</div><p class="rd-skill">'+esc(q.skill||u.topic)+' · '+esc(levels[u.level]||u.level)+'</p><h3 class="rd-question-text">'+esc(q.question)+'</h3><div class="rd-options">'+opts+'</div>'+explain+'</div><div class="rd-question-nav">'+btn('previous','← Câu trước','btn btn-ghost',index===0?'disabled':'')+btn('next',index===total-1?'Câu cuối':'Câu tiếp theo →','btn btn-primary',index===total-1?'disabled':'')+'</div></section>';
}
function palette(items,index,review){
 return '<div class="rd-palette" aria-label="Danh sách câu">'+[5,6,7].map(p=>{const cells=items.map(({u,q},i)=>({u,q,i})).filter(x=>x.u.part===p);if(!cells.length)return '';return '<div class="rd-palette-part"><span>Part '+p+'</span><div>'+cells.map(({q,i})=>{const picked=attempt.answers[q.id],flag=attempt.flags[q.id];let cls=i===index?'current ':'';if(review)cls+=picked===q.answer?'good':picked===undefined?'skipped':'bad';else cls+=picked!==undefined?'done':'';return '<button type="button" data-action="jump" data-index="'+i+'" class="'+cls+'" aria-label="Câu '+(q.number)+(flag?', đánh dấu':'')+'" '+(i===index?'aria-current="step"':'')+'>'+qNumber(q)+(flag?'<i></i>':'')+'</button>';}).join('')+'</div></div>';}).join('')+'</div>';
}
function showReadingPane(pane) {
 const grid=$('rdExamGrid'),docs=$('rdDocs');
 if(!grid||!docs||grid.dataset.mobilePane===pane)return;
 if(grid.dataset.mobilePane==='document')docs.dataset.savedScroll=String(docs.scrollTop);
 grid.dataset.mobilePane=pane;
 if(pane==='document')docs.scrollTop=Number(docs.dataset.savedScroll)||0;
 for(const button of root.querySelectorAll('.rd-mobile-panes button')) {
  button.setAttribute('aria-pressed',String(button.dataset.action==='pane-'+pane));
 }
 grid.scrollIntoView({block:'start',behavior:'instant'});
}
function scrollToReadingQuestion() {
 if(!matchMedia('(max-width: 680px)').matches)return;
 const grid=$('rdExamGrid');
 if(grid?.dataset.mobilePane==='document')showReadingPane('question');
 else grid?.scrollIntoView({block:'start',behavior:'instant'});
}
function exam(review=false,preserve=false){
 stopTimer();const items=flat(attempt);if(!items.length){set(errorMessage('Bài làm không có câu hỏi'));return;}
 const index=Math.min(items.length-1,review?reviewIndex:attempt.index),{u,q}=items[index];
 const previous=$('rdDocs'),previousGrid=$('rdExamGrid');
 const sameDocument=preserve&&previous?.dataset.unit===String(u.id);
 const pane=sameDocument&&previousGrid?.dataset.mobilePane==='document'?'document':'question';
 const mobile=matchMedia('(max-width: 680px)').matches;
 const docScroll=sameDocument?(mobile&&pane==='question'?Number(previous.dataset.savedScroll)||0:previous.scrollTop):0;
 const navigatorOpen=!mobile||Boolean(preserve&&root.querySelector('.rd-navigator')?.open);
 const answered=Object.keys(attempt.answers).length,percent=Math.round(answered/items.length*100);
 const title=review?'Xem lại bài làm':attempt.title;
 const paneControls=u.documents.length?'<div class="rd-mobile-panes" role="group" aria-label="Nội dung bài Reading">'+
  '<button type="button" data-action="pane-document" aria-controls="rdDocumentPane" aria-pressed="'+(pane==='document')+'">Đoạn văn</button>'+
  '<button type="button" data-action="pane-question" aria-controls="rdQuestionPane" aria-pressed="'+(pane==='question')+'">Câu hỏi</button></div>':'';
 set('<div class="rd-exam"><div class="rd-exam-toolbar"><div><a class="rd-back" href="'+(review?'#history':'#overview')+'">← '+(review?'Lịch sử':'Reading')+'</a><h2>'+esc(title)+'</h2><p>'+(review?'Đáp án và lời giải đã được mở':attempt.mode==='practice'?'Luyện tập · Không giới hạn thời gian':(items.length===100?'Thi thử':'Luyện có giờ')+' · Xem đáp án sau khi nộp')+'</p></div><div class="rd-exam-actions">'+(!review&&attempt.deadline?'<div class="rd-clock"><span>◷ Thời gian còn lại</span><strong id="rdTimer">'+timeText(attempt.deadline-Date.now()-clockOffset)+'</strong></div>':'')+(!review?btn('submit','Nộp bài','btn btn-primary'):btn('result','Kết quả','btn btn-ghost'))+'</div></div>'+noticeBox()+'<div class="rd-progress-head"><span>Đã trả lời '+answered+'/'+items.length+' câu</span><b>'+percent+'%</b></div><div class="rd-progress"><span style="width:'+percent+'%"></span></div>'+paneControls+'<div id="rdExamGrid" data-mobile-pane="'+pane+'" class="rd-exam-grid '+(u.documents.length?' rd-has-document':'rd-one')+'">'+(u.documents.length?documentPane(u,review):'')+questionPane(u,q,index,review)+'</div><details class="rd-navigator"'+(navigatorOpen?' open':'')+'><summary><b>Danh sách câu hỏi</b><span>'+items.length+' câu · '+Object.keys(attempt.flags).length+' đánh dấu</span></summary>'+palette(items,index,review)+'<div class="rd-legend"><span><i class="current"></i>Đang xem</span><span><i class="'+(review?'good':'done')+'"></i>'+(review?'Đúng':'Đã trả lời')+'</span><span><i></i>Chưa trả lời</span>'+(review?'<span><i class="bad"></i>Sai</span>':'<span>• Đánh dấu</span>')+'</div></details></div>');
 const docs=$('rdDocs');if(docs){docs.dataset.unit=String(u.id);docs.dataset.savedScroll=String(docScroll);docs.scrollTop=docScroll;}if(!review)startTimer();
}
function resultPage(){
 stopTimer();const r=attempt.result;if(!r){set(errorMessage('Chưa có kết quả'));return;}
 const circumference=2*Math.PI*48;
 set(top('Kết quả Reading',attempt.title,'history')+noticeBox()+'<section class="rd-result"><div class="rd-result-ring"><svg viewBox="0 0 110 110" aria-label="'+r.percent+' phần trăm đúng"><circle cx="55" cy="55" r="48" fill="none" stroke="var(--border)" stroke-width="8"/><circle cx="55" cy="55" r="48" fill="none" stroke="var(--accent)" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+circumference+'" stroke-dashoffset="'+circumference*(1-r.percent/100)+'" transform="rotate(-90 55 55)"/><text x="55" y="60" text-anchor="middle" fill="var(--title)" font-size="25" font-weight="800">'+r.percent+'%</text></svg></div><div><span class="eyebrow">ĐÃ HOÀN THÀNH</span><h2>'+r.correct+' / '+r.total+' câu đúng</h2><p>Đã trả lời '+r.answered+' câu · Bỏ trống '+(r.total-r.answered)+' câu</p><small>'+esc(date(attempt.submittedAt))+' · Kết quả thô, không phải điểm TOEIC quy đổi.</small><div class="rd-inline">'+btn('review','Xem lời giải →','btn btn-primary')+'<a class="btn btn-ghost" href="#overview">Về Reading</a></div></div></section><section class="rd-breakdown"><h2>Kết quả theo Part</h2>'+[5,6,7].filter(p=>r.parts[p].total).map(p=>{const x=r.parts[p],pct=Math.round(x.correct/x.total*100);return '<article><div><b>Part '+p+' · '+parts[p].vi+'</b><span>'+x.correct+'/'+x.total+' ('+pct+'%)</span></div><div class="rd-progress"><span style="width:'+pct+'%"></span></div></article>';}).join('')+'</section><section class="rd-section-title"><div><h2>Ôn lại câu sai</h2><p>'+r.errors.length+' câu sai hoặc bỏ trống trong lượt này.</p></div>'+(r.errors.length?btn('review-errors','Xem câu cần ôn','btn btn-ghost'):'')+'</section><div class="rd-review-shortcuts">'+flat(attempt).filter(({q})=>r.errors.includes(q.id)).slice(0,12).map(({q})=>btn('review-jump','Câu '+qNumber(q),'btn btn-ghost btn-sm','data-index="'+(q.number-1)+'"')).join('')+'</div>');
}
function paging(type,v){const pages=Math.max(1,Math.ceil(v.total/v.size));return '<div class="rd-pagination">'+(v.page>1?'<a class="btn btn-ghost btn-sm" href="#'+type+'/'+(v.page-1)+'">← Trước</a>':'')+'<span>Trang '+v.page+' / '+pages+' · '+fmt(v.total)+' mục</span>'+(v.page<pages?'<a class="btn btn-ghost btn-sm" href="#'+type+'/'+(v.page+1)+'">Sau →</a>':'')+'</div>';}
function historyPage(v){set(top('Lịch sử làm bài','Xem lại kết quả và lời giải của những lượt Reading đã nộp.','history')+noticeBox()+'<section class="rd-history-list">'+(v.items.length?v.items.map(a=>'<article class="rd-history-item"><div><span class="rd-tag">'+(a.mode==='exam'?(a.total===100?'THI THỬ':'LUYỆN CÓ GIỜ'):'LUYỆN TẬP')+'</span><h3>'+esc(a.title)+'</h3><p>'+esc(date(a.submittedAt))+'</p></div><div class="rd-history-score"><strong>'+a.correct+'/'+a.total+'</strong><small>'+a.percent+'% đúng</small></div><a class="btn btn-primary btn-sm" href="#attempt/'+esc(a.id)+'">Xem kết quả →</a></article>').join(''):'<div class="rd-empty"><h3>Chưa có bài đã nộp</h3><p>Kết quả sẽ xuất hiện ở đây sau khi hoàn thành bài.</p><a class="btn btn-primary" href="#overview">Bắt đầu học</a></div>')+'</section>'+paging('history',v));}
function errorsPage(v){set(top('Sổ lỗi sai Reading','Những câu sai hoặc bỏ trống ở lượt làm gần nhất của từng câu.','errors')+noticeBox()+'<section class="rd-history-list">'+(v.items.length?v.items.map(x=>'<article class="rd-error-item"><span class="rd-tag">PART '+x.part+'</span><h3>'+esc(x.question)+'</h3><div class="rd-error-answers"><span>Đã chọn: '+(x.picked==null?'Bỏ trống':letter(x.picked)+' · '+esc(x.options[x.picked]))+'</span><b>Đúng: '+letter(x.answer)+' · '+esc(x.options[x.answer])+'</b></div><p>'+esc(x.explanation)+'</p><a class="rd-link" href="#review/'+esc(x.attemptId)+'/'+x.index+'">Mở bài đọc và lời giải →</a></article>').join(''):'<div class="rd-empty"><h3>Chưa có câu cần ôn</h3><p>Làm bài để hệ thống tự ghi nhận các câu sai.</p><a class="btn btn-primary" href="#overview">Luyện Reading</a></div>')+'</section>'+paging('errors',v));}
function login(){stopTimer();set(top('Luyện đọc hiểu TOEIC','Đăng nhập để lưu bài làm và lịch sử Reading.')+'<div class="rd-empty"><h2>Đăng nhập tài khoản học viên</h2><p>Bạn có thể làm một bài thử hoặc đăng nhập để mở kho đề.</p> <a class="btn btn-primary" href="index.html#trial" onclick="if(typeof openTrial===\'function\'){openTrial(5);return false;}" >Học thử Reading</a> <a class="btn btn-ghost" href="auth.html?next=reading">Đăng nhập →</a> <a class="btn btn-ghost" href="auth.html?mode=register&amp;next=reading">Đăng ký</a></div>');}
async function loadRoute(){
 const token=++ticket;stopTimer();route=readRoute();notice='';loading();
 try{
  if(!user){const r=await fetch('/api/auth/me',{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error('Không tải được tài khoản');const v=await r.json();if(token!==ticket)return;user=v.user;if(!user){login();return;}if(accountEl){accountEl.textContent='Tài khoản';accountEl.href='index.html#profile';}}
  if(route.type==='home'||route.type==='part'){const v=await api('summary');if(token!==ticket)return;summary=v;if(route.type==='home')home();else partPage(route.part);}
  else if(route.type==='history'||route.type==='errors'){const v=await api(route.type+'?page='+route.page);if(token!==ticket)return;route.type==='history'?historyPage(v):errorsPage(v);}
  else{const v=await api('attempts/'+route.id);if(token!==ticket)return;sync(v);if(v.status==='abandoned'){set(top('Bài đã bỏ','Bài làm này không được tính vào lịch sử.')+'<a class="btn btn-primary" href="#overview">Về Reading</a>');return;}if(route.type==='review'&&v.status==='submitted'){reviewIndex=route.index;exam(true);}else if(v.status==='submitted')resultPage();else exam();}
 }catch(e){if(token!==ticket)return;if(e.status===401){user=null;login();return;}set(top('Reading Center','Không tải được nội dung.')+errorMessage(e)+btn('retry','Thử lại','btn btn-primary'));}
}
async function start(config){if(busy)return;if(summary?.active){if(await askNotice('Đang có bài chưa nộp. Mở lại bài đó?'))nav('attempt',summary.active.id);return;}busy=true;try{const a=await api('attempts','POST',config);sync(a);nav('attempt',a.id);}catch(e){alertUser(e.message);if(e.status===409){try{summary=await api('summary');if(summary.active)alertUser('Đang có bài chưa nộp. Tải lại Tổng quan để tiếp tục.');}catch{}}}finally{busy=false;}}
async function mutate(payload){if(busy||!attempt||attempt.status!=='active')return;busy=true;const id=attempt.id,token=ticket;try{const a=await api('attempts/'+id,'PATCH',payload);if(token!==ticket)return;sync(a);notice='';busy=false;if(a.status==='submitted')resultPage();else {exam(false,true);if(Number.isInteger(payload.index))scrollToReadingQuestion();}}catch(e){if(token===ticket)alertUser(e.message);}finally{busy=false;}}
async function submit(auto=false){if(busy||!attempt||attempt.status!=='active')return;const total=flat(attempt).length,left=total-Object.keys(attempt.answers).length;if(!auto&&!await askNotice('Nộp bài Reading? '+(left?'Còn '+left+' câu chưa trả lời.':'Đã trả lời tất cả câu.')))return;busy=true;const id=attempt.id,token=ticket;try{const a=await api('attempts/'+id+'/submit','POST',{});if(token!==ticket)return;sync(a);resultPage();}catch(e){if(token===ticket){alertUser('Chưa nộp được bài: '+e.message);if(auto){setTimeout(()=>{if(attempt?.id===id&&attempt.status==='active')timedOut=false;},5000);}}}finally{busy=false;}}
async function abandon(id){if(busy||!await askNotice('Bỏ bài chưa nộp? Bài này sẽ không tính vào kết quả.'))return;busy=true;try{await api('attempts/'+id+'/abandon','POST',{});await loadRoute();}catch(e){alertUser(e.message);}finally{busy=false;}}
function move(i){if(!attempt)return;const n=flat(attempt).length;i=Math.max(0,Math.min(n-1,i));if(route.type==='review'){reviewIndex=i;if(embedded)history.replaceState(history.state,'',prefix+'/review/'+attempt.id+'/'+i);else history.replaceState(null,'','#review/'+attempt.id+'/'+i);route.index=i;exam(true,true);scrollToReadingQuestion();}else mutate({index:i});}
root.addEventListener('click',e=>{
 const link=e.target.closest('a');
 const href=link?.getAttribute('href');
 if(embedded&&href?.startsWith(prefix+'/')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  e.preventDefault();goReadingPath(href.slice(prefix.length+1));return;
 }
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const action=b.dataset.action,idx=Number(b.dataset.index);
 if(action==='count'){$('rdCount').value=b.dataset.count;syncQuickCounts();}
 else if(action==='full')start({mode:'exam',full:true});
 else if(action==='set-start')start({mode:'exam',setId:b.dataset.id});
 else if(action==='set-practice')start({mode:'practice',setId:b.dataset.id});
 else if(action==='resume')nav('attempt',b.dataset.id);
 else if(action==='abandon')abandon(b.dataset.id);
 else if(action==='retry')loadRoute();
 else if(action==='pane-document'||action==='pane-question')showReadingPane(action.slice(5));
 else if(action==='answer'){const q=flat(attempt)[attempt.index].q;mutate({questionId:q.id,answer:idx});}
 else if(action==='flag'){const q=flat(attempt)[attempt.index].q;mutate({questionId:q.id,flag:!attempt.flags[q.id]});}
 else if(action==='next'||action==='previous')move((route.type==='review'?reviewIndex:attempt.index)+(action==='next'?1:-1));
 else if(action==='jump')move(idx);
 else if(action==='submit')submit();
 else if(action==='review')nav('review',attempt.id,0);
 else if(action==='review-errors'){const i=flat(attempt).findIndex(({q})=>attempt.result.errors.includes(q.id));if(i>=0)nav('review',attempt.id,i);}
 else if(action==='review-jump')nav('review',attempt.id,idx);
 else if(action==='result')nav('attempt',attempt.id);
});
root.addEventListener('change',e=>{if(e.target.id==='rdBook'){const test=$('rdTest');if(test)test.value='';updateCatalog();}else if(e.target.id==='rdTest')updateCatalog();else if(e.target.id==='rdCount')syncQuickCounts();else if(e.target.form?.id==='rdConfig'&&['topic','level'].includes(e.target.name))updateOptions();});
root.addEventListener('submit',e=>{if(e.target.id!=='rdConfig')return;e.preventDefault();const fd=new FormData(e.target),count=Number(fd.get('count'));if(!count)return;start({part:route.part,topic:fd.get('topic'),level:fd.get('level'),count,mode:e.submitter?.value||'practice'});});
if(embedded){
 window.ReadingPractice={open:loadRoute,hide:()=>{ticket++;stopTimer();}};
}else{
 window.addEventListener('hashchange',loadRoute);
 window.addEventListener('pageshow',e=>{if(e.persisted)loadRoute();});
 if(!location.hash)history.replaceState(null,'','#overview');
 loadRoute();
}
})();
