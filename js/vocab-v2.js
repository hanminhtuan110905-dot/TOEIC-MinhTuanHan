/* Loaded before app.js; uses its state and account APIs at render time. */
const VocabularyV2=(()=>{
 const R=VocabRules;
 const f={q:'',level:'',part:'',topic:'',mode:'all'};
 let page=0,sessionV=null,notice='',saving=false;
 const PAGE=25;
 const modes={flash:'Flashcard',choice:'Chọn nghĩa',listen:'Nghe chọn từ',dictation:'Nghe & gõ',match:'Ghép từ – nghĩa',blank:'Điền từ',wordform:'Họ từ (Part 5)'};
 const clean=s=>esc(s);
 const attr=s=>clean(s).replace(/<br>/g,' ');
 function pool(){
  // Prefer master; deduplicate across existing collections without deleting any source.
  const ids=new Set(publishedCollections.filter(c=>c.masterKey==='toeic-master-v2').map(c=>c.id));
  const ordered=[...publishedWords.filter(w=>ids.has(w.collectionId)),...publishedWords.filter(w=>!ids.has(w.collectionId))];
  const seen=new Set();return ordered.filter(w=>{const k=R.key(w.word);if(!k||seen.has(k))return false;seen.add(k);return true;});
 }
 function progress(w){return state.vocabState?.[w.id];}
 function filtered(){return pool().filter(w=>R.matches(w,f)&&(!f.mode||f.mode==='all'||f.mode==='due'&&R.due(progress(w))||f.mode==='new'&&!progress(w)||f.mode==='known'&&(progress(w)?.box||0)>=5));}
 const select=(id,label,values,current)=>'<label>'+label+'<select id="'+id+'"><option value="">Tất cả</option>'+values.map(([value,name])=>'<option value="'+attr(value)+'" '+(String(current)===String(value)?'selected':'')+'>'+clean(name)+'</option>').join('')+'</select></label>';
 function audio(word,accent,rate){
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){sayNotice('Trình duyệt không hỗ trợ phát âm.');return;}
  try{const u=new SpeechSynthesisUtterance(word);u.lang=accent;u.rate=rate;const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase()===accent.toLowerCase()&&v.localService)||voices.find(v=>v.lang.toLowerCase()===accent.toLowerCase());if(voice)u.voice=voice;u.onerror=()=>sayNotice('Không phát được âm thanh. Kiểm tra giọng nói của trình duyệt.');speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){sayNotice('Không phát được âm thanh.');}
 }
 function sayNotice(t){notice=t;const el=document.getElementById('v2Notice');if(el)el.textContent=t;}
 function preferences(){return {accent:state.settings?.vocabAccent==='en-GB'?'en-GB':'en-US',rate:[0.75,1,1.15].includes(state.settings?.vocabRate)?state.settings.vocabRate:1};}
 function speak(example=false,index=null){const w=sessionV?sessionV.items[sessionV.index]:filtered()[page*PAGE+index];if(!w)return;const p=preferences();audio(example?w.example:w.word,p.accent,p.rate);}
 function speakByIndex(i){const w=filtered()[page*PAGE+i];if(w){const p=preferences();audio(w.word,p.accent,p.rate);}}
 function setAudio(){state.settings.vocabAccent=document.getElementById('v2Accent').value;state.settings.vocabRate=Number(document.getElementById('v2Speed').value);saveState();renderView('vocab');}
 function tabs(){return '<div class="shelf-tabs"><button class="active" onclick="shelfVocab(\'v2\')">Kho V2</button><button onclick="shelfVocab(\'system\')">Bộ từ cũ / mẫu</button><button onclick="shelfVocab(\'mine\')">Từ của tôi</button></div>';}
 function header(){const p=preferences();return '<div class="study-header"><span class="eyebrow">VOCABULARY V2</span><h2>Kho từ vựng TOEIC</h2><p>Học theo chủ đề, cấp độ, Part và lịch ôn cá nhân.</p></div>'+tabs()+'<div class="v2-actions"><label>Giọng đọc <select id="v2Accent" onchange="VocabularyV2.setAudio()"><option value="en-US" '+(p.accent==='en-US'?'selected':'')+'>Anh–Mỹ</option><option value="en-GB" '+(p.accent==='en-GB'?'selected':'')+'>Anh–Anh</option></select></label><label>Tốc độ <select id="v2Speed" onchange="VocabularyV2.setAudio()">'+[.75,1,1.15].map(n=>'<option value="'+n+'" '+(p.rate===n?'selected':'')+'>'+n+'x</option>').join('')+'</select></label><span id="v2Notice" role="status" class="muted">'+clean(notice)+'</span></div>';}
 function render(){
  if(sessionV)return header()+renderSession();
  const all=pool(),studied=all.filter(w=>progress(w)).length,mastered=all.filter(w=>(progress(w)?.box||0)>=5).length,review=all.filter(w=>R.due(progress(w))).length;
  const list=filtered(),topics=[...new Set(all.flatMap(w=>w.topics?.length?w.topics:[w.topic]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));
  page=Math.max(0,Math.min(page,Math.ceil(list.length/PAGE)-1));
  let html=header()+'<div class="v2-metrics">'+[['Tổng từ',all.length],['Đã học',studied],['Đã thuộc',mastered],['Đến hạn ôn',review]].map(([s,n])=>'<div class="v2-box"><span class="muted">'+s+'</span><strong>'+n.toLocaleString('vi-VN')+'</strong></div>').join('')+'</div>';
  if(!all.length)return html+'<div class="v2-box"><h3>Kho V2 chưa được xuất bản</h3><p>'+(!account?'Đăng nhập để học dữ liệu đã xuất bản và lưu tiến độ.':'Admin cần nhập và xuất bản bộ Master. Bộ từ mẫu vẫn dùng được.')+'</p><button class="btn btn-ghost" onclick="shelfVocab(\'system\')">Mở bộ mẫu</button></div>';
  html+='<form class="v2-box" onsubmit="event.preventDefault();VocabularyV2.filter()"><h3>Chọn nội dung học</h3><div class="v2-filters"><label>Từ hoặc nghĩa<input id="v2Query" value="'+attr(f.q)+'" placeholder="deadline, hợp đồng..."></label>'+select('v2Level','Cấp độ',R.levels.map(x=>[x,x]),f.level)+select('v2Part','Part',Array.from({length:7},(_,i)=>[i+1,'Part '+(i+1)]),f.part)+select('v2Topic','Chủ đề',topics.map(x=>[x,x]),f.topic)+'<label>Tiến độ<select id="v2Progress">'+[['all','Tất cả'],['new','Chưa học'],['due','Đến hạn ôn'],['known','Đã thuộc']].map(([v,t])=>'<option value="'+v+'" '+(v===f.mode?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div><div class="v2-actions"><button class="btn btn-primary btn-sm">Áp dụng bộ lọc</button><button type="button" class="btn btn-ghost btn-sm" onclick="VocabularyV2.reset()">Đặt lại</button><button type="button" class="btn btn-ghost btn-sm" onclick="VocabularyV2.review()">Ôn hôm nay</button></div></form>';
  html+='<div class="v2-box"><h3>Chọn chế độ · '+list.length+' mục phù hợp</h3><p class="muted">Mỗi lượt tối đa 20 từ; ưu tiên từ đến hạn rồi đến từ mới.</p><div class="v2-modes">'+Object.entries(modes).map(([id,name])=>'<button class="btn btn-ghost" '+(!list.length?'disabled':'')+' onclick="VocabularyV2.start(\''+id+'\')">'+name+'</button>').join('')+'</div><p class="muted">Luyện điền từ chỉ dùng ví dụ có chứa nguyên từ. Họ từ sử dụng bộ câu luyện riêng được biên soạn cho Part 5.</p></div>';
  html+='<div class="v2-box"><div class="v2-actions"><h3>Danh sách từ</h3><span>Trang '+(page+1)+'/'+Math.max(1,Math.ceil(list.length/PAGE))+'</span><button class="btn btn-ghost btn-sm" '+(page===0?'disabled':'')+' onclick="VocabularyV2.page(-1)">Trước</button><button class="btn btn-ghost btn-sm" '+((page+1)*PAGE>=list.length?'disabled':'')+' onclick="VocabularyV2.page(1)">Sau</button></div><div class="v2-list">'+list.slice(page*PAGE,(page+1)*PAGE).map((w,i)=>'<div class="v2-word"><div><b>'+clean(w.word)+'</b> <small>'+clean(w.type||'')+'</small><p>'+clean(w.meaning)+'</p><small>'+clean(w.level||'')+' · '+clean((w.topics||[w.topic]).filter(Boolean).join(', '))+'</small></div><button class="btn btn-ghost btn-sm" aria-label="Phát âm" onclick="VocabularyV2.speakByIndex('+i+')">Nghe</button><button class="btn btn-ghost btn-sm" onclick="VocabularyV2.single('+i+')">Học</button></div>').join('')+'</div></div>';
  return html;
 }
 function filter(){for(const [k,id] of Object.entries({q:'v2Query',level:'v2Level',part:'v2Part',topic:'v2Topic',mode:'v2Progress'}))f[k]=document.getElementById(id).value;page=0;renderView('vocab');}
 function reset(){Object.assign(f,{q:'',level:'',part:'',topic:'',mode:'all'});page=0;renderView('vocab');}
 function review(){Object.assign(f,{q:'',level:'',part:'',topic:'',mode:'due'});page=0;start('flash');}
 function order(list){return [...list].sort((a,b)=>{const rank=w=>R.due(progress(w))?0:!progress(w)?1:2;return rank(a)-rank(b)||(Number(progress(a)?.due)||0)-(Number(progress(b)?.due)||0);});}
 function begin(mode,items){
  if(!items.length){sayNotice('Chưa có từ phù hợp cho chế độ này.');renderView('vocab');return;}
  sessionV={mode,items,index:0,flipped:false,answered:null,options:[],score:0,complete:false};prepare();renderView('vocab');
 }
 function start(mode){
  if(!modes[mode])return;let list=order(filtered());
  if(mode==='wordform'){
   const available=new Set(list.map(w=>w.id));const forms=R.shuffle(R.wordForms(pool()).filter(x=>available.has(x.word.id))).slice(0,20);
   if(!forms.length){sayNotice('Không có câu họ từ phù hợp bộ lọc. Thử đặt lại bộ lọc.');renderView('vocab');return;}
   sessionV={mode,items:forms.map(x=>x.word),forms,index:0,flipped:false,answered:null,options:[],score:0,complete:false};prepare();renderView('vocab');return;
  }
  if(mode==='blank')list=list.filter(w=>R.blankExample(w));
  if(['choice','listen','blank'].includes(mode)){const field=mode==='choice'?'meaning':'word',all=pool();const selected=[];for(const w of list){if(R.choices(w,all,field).length===4)selected.push(w);if(selected.length===20)break;}list=selected;}
  if(mode==='match'){const seen=new Set();list=list.filter(w=>{const k=R.key(w.meaning);if(!k||seen.has(k))return false;seen.add(k);return true;});if(list.length<2){sayNotice('Cần ít nhất 2 từ có nghĩa khác nhau để ghép.');return;}}
  begin(mode,list.slice(0,mode==='match'?4:20));
 }
 function prepare(){
  const s=sessionV,w=s.items[s.index];s.flipped=false;s.answered=null;s.options=[];
  if(!w)return;
  if(['choice','listen','blank'].includes(s.mode))s.options=R.choices(w,pool(),s.mode==='choice'?'meaning':'word');
  if(s.mode==='wordform')s.options=R.shuffle(s.forms[s.index].options);
  if(s.mode==='match')s.options=R.shuffle(s.items.filter(x=>!s.matched?.includes(x.id)).map(x=>x.meaning).filter((x,i,a)=>a.indexOf(x)===i));
 }
 function single(i){const w=filtered()[page*PAGE+i];if(w)begin('flash',[w]);}
 function info(w){
  const p=preferences(),ipa=p.accent==='en-GB'?w.ipaUk||w.phonetic:w.ipaUs||w.phonetic,origin=p.accent==='en-GB'?w.ipaUkOrigin:w.ipaUsOrigin;
  return '<p class="muted">'+clean(ipa||'Chưa có IPA')+(origin?.includes('eSpeak')?' (IPA tự động, tham khảo)':'')+' · '+clean(w.type||'Chưa có từ loại')+'</p>';
 }
 function answerInfo(w){return '<div class="v2-answer"><strong>'+clean(w.word)+'</strong>'+info(w)+'<p><b>'+clean(w.meaning)+'</b></p>'+((w.meanings||[]).filter(x=>x!==w.meaning).length?'<p class="muted">Nghĩa khác: '+clean(w.meanings.filter(x=>x!==w.meaning).join(' · '))+'</p>':'')+(w.example?'<p>'+clean(w.example)+'</p><p class="muted">'+clean(w.exampleVi||'Chưa có bản dịch ví dụ')+'</p><button class="btn btn-ghost btn-sm" onclick="VocabularyV2.speak(true)">Nghe câu ví dụ</button>':'<p class="muted">Chưa có ví dụ được bổ sung.</p>')+'</div>';}
 function renderSession(){
  const s=sessionV;if(s.complete)return '<div class="v2-box"><h2>Hoàn thành lượt học</h2><p>'+s.items.length+' mục · '+s.score+' lượt nhớ / trả lời đúng</p><p class="muted">Lịch ôn đã cập nhật. '+(saving?'Đang lưu tiến độ.':'')+'</p><button class="btn btn-primary" onclick="VocabularyV2.stop()">Về kho từ vựng</button></div>';
  const w=s.items[s.index];let html='<div class="v2-box"><div class="v2-actions"><button class="btn btn-ghost btn-sm" onclick="VocabularyV2.stop()">← Kho từ</button><b>'+modes[s.mode]+' · '+(s.index+1)+'/'+s.items.length+'</b></div><progress max="'+s.items.length+'" value="'+s.index+'"></progress>';
  if(s.mode==='flash'){
   html+='<button class="v2-flash" onclick="VocabularyV2.flip()"><span class="eyebrow">'+(s.flipped?'NGHĨA':'TỪ VỰNG')+'</span><strong>'+clean(s.flipped?w.meaning:w.word)+'</strong><span>'+clean(s.flipped?w.example||'':(preferences().accent==='en-GB'?w.ipaUk:w.ipaUs)||w.phonetic||'')+'</span><small>Nhấn để lật thẻ</small></button><div class="v2-actions"><button class="btn btn-ghost" onclick="VocabularyV2.speak()">Nghe từ</button></div>';
   if(s.flipped)html+=answerInfo(w)+'<div class="v2-actions"><button class="btn btn-ghost" onclick="VocabularyV2.rate(0)">Chưa nhớ</button><button class="btn btn-ghost" onclick="VocabularyV2.rate(1)">Còn mơ hồ</button><button class="btn btn-primary" onclick="VocabularyV2.rate(2)">Đã nhớ</button></div>';
  }else{
   if(s.mode==='listen'||s.mode==='dictation')html+='<h3>Nghe phát âm và '+(s.mode==='dictation'?'gõ từ':'chọn từ')+'</h3><button class="btn btn-primary" onclick="VocabularyV2.speak()">Phát âm</button>';
   else if(s.mode==='blank')html+='<h3>'+clean(R.blankExample(w))+'</h3>';
   else if(s.mode==='wordform')html+='<h3>'+clean(s.forms[s.index].question)+'</h3><p class="muted">Chọn dạng từ phù hợp với vị trí trống.</p>';
   else html+='<h3>'+clean(w.word)+'</h3>';
   if(s.answered===null){
    if(s.mode==='dictation')html+='<form onsubmit="event.preventDefault();VocabularyV2.answerText()"><label>Nhập từ tiếng Anh<input id="v2Answer" autocomplete="off" spellcheck="false" required></label><button class="btn btn-primary">Kiểm tra</button></form>';
    else html+='<div class="v2-options">'+s.options.map((v,i)=>'<button class="btn btn-ghost" onclick="VocabularyV2.answer('+i+')">'+clean(v)+'</button>').join('')+'</div>';
   }else html+='<h3 class="'+(s.answered?'v2-good':'v2-wrong')+'">'+(s.answered?'Chính xác!':'Chưa đúng')+'</h3>'+answerInfo(w)+'<button class="btn btn-primary" onclick="VocabularyV2.next()">Tiếp tục →</button>';
  }
  return html+'</div>';
 }
 function record(w,r){state.vocabState ||= {};state.vocabState[w.id]=R.schedule(state.vocabState[w.id],r);state.xp=(Number(state.xp)||0)+(r===2?5:0);saving=true;saveState();if(account)saveQueue.then(()=>{saving=false;sayNotice('Tiến độ đã lưu.');},()=>{saving=false;sayNotice('Chưa lưu được tiến độ. Hãy kiểm tra kết nối và thử lại.');});else saving=false;}
 function next(){if(!sessionV)return;const s=sessionV;if(s.mode!=='flash'&&s.answered===null)return;s.index++;if(s.index>=s.items.length)s.complete=true;else prepare();if('speechSynthesis' in window)speechSynthesis.cancel();renderView('vocab');}
 function rate(r){const s=sessionV;if(!s||s.mode!=='flash'||!s.flipped||s.complete)return;record(s.items[s.index],r);if(r===2)s.score++;next();}
 function flip(){if(sessionV?.mode==='flash'){sessionV.flipped=!sessionV.flipped;renderView('vocab');}}
 function check(value){const s=sessionV;if(!s||s.answered!==null||s.complete)return;const w=s.items[s.index];const right=['choice','match'].includes(s.mode)?w.meaning:w.word;const correct=R.key(value)===R.key(right);s.answered=correct;if(correct)s.score++;if(s.mode==='match'){s.matched ||= [];s.matched.push(w.id);}record(w,correct?2:0);renderView('vocab');}
 function answer(i){const v=sessionV?.options[i];if(v!=null)check(v);}
 function answerText(){check(document.getElementById('v2Answer')?.value||'');}
 function stop(){sessionV=null;if('speechSynthesis' in window)speechSynthesis.cancel();renderView('vocab');}
 return {render,filter,reset,review,start,single,page:n=>{page+=n;renderView('vocab');},setAudio,speak,speakByIndex,flip,rate,answer,answerText,next,stop};
})();