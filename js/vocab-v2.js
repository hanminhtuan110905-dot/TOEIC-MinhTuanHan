/* Loaded before app.js; uses its state and account APIs at render time. */
const VocabularyV2=(()=>{
 const R=VocabRules;
 const f={q:'',level:'',part:'',topic:'',mode:'all'};
 let page=0,sessionV=null,notice='',saving=false,tab='hub',showAllTopics=false;
 const previewProgress=Object.create(null);
 const isPreview=()=>vocabLoad.access==='admin-preview';
 const partNames=['Mô tả ảnh','Hỏi đáp','Hội thoại','Bài nói','Điền câu','Điền đoạn','Đọc hiểu'];
 const levelLabels={Beginner:'Cơ bản',Intermediate:'Trung cấp',Advanced:'Nâng cao'};
 const modeInfo={flash:['01','Lật thẻ, tự đánh giá và ghi nhớ'],choice:['02','Chọn nghĩa đúng của từ tiếng Anh'],listen:['03','Nghe và nhận diện từ'],dictation:['04','Luyện chính tả qua âm thanh'],match:['05','Ghép từ với nghĩa tương ứng'],blank:['06','Dùng từ trong ngữ cảnh'],wordform:['07','Phân biệt các dạng từ trong Part 5']};
 const icons={book:'<path d="M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0 0 4h14M8 7h8M8 11h6"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',sound:'<path d="M3 9v6h4l5 4V5L7 9H3m12-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',review:'<path d="M20 7v5h-5M4 17v-5h5M5 8a8 8 0 0 1 14-2l1 6M4 12l1 6a8 8 0 0 0 14-2"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'};
 const ico=name=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.book)+'</svg>';
 const fmt=n=>Number(n).toLocaleString('vi-VN');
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
 function progress(w){return isPreview()?previewProgress[w.id]:state.vocabState?.[w.id];}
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
 function setAudio(){state.settings.vocabAccent=document.getElementById('v2Accent').value;state.settings.vocabRate=Number(document.getElementById('v2Speed').value);if(!isPreview())saveState();renderView('vocab');}
 function tabs(){
  return '<nav class="vv-nav" aria-label="Điều hướng từ vựng"><button class="'+(tab==='hub'&&!sessionV?'active':'')+'" onclick="VocabularyV2.toTab(\'hub\')">'+ico('grid')+' Tổng quan</button><button class="'+(tab==='browse'&&!sessionV?'active':'')+'" onclick="VocabularyV2.toTab(\'browse\')">'+ico('search')+' Tra từ</button><button onclick="shelfVocab(\'system\')">Bộ từ cũ</button><button onclick="shelfVocab(\'mine\')">Từ của tôi</button></nav>';
 }
 function header(){
  const p=preferences();
  return '<div class="vv-top"><div><span class="eyebrow">TOEIC · VOCABULARY</span><h2>Từ vựng</h2><p>Học từng bước, nhớ lâu hơn mỗi ngày.</p></div><div class="vv-audio" aria-label="Cài đặt phát âm">'+ico('sound')+'<label><span>Giọng đọc</span><select id="v2Accent" onchange="VocabularyV2.setAudio()"><option value="en-US" '+(p.accent==='en-US'?'selected':'')+'>Anh–Mỹ</option><option value="en-GB" '+(p.accent==='en-GB'?'selected':'')+'>Anh–Anh</option></select></label><label><span>Tốc độ</span><select id="v2Speed" onchange="VocabularyV2.setAudio()">'+[.75,1,1.15].map(n=>'<option value="'+n+'" '+(p.rate===n?'selected':'')+'>'+n+'x</option>').join('')+'</select></label></div></div>'+tabs()+(isPreview()?'<div class="vv-preview"><b>Chế độ xem thử Admin</b><span>'+(vocabLoad.masterPublished?'Kho đã xuất bản.':'Có thể xem kho Master bản nháp.')+' Tiến độ xem thử chỉ lưu trong phiên này.</span><a href="auth.html?next=vocab">Vào tài khoản học viên →</a></div>':'')+'<div id="v2Notice" role="status" class="vv-notice">'+clean(notice)+'</div>';
 }
 function stateView(){
  if(vocabLoad.status==='loading')return '<div class="vv-state" role="status"><span class="vv-spinner"></span><h3>Đang tải kho từ vựng</h3><p>Đang kiểm tra phiên đăng nhập và dữ liệu máy chủ.</p></div>';
  if(vocabLoad.status==='guest')return '<div class="vv-state">'+ico('book')+'<h3>Đăng nhập để bắt đầu học</h3><p>Tài khoản quản trị và học viên là hai loại phiên khác nhau. Hãy đăng nhập học viên để học và đồng bộ tiến độ.</p><div class="v2-actions"><a class="btn btn-primary" href="auth.html?next=vocab">Đăng nhập / Đăng ký</a><button class="btn btn-ghost" onclick="retryVocabulary()">Kiểm tra lại</button></div></div>';
  if(vocabLoad.status==='error')return '<div class="vv-state"><h3>Không tải được dữ liệu từ máy chủ</h3><p>Hãy kiểm tra server đang chạy tại localhost:3002 và dùng đúng địa chỉ. Dữ liệu không bị xóa.</p><p class="muted">Chi tiết: '+clean(vocabLoad.error)+'</p><button class="btn btn-primary" onclick="retryVocabulary()">Thử lại</button></div>';
  return '<div class="vv-state"><h3>Chưa có từ vựng khả dụng</h3><p>'+(isPreview()?'Nhập kho Master trong Admin trước khi xem thử.':'Kho chưa được xuất bản. Hãy liên hệ quản trị viên hoặc quay lại sau.')+'</p><div class="v2-actions"><button class="btn btn-ghost" onclick="retryVocabulary()">Tải lại kho</button><button class="btn btn-ghost" onclick="shelfVocab(\'system\')">Mở bộ mẫu</button></div></div>';
 }
 function stats(all){
  const studied=all.filter(w=>progress(w)).length,mastered=all.filter(w=>(progress(w)?.box||0)>=5).length,due=all.filter(w=>R.due(progress(w))).length;
  return {studied,mastered,due,fresh:all.length-studied};
 }
 function meter(studied,total){const percent=total?Math.min(100,Math.round(studied/total*100)):0;return '<div class="vv-meter" aria-label="'+percent+'%"><span style="width:'+percent+'%"></span></div>';}
 function groupCard(kind,value,title,list,desc=''){
  const st=stats(list);
  return '<button class="vv-group" data-kind="'+kind+'" data-value="'+attr(value)+'" onclick="VocabularyV2.selectGroup(this.dataset.kind,this.dataset.value)"><span class="vv-group-top"><span class="vv-glyph">'+ico(kind==='topic'?'book':'grid')+'</span><span class="vv-arrow">↗</span></span><strong>'+clean(title)+'</strong>'+(desc?'<span class="vv-desc">'+clean(desc)+'</span>':'')+'<span class="vv-group-meta"><b>'+fmt(list.length)+' từ</b><small>'+fmt(st.studied)+' đã học</small></span>'+meter(st.studied,list.length)+'</button>';
 }
 function modeCards(list,fromHub){
  const eligible={blank:list.filter(w=>R.blankExample(w)).length,wordform:R.wordForms(list).length};
  return '<div class="vv-mode-grid">'+Object.entries(modes).map(([id,name])=>'<button class="vv-mode" '+(!list.length||Object.hasOwn(eligible,id)&&!eligible[id]?'disabled':'')+' data-mode="'+id+'" onclick="VocabularyV2.startFrom(this.dataset.mode,'+fromHub+')"><span class="vv-mode-no">'+modeInfo[id][0]+'</span><span><strong>'+clean(name)+'</strong><small>'+clean(modeInfo[id][1])+(Object.hasOwn(eligible,id)?' · '+fmt(eligible[id])+' mục':'')+'</small></span><span class="vv-arrow">→</span></button>').join('')+'</div>';
 }
 function renderHub(all){
  const st=stats(all),percent=Math.round(st.mastered/all.length*100);
  const topics=new Map();for(const w of all){for(const t of (w.topics?.length?w.topics:[w.topic]).filter(Boolean)){if(!topics.has(t))topics.set(t,[]);topics.get(t).push(w);}}
  const entries=[...topics.entries()].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'vi'));
  let html='<section class="vv-hero"><div class="vv-hero-copy"><span class="vv-kicker">LỘ TRÌNH CỦA BẠN</span><h3>Mỗi ngày, thêm một<br> bước gần mục tiêu.</h3><p>Bắt đầu với 20 từ, ôn lại đúng lúc và xây dựng vốn từ TOEIC theo ngữ cảnh.</p><div class="vv-hero-actions"><button class="btn vv-white" onclick="VocabularyV2.learnNew()" '+(!st.fresh?'disabled':'')+'>Học từ mới →</button><button class="btn vv-outline" onclick="VocabularyV2.review()" '+(!st.due?'disabled':'')+'>Ôn hôm nay ('+fmt(st.due)+')</button></div></div><div class="vv-hero-progress"><div class="vv-ring" style="--p:'+percent+'%"><div><strong>'+percent+'%</strong><small>Đã thuộc</small></div></div><span>'+fmt(st.mastered)+' / '+fmt(all.length)+' từ</span></div></section>';
  html+='<div class="vv-stats">'+[['Tổng từ',all.length,'book'],['Đã học',st.studied,'grid'],['Đã thuộc',st.mastered,'book'],['Đến hạn ôn',st.due,'review']].map(([label,num,icon])=>'<article><span class="vv-glyph">'+ico(icon)+'</span><div><small>'+label+'</small><strong>'+fmt(num)+'</strong></div></article>').join('')+'</div>';
  html+='<section class="vv-section"><div class="vv-section-head"><div><h3>Học theo cấp độ</h3><p>Chọn nội dung phù hợp với trình độ hiện tại.</p></div></div><div class="vv-levels">'+R.levels.map(l=>groupCard('level',l,levelLabels[l],all.filter(w=>w.level===l),l)).join('')+'</div></section>';
  html+='<section class="vv-section"><div class="vv-section-head"><div><h3>Học theo Part</h3><p>Mỗi từ có thể phục vụ nhiều Part.</p></div></div><div class="vv-parts">'+partNames.map((name,i)=>'<button data-kind="part" data-value="'+(i+1)+'" onclick="VocabularyV2.selectGroup(this.dataset.kind,this.dataset.value)"><b>Part '+(i+1)+'</b><span>'+clean(name)+'</span><small>'+fmt(all.filter(w=>(w.parts||[]).includes(i+1)).length)+' từ</small></button>').join('')+'</div></section>';
  html+='<section class="vv-section"><div class="vv-section-head"><div><h3>Chủ đề từ vựng</h3><p>Học theo tình huống công việc và đời sống.</p></div><button class="vv-link" onclick="VocabularyV2.toggleTopics()">'+(showAllTopics?'Thu gọn':'Tất cả '+entries.length+' chủ đề')+' →</button></div><div class="vv-topics">'+entries.slice(0,showAllTopics?entries.length:8).map(([t,words])=>groupCard('topic',t,t,words)).join('')+'</div></section>';
  html+='<section class="vv-section"><div class="vv-section-head"><div><h3>Luyện tập</h3><p>Chọn cách học phù hợp với mục tiêu hôm nay.</p></div></div>'+modeCards(all,true)+'</section>';
  return html;
 }
 function renderBrowse(all){
  const list=filtered(),topics=[...new Set(all.flatMap(w=>w.topics?.length?w.topics:[w.topic]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));
  page=Math.max(0,Math.min(page,Math.ceil(list.length/PAGE)-1));
  let html='<section class="vv-section vv-browser"><div class="vv-section-head"><div><h3>Tra cứu kho từ</h3><p>'+fmt(list.length)+' / '+fmt(all.length)+' từ phù hợp</p></div><button class="vv-link" onclick="VocabularyV2.reset()">Xóa bộ lọc</button></div><form onsubmit="event.preventDefault();VocabularyV2.filter()"><div class="vv-search">'+ico('search')+'<input aria-label="Tìm từ hoặc nghĩa" id="v2Query" value="'+attr(f.q)+'" placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt..."><button class="btn btn-primary btn-sm">Tìm kiếm</button></div><div class="v2-filters">'+select('v2Level','Cấp độ',R.levels.map(x=>[x,levelLabels[x]]),f.level)+select('v2Part','Part',Array.from({length:7},(_,i)=>[i+1,'Part '+(i+1)]),f.part)+select('v2Topic','Chủ đề',topics.map(x=>[x,x]),f.topic)+'<label>Tiến độ<select id="v2Progress">'+[['all','Tất cả'],['new','Chưa học'],['due','Đến hạn ôn'],['known','Đã thuộc']].map(([v,t])=>'<option value="'+v+'" '+(v===f.mode?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div><button class="btn btn-ghost btn-sm">Áp dụng bộ lọc</button></form></section>';
  html+='<section class="vv-section"><div class="vv-section-head"><h3>Học các từ đã chọn</h3><span class="muted">Tối đa 20 từ / lượt</span></div>'+modeCards(list,false)+'</section>';
  html+='<section class="vv-section vv-browser"><div class="vv-section-head"><h3>Danh sách từ</h3><div class="vv-pages"><button class="btn btn-ghost btn-sm" '+(page===0?'disabled':'')+' onclick="VocabularyV2.page(-1)">←</button><span>'+fmt(page+1)+' / '+fmt(Math.max(1,Math.ceil(list.length/PAGE)))+'</span><button class="btn btn-ghost btn-sm" '+((page+1)*PAGE>=list.length?'disabled':'')+' onclick="VocabularyV2.page(1)">→</button></div></div>';
  html+=list.length?'<div class="vv-word-table"><div class="vv-word-head"><span>Từ / phiên âm</span><span>Nghĩa tiếng Việt</span><span>Cấp độ</span><span></span></div>'+list.slice(page*PAGE,(page+1)*PAGE).map((w,i)=>{const p=preferences(),ipa=(p.accent==='en-GB'?w.ipaUk:w.ipaUs)||w.phonetic;return '<div class="vv-word-row"><div><b>'+clean(w.word)+'</b><small>'+clean(ipa||'')+(w.type?' · '+clean(w.type):'')+'</small></div><div>'+clean(w.meaning)+'</div><span class="vv-level">'+clean(levelLabels[w.level]||'Chưa phân loại')+'</span><div class="vv-word-buttons"><button class="vv-icon-button" title="Nghe phát âm" aria-label="Nghe '+attr(w.word)+'" onclick="VocabularyV2.speakByIndex('+i+')">'+ico('sound')+'</button><button class="btn btn-ghost btn-sm" onclick="VocabularyV2.single('+i+')">Học →</button></div></div>';}).join('')+'</div>':'<p class="vv-empty">Không tìm thấy từ phù hợp. Thử từ khóa hoặc bộ lọc khác.</p>';
  return html+'</section>';
 }
 function render(){
  let body=header();
  if(vocabLoad.status!=='ready')return '<div class="vv-shell">'+body+stateView()+'</div>';
  const all=pool();if(!all.length)return '<div class="vv-shell">'+body+stateView()+'</div>';
  body+=sessionV?'<div class="vv-study">'+renderSession()+'</div>':tab==='browse'?renderBrowse(all):renderHub(all);
  return '<div class="vv-shell">'+body+'</div>';
 }
 function clearFilter(){Object.assign(f,{q:'',level:'',part:'',topic:'',mode:'all'});page=0;}
 function filter(){for(const [k,id] of Object.entries({q:'v2Query',level:'v2Level',part:'v2Part',topic:'v2Topic',mode:'v2Progress'}))f[k]=document.getElementById(id).value;page=0;tab='browse';renderView('vocab');}
 function reset(){clearFilter();renderView('vocab');}
 function leave(){sessionV=null;if('speechSynthesis' in window)speechSynthesis.cancel();}
 function toTab(next){leave();tab=next==='browse'?'browse':'hub';renderView('vocab');}
 function selectGroup(kind,value){if(!['level','part','topic'].includes(kind))return;leave();clearFilter();f[kind]=value;tab='browse';renderView('vocab');window.scrollTo(0,0);}
 function startFrom(mode,fromHub){if(fromHub){clearFilter();tab='hub';}start(mode);}
 function learnNew(){clearFilter();f.mode='new';start('flash');}
 function review(){clearFilter();f.mode='due';start('flash');}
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
 function record(w,r){if(isPreview()){previewProgress[w.id]=R.schedule(previewProgress[w.id],r);sayNotice('Tiến độ xem thử (không lưu vào học viên).');return;}state.vocabState ||= {};state.vocabState[w.id]=R.schedule(state.vocabState[w.id],r);state.xp=(Number(state.xp)||0)+(r===2?5:0);saving=true;saveState();if(account)saveQueue.then(()=>{saving=false;sayNotice('Tiến độ đã lưu.');},()=>{saving=false;sayNotice('Chưa lưu được tiến độ. Hãy kiểm tra kết nối và thử lại.');});else saving=false;}
 function next(){if(!sessionV)return;const s=sessionV;if(s.mode!=='flash'&&s.answered===null)return;s.index++;if(s.index>=s.items.length)s.complete=true;else prepare();if('speechSynthesis' in window)speechSynthesis.cancel();renderView('vocab');}
 function rate(r){const s=sessionV;if(!s||s.mode!=='flash'||!s.flipped||s.complete)return;record(s.items[s.index],r);if(r===2)s.score++;next();}
 function flip(){if(sessionV?.mode==='flash'){sessionV.flipped=!sessionV.flipped;renderView('vocab');}}
 function check(value){const s=sessionV;if(!s||s.answered!==null||s.complete)return;const w=s.items[s.index];const right=['choice','match'].includes(s.mode)?w.meaning:w.word;const correct=R.key(value)===R.key(right);s.answered=correct;if(correct)s.score++;if(s.mode==='match'){s.matched ||= [];s.matched.push(w.id);}record(w,correct?2:0);renderView('vocab');}
 function answer(i){const v=sessionV?.options[i];if(v!=null)check(v);}
 function answerText(){check(document.getElementById('v2Answer')?.value||'');}
 function stop(){leave();renderView('vocab');}
 return {render,filter,reset,review,learnNew,start,startFrom,single,toTab,leave,selectGroup,toggleTopics:()=>{showAllTopics=!showAllTopics;renderView('vocab');},page:n=>{page+=n;renderView('vocab');},setAudio,speak,speakByIndex,flip,rate,answer,answerText,next,stop};
})();