/* Loaded before app.js; uses its state and account APIs at render time. */
const VocabularyV2=(()=>{
 const R=VocabRules;
 const f={q:'',level:'',part:'',topic:'',mode:'all'};
 let page=0,sessionV=null,notice='',saving=false,tab='hub',showAllTopics=false;
 let route={kind:'hub'},groupTitle='',sessionCounter=0,personalEdit=null;
 const sessions=new Map(),previewMine=[];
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
  const ordered=publishedWords.filter(w=>ids.has(w.collectionId));
  const seen=new Set();return ordered.filter(w=>{const k=R.key(w.word);if(!k||seen.has(k))return false;seen.add(k);return true;});
 }
 function progress(w){return isPreview()?previewProgress[w.id]:state.vocabState?.[w.id];}
 function mine(){return isPreview()?previewMine:(Array.isArray(state.myVocab)?state.myVocab:[]);}
 function sourceWords(){return tab==='mine'?mine():pool();}
 function filtered(){return sourceWords().filter(w=>R.matches(w,f)&&(!f.mode||f.mode==='all'||f.mode==='due'&&R.due(progress(w))||f.mode==='new'&&!progress(w)||f.mode==='known'&&(progress(w)?.box||0)>=5));}
 const select=(id,label,values,current)=>'<label>'+label+'<select id="'+id+'"><option value="">Tất cả</option>'+values.map(([value,name])=>'<option value="'+attr(value)+'" '+(String(current)===String(value)?'selected':'')+'>'+clean(name)+'</option>').join('')+'</select></label>';
 function audio(word,accent,rate){
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){sayNotice('Trình duyệt không hỗ trợ phát âm.');return;}
  try{const u=new SpeechSynthesisUtterance(word);u.lang=accent;u.rate=rate;const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase()===accent.toLowerCase()&&v.localService)||voices.find(v=>v.lang.toLowerCase()===accent.toLowerCase());if(voice)u.voice=voice;u.onerror=()=>sayNotice('Không phát được âm thanh. Kiểm tra giọng nói của trình duyệt.');speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){sayNotice('Không phát được âm thanh.');}
 }
 function sayNotice(t){notice=t;const el=document.getElementById('v2Notice');if(el)el.textContent=t;}
 function preferences(){return {accent:state.settings?.vocabAccent==='en-GB'?'en-GB':'en-US',rate:[0.75,1,1.15].includes(state.settings?.vocabRate)?state.settings.vocabRate:1};}
 function speak(example=false,index=null){const w=sessionV&&!sessionV.complete?sessionV.items[sessionV.index]:index===null?null:filtered()[page*PAGE+index];if(!w)return;const p=preferences();audio(example?w.example:w.word,p.accent,p.rate);}
 function speakByIndex(i){const w=filtered()[page*PAGE+i];if(w){const p=preferences();audio(w.word,p.accent,p.rate);}}
 function setAudio(){state.settings.vocabAccent=document.getElementById('v2Accent').value;state.settings.vocabRate=Number(document.getElementById('v2Speed').value);if(!isPreview())saveState();renderView('vocab');}
 function tabs(){
  return '<nav class="vv-nav" aria-label="Điều hướng từ vựng"><button class="'+(tab!=='mine'?'active':'')+'" onclick="VocabularyV2.toTab(\'hub\')">'+ico('grid')+' Tổng quan</button><button class="'+(tab==='mine'?'active':'')+'" onclick="VocabularyV2.toTab(\'mine\')">'+ico('book')+' Từ của tôi'+(mine().length?' ('+fmt(mine().length)+')':'')+'</button></nav>';
 }
 function header(compact=false){
  const p=preferences();
  return '<div class="vv-top '+(compact?'vv-top-compact':'')+'"><div><span class="eyebrow">TOEIC · VOCABULARY</span><h2>'+(compact?'Luyện từ vựng':'Từ vựng')+'</h2>'+(compact?'':'<p>Học từng bước, nhớ lâu hơn mỗi ngày.</p>')+'</div><div class="vv-audio" aria-label="Cài đặt phát âm">'+ico('sound')+'<label><span>Giọng đọc</span><select id="v2Accent" onchange="VocabularyV2.setAudio()"><option value="en-US" '+(p.accent==='en-US'?'selected':'')+'>Anh–Mỹ</option><option value="en-GB" '+(p.accent==='en-GB'?'selected':'')+'>Anh–Anh</option></select></label><label><span>Tốc độ</span><select id="v2Speed" onchange="VocabularyV2.setAudio()">'+[.75,1,1.15].map(n=>'<option value="'+n+'" '+(p.rate===n?'selected':'')+'>'+n+'x</option>').join('')+'</select></label></div></div>'+(compact?'':tabs())+(isPreview()?'<div class="vv-preview"><b>Chế độ xem thử Admin</b><span>'+(vocabLoad.masterPublished?'Kho đã xuất bản.':'Có thể xem kho Master bản nháp.')+' Tiến độ xem thử chỉ lưu trong phiên này.</span><a href="auth.html?next=vocab">Vào tài khoản học viên →</a></div>':'')+'<div id="v2Notice" role="status" class="vv-notice">'+clean(notice)+'</div>';
 }
 function stateView(){
  if(vocabLoad.status==='loading')return '<div class="vv-state" role="status"><span class="vv-spinner"></span><h3>Đang tải kho từ vựng</h3><p>Đang kiểm tra phiên đăng nhập và dữ liệu máy chủ.</p></div>';
  if(vocabLoad.status==='guest')return '<div class="vv-state">'+ico('book')+'<h3>Đăng nhập để bắt đầu học</h3><p>Tài khoản quản trị và học viên là hai loại phiên khác nhau. Hãy đăng nhập học viên để học và đồng bộ tiến độ.</p><div class="v2-actions"><a class="btn btn-primary" href="auth.html?next=vocab">Đăng nhập / Đăng ký</a><button class="btn btn-ghost" onclick="retryVocabulary()">Kiểm tra lại</button></div></div>';
  if(vocabLoad.status==='error')return '<div class="vv-state"><h3>Không tải được dữ liệu từ máy chủ</h3><p>Hãy kiểm tra server đang chạy tại localhost:3002 và dùng đúng địa chỉ. Dữ liệu không bị xóa.</p><p class="muted">Chi tiết: '+clean(vocabLoad.error)+'</p><button class="btn btn-primary" onclick="retryVocabulary()">Thử lại</button></div>';
  return '<div class="vv-state"><h3>Chưa có từ vựng khả dụng</h3><p>'+(isPreview()?'Nhập kho Master trong Admin trước khi xem thử.':'Kho chưa được xuất bản. Hãy liên hệ quản trị viên hoặc quay lại sau.')+'</p><div class="v2-actions"><button class="btn btn-ghost" onclick="retryVocabulary()">Tải lại kho</button></div></div>';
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
 function wordList(list,personal=false){
  page=Math.max(0,Math.min(page,Math.ceil(list.length/PAGE)-1));
  const paging='<div class="vv-pages"><button class="btn btn-ghost btn-sm" '+(page===0?'disabled':'')+' onclick="VocabularyV2.page(-1)">←</button><span>'+fmt(page+1)+' / '+fmt(Math.max(1,Math.ceil(list.length/PAGE)))+'</span><button class="btn btn-ghost btn-sm" '+((page+1)*PAGE>=list.length?'disabled':'')+' onclick="VocabularyV2.page(1)">→</button></div>';
  let html='<section class="vv-section vv-browser"><div class="vv-section-head"><h3>Danh sách từ <span class="vv-count">'+fmt(list.length)+'</span></h3>'+paging+'</div>';
  if(!list.length)return html+'<div class="vv-empty">'+ico('book')+'<p>'+(personal?'Chưa có từ riêng. Thêm từ đầu tiên ở trên nhé.':'Nhóm này chưa có từ phù hợp.')+'</p></div></section>';
  return html+'<div class="vv-word-table"><div class="vv-word-head"><span>Từ / phiên âm</span><span>Nghĩa tiếng Việt</span><span>Tiến độ</span><span></span></div>'+list.slice(page*PAGE,(page+1)*PAGE).map((w,i)=>{const p=preferences(),ipa=(p.accent==='en-GB'?w.ipaUk:w.ipaUs)||w.phonetic;const p0=progress(w),status=!p0?'Chưa học':p0.box>=5?'Đã thuộc':'Đang học';return '<div class="vv-word-row"><div><b>'+clean(w.word)+'</b><small>'+clean(ipa||'')+(w.type?' · '+clean(w.type):'')+'</small></div><div>'+clean(w.meaning)+'</div><span class="vv-level">'+status+'</span><div class="vv-word-buttons"><button class="vv-icon-button" title="Nghe phát âm" aria-label="Nghe '+attr(w.word)+'" onclick="VocabularyV2.speakByIndex('+i+')">'+ico('sound')+'</button><button class="btn btn-ghost btn-sm" onclick="VocabularyV2.single('+i+')">Học</button>'+(personal?'<button class="vv-link" onclick="VocabularyV2.editPersonal('+i+')">Sửa</button><button class="vv-link vv-danger" onclick="VocabularyV2.deletePersonal('+i+')">Xóa</button>':'')+'</div></div>';}).join('')+'</div></section>';
 }
 function renderGroup(){
  const list=filtered(),st=stats(list);
  return '<button class="vv-back-link" onclick="VocabularyV2.backGroup()">← Tổng quan</button><section class="vv-group-banner"><div><span class="eyebrow">'+(route.group==='level'?'CẤP ĐỘ':route.group==='part'?'TOEIC PART':'CHỦ ĐỀ')+'</span><h3>'+clean(groupTitle)+'</h3><p>'+fmt(list.length)+' từ · '+fmt(st.studied)+' đã học · '+fmt(st.due)+' đến hạn ôn</p></div><div class="vv-group-cta"><button class="btn btn-primary" '+(!list.length?'disabled':'')+' onclick="VocabularyV2.start(\'flash\')">Bắt đầu học →</button></div>'+meter(st.studied,list.length)+'</section><section class="vv-section"><div class="vv-section-head"><div><h3>Chọn cách học</h3><p>Mỗi lượt tối đa 20 từ thuộc nhóm này.</p></div></div>'+modeCards(list,false)+'</section>'+wordList(list);
 }
 function renderPersonal(){
  const list=filtered(),st=stats(list),w=mine().find(x=>String(x.id)===personalEdit);
  return '<section class="vv-group-banner"><div><span class="eyebrow">BỘ SƯU TẬP CÁ NHÂN</span><h3>Từ của tôi</h3><p>'+fmt(list.length)+' từ · '+fmt(st.studied)+' đã học · '+fmt(st.due)+' đến hạn ôn</p></div><div class="vv-group-cta"><button class="btn btn-primary" '+(!list.length?'disabled':'')+' onclick="VocabularyV2.start(\'flash\')">Ôn từ của tôi →</button></div>'+meter(st.studied,list.length)+'</section><form class="vv-personal-form" onsubmit="event.preventDefault();VocabularyV2.savePersonal()"><div class="vv-section-head"><div><h3>'+(w?'Chỉnh sửa từ':'Thêm từ mới')+'</h3><p>Lưu từ riêng để học và ôn tập sau.</p></div></div><div class="vv-personal-fields"><label for="vvPersonalWord">Từ tiếng Anh<input id="vvPersonalWord" required maxlength="100" value="'+attr(w?.word||'')+'" placeholder="Ví dụ: negotiate"></label><label for="vvPersonalMeaning">Nghĩa tiếng Việt<input id="vvPersonalMeaning" required maxlength="500" value="'+attr(w?.meaning||'')+'" placeholder="Ví dụ: đàm phán"></label></div><div class="vv-inline-actions"><button class="btn btn-primary">'+(w?'Lưu thay đổi':'＋ Thêm từ')+'</button>'+(w?'<button type="button" class="btn btn-ghost" onclick="VocabularyV2.cancelEdit()">Hủy</button>':'')+'</div></form>'+(list.length?'<section class="vv-section"><div class="vv-section-head"><h3>Luyện tập bộ từ riêng</h3></div>'+modeCards(list,false)+'</section>':'')+wordList(list,true);
 }
 function render(){
  let body=header(!!sessionV);
  if(vocabLoad.status!=='ready')return '<div class="vv-shell">'+body+stateView()+'</div>';
  if(sessionV)return '<div class="vv-shell">'+body+'<div class="vv-study">'+renderSession()+'</div></div>';
  body+=resumeCard();
  if(tab==='mine')return '<div class="vv-shell">'+body+renderPersonal()+'</div>';
  const all=pool();if(!all.length)return '<div class="vv-shell">'+body+stateView()+'</div>';
  body+=tab==='group'?renderGroup():renderHub(all);
  return '<div class="vv-shell">'+body+'</div>';
 }
 function clearFilter(){Object.assign(f,{q:'',level:'',part:'',topic:'',mode:'all'});page=0;}
 function restoreRoute(raw){
  route=AppNavigation.normalizeVocab(raw);
  if('speechSynthesis' in window)speechSynthesis.cancel();
  notice='';personalEdit=null;sessionV=null;
  const visible=route.kind==='session'?route.from:route;
  clearFilter();tab=visible.kind==='mine'?'mine':visible.kind==='group'?'group':'hub';page=visible.page||0;
  if(tab==='group'){f[visible.group]=visible.value;groupTitle=visible.group==='level'?levelLabels[visible.value]||visible.value:visible.group==='part'?'Part '+visible.value+' · '+(partNames[Number(visible.value)-1]||''):visible.value;}
  if(route.kind==='session'){const saved=savedSession();sessionV=sessions.get(route.id)||(saved?.id===route.id?saved:null);}
  if(route.kind==='session'&&!sessionV){route=visible;}
 }
 function originRoute(){return route.kind==='session'?route.from:route;}
 function toTab(next){navigateVocab({kind:next==='mine'?'mine':'hub'});}
 function selectGroup(kind,value){if(['level','part','topic'].includes(kind))navigateVocab({kind:'group',group:kind,value:String(value),page:0});}
 function backGroup(){backVocab({kind:'hub'});}
 function startFrom(mode,fromHub){if(fromHub)clearFilter();start(mode);}
 function learnNew(){clearFilter();f.mode='new';start('flash');}
 function review(){clearFilter();f.mode='due';start('flash');}
 function turnPage(n){const visible=originRoute();if(!['mine','group'].includes(visible.kind))return;n=Math.max(0,Math.min(Math.max(0,Math.ceil(filtered().length/PAGE)-1),page+n));navigateVocab({...visible,page:n},true);}
 function savePersonal(){
  const word=document.getElementById('vvPersonalWord').value.trim(),meaning=document.getElementById('vvPersonalMeaning').value.trim(),words=mine();
  if(!word||!meaning){sayNotice('Nhập đủ từ và nghĩa.');return;}
  if(words.some(w=>R.key(w.word)===R.key(word)&&String(w.id)!==personalEdit)){sayNotice('Từ này đã có trong bộ từ của tôi.');return;}
  const existing=words.find(w=>String(w.id)===personalEdit);
  if(existing)Object.assign(existing,{word,meaning});else words.push({id:'personal-'+Date.now()+'-'+Math.random().toString(36).slice(2,9),word,meaning,type:'',phonetic:'',example:'',topic:'Của tôi'});
  if(!isPreview()){state.myVocab=words;saveState();}
  personalEdit=null;notice=isPreview()?'Đã lưu vào bộ từ xem thử.':'Đã cập nhật bộ từ của tôi.';renderView('vocab');
 }
 function editPersonal(i){const w=filtered()[page*PAGE+i];if(!w)return;personalEdit=String(w.id);renderView('vocab');document.getElementById('vvPersonalWord')?.focus();}
 async function deletePersonal(i){const w=filtered()[page*PAGE+i];if(!w||!await askNotice('Xóa từ này khỏi bộ sưu tập cá nhân?'))return;const words=mine(),at=words.findIndex(x=>x.id===w.id);if(at<0)return;words.splice(at,1);if(!isPreview()){state.myVocab=words;saveState();}personalEdit=null;renderView('vocab');}
 function cancelEdit(){personalEdit=null;renderView('vocab');}
 function distractors(){return [...sourceWords(),...pool()];}
 function order(list){return R.shuffle(list).sort((a,b)=>{const rank=w=>R.due(progress(w))?0:!progress(w)?1:2;return rank(a)-rank(b)||(Number(progress(a)?.due)||0)-(Number(progress(b)?.due)||0);});}
 const sessionStorageKey = () => LS_KEY + '.vocab.' + (account?.id || 'guest');
 let flipping = false;
 function savedSession(){
  if(isPreview() || accountStatus==='loading')return null;
  let local=null;
  try { local=JSON.parse(localStorage.getItem(sessionStorageKey()) || 'null'); } catch {}
  const remote=state.vocabSession;
  const saved=(local?.at||0)>(remote?.at||0)?local:remote;
  const draft=saved?.session;
  if(!draft || !Array.isArray(draft.items) || !draft.items.length || draft.items.length>20 ||
     !Object.hasOwn(modes,draft.mode) || (draft.mode==='match'&&!Array.isArray(draft.matched)) || !Number.isInteger(draft.index) || draft.index<0 || draft.index>=draft.items.length)return null;
  return draft;
 }
 function checkpoint(){
  if(isPreview()||!sessionV)return;
  const saved={at:Date.now(),session:sessionV.complete?null:sessionV};
  state.vocabSession=saved;
  try { localStorage.setItem(sessionStorageKey(),JSON.stringify(saved)); } catch {}
  saveState();
 }
 function resumeSaved(){
  const saved=savedSession();if(!saved)return;
  for(const [word,value] of Object.entries(saved.recentProgress||{})){
   if((Number(value?.lastReviewed)||0)>(Number(state.vocabState?.[word]?.lastReviewed)||0))state.vocabState[word]=value;
  }
  sessions.set(saved.id,saved);
  navigateVocab({kind:'session',id:saved.id,from:saved.from});
 }
 function resumeCard(){
  const saved=savedSession();
  if(!saved)return '';
  const done=saved.mode==='match'?saved.matched.length:saved.index+(saved.answered===null?0:1);
  return '<div class="study-card listening-resume"><div><strong>Buổi học từ vựng đang dở</strong><p>Đã làm '+fmt(done)+'/'+fmt(saved.items.length)+'</p></div><button class="btn btn-primary" onclick="VocabularyV2.resumeSaved()">Tiếp tục buổi học →</button></div>';
 }
 function openSession(s){
  const from=originRoute(),id='s'+Date.now()+'-'+(++sessionCounter);s.id=id;s.from=from;
  sessions.set(id,s);while(sessions.size>30)sessions.delete(sessions.keys().next().value);
  sessionV=s;prepare();checkpoint();navigateVocab({kind:'session',id,from});
 }
 function begin(mode,items){
  if(!items.length){sayNotice('Chưa có từ phù hợp cho chế độ này.');renderView('vocab');return;}
  const s={mode,items,index:0,flipped:false,answered:null,options:[],score:0,complete:false};
  if(mode==='match'){s.rightOrder=R.shuffle(items.map(w=>w.id));s.matched=[];s.mistakes=[];s.selected=null;s.matchFeedback='';}
  openSession(s);
 }
 async function start(mode){
  if(savedSession()&&!await confirmNotice({title:'Buổi học từ vựng đang dở',message:'Bắt đầu buổi mới sẽ thay thế buổi chưa hoàn thành.',accept:'Bắt đầu buổi mới',cancel:'Giữ buổi đang học'}))return;
  if(!modes[mode])return;let list=order(filtered());
  if(mode==='wordform'){
   const available=new Set(list.map(w=>w.id));const forms=R.shuffle(R.wordForms(sourceWords()).filter(x=>available.has(x.word.id))).slice(0,20);
   if(!forms.length){sayNotice('Không có câu họ từ phù hợp bộ lọc. Thử đặt lại bộ lọc.');renderView('vocab');return;}
   openSession({mode,items:forms.map(x=>x.word),forms,index:0,flipped:false,answered:null,options:[],score:0,complete:false});return;
  }
  if(mode==='blank')list=list.filter(w=>R.blankExample(w));
  if(['choice','listen','blank'].includes(mode)){const field=mode==='choice'?'meaning':'word',all=distractors();const selected=[];for(const w of list){if(R.choices(w,all,field).length===4)selected.push(w);if(selected.length===20)break;}list=selected;}
  if(mode==='match'){const seen=new Set();list=list.filter(w=>{const k=R.key(w.meaning);if(!k||seen.has(k))return false;seen.add(k);return true;});if(list.length<2){sayNotice('Cần ít nhất 2 từ có nghĩa khác nhau để ghép.');return;}}
  begin(mode,list.slice(0,mode==='match'?4:20));
 }
 function prepare(){
  const s=sessionV,w=s.items[s.index];s.flipped=false;s.answered=null;s.options=[];
  if(!w)return;
  if(['choice','listen','blank'].includes(s.mode))s.options=R.choices(w,distractors(),s.mode==='choice'?'meaning':'word');
  if(s.mode==='wordform')s.options=R.shuffle(s.forms[s.index].options);
  s.selectedAnswer=null;
 }
 async function single(i){const w=filtered()[page*PAGE+i];if(!w)return;if(savedSession()&&!await askNotice('Bắt đầu lượt mới và thay buổi học từ vựng đang dở?'))return;begin('flash',[w]);}
 const posLabels={n:'Danh từ',v:'Động từ',adj:'Tính từ',adv:'Trạng từ',prep:'Giới từ',conj:'Liên từ','noun phrase':'Cụm danh từ','verb phrase':'Cụm động từ','adj phrase':'Cụm tính từ','prep phrase':'Cụm giới từ','conj phrase':'Cụm liên từ','quantifier phrase':'Cụm chỉ số lượng',phrase:'Cụm từ',clause:'Mệnh đề','phrase fragment':'Thành phần cụm từ'};
 function posName(type){if(!type)return '';return posLabels[type]||String(type).split('/').map(x=>posLabels[x]||x).join(' / ');}
 function posTag(w){return w.type?'<span class="vv-pos">'+clean(posName(w.type))+'</span>':'';}
 function info(w){
  const p=preferences(),ipa=p.accent==='en-GB'?w.ipaUk||w.phonetic:w.ipaUs||w.phonetic,origin=p.accent==='en-GB'?w.ipaUkOrigin:w.ipaUsOrigin;
  return '<p class="muted">'+clean(ipa||'Chưa có IPA')+(origin?.includes('eSpeak')?' (IPA tự động, tham khảo)':'')+' · '+clean(posName(w.type)||'Chưa có từ loại')+'</p>';
 }
 function answerInfo(w){return '<div class="v2-answer"><strong>'+clean(w.word)+'</strong>'+info(w)+'<p><b>'+clean(w.meaning)+'</b></p>'+((w.meanings||[]).filter(x=>x!==w.meaning).length?'<p class="muted">Nghĩa khác: '+clean(w.meanings.filter(x=>x!==w.meaning).join(' · '))+'</p>':'')+(w.example?'<p>'+clean(w.example)+'</p><p class="muted">'+clean(w.exampleVi||'Chưa có bản dịch ví dụ')+'</p><button class="btn btn-ghost btn-sm" onclick="VocabularyV2.speak(true)">Nghe câu ví dụ</button>':'<p class="muted">Chưa có ví dụ được bổ sung.</p>')+'</div>';}
 function renderMatch(s){
  const buttons=(words,side)=>words.map((w,i)=>{const done=s.matched.includes(w.id),selected=side==='left'&&s.selected===w.id;return '<button class="vv-match-option '+(done?'matched':'')+' '+(selected?'selected':'')+'" '+(done?'disabled':'')+' aria-pressed="'+selected+'" onclick="VocabularyV2.matchPick(\''+side+'\','+i+')"><span>'+clean(side==='left'?w.word:w.meaning)+'</span>'+(done?'<span aria-label="Đã ghép">✓</span>':'')+'</button>';}).join('');
  const right=s.rightOrder.map(id=>s.items.find(w=>w.id===id));
  return '<div class="vv-prompt"><span class="vv-kicker-dark">MATCHING</span><h3>Ghép từ với nghĩa</h3><p>Chọn một từ bên trái, sau đó chọn nghĩa tương ứng bên phải.</p></div><div class="vv-match"><div><h4>Tiếng Anh</h4>'+buttons(s.items,'left')+'</div><div><h4>Tiếng Việt</h4>'+buttons(right,'right')+'</div></div><p class="vv-match-feedback '+(s.matchFeedback==='Thử lại nhé.'?'wrong':'')+'" role="status">'+clean(s.matchFeedback||'Đã ghép '+s.matched.length+'/'+s.items.length+' cặp')+'</p>';
 }
 function renderSession(){
  const s=sessionV,total=s.items.length,done=s.mode==='match'?s.matched.length:Math.min(total,s.index+(s.answered!==null?1:0)),pct=Math.round(done/total*100);
  const heading='<div class="vv-lesson-top"><button class="vv-back-link" onclick="VocabularyV2.stop()">← Quay lại</button><div><span>'+clean(modes[s.mode])+'</span><small>'+fmt(s.complete?total:s.mode==='match'?s.matched.length:Math.min(s.index+1,total))+' / '+fmt(total)+(s.mode==='match'?' cặp':' từ')+'</small></div></div><div class="vv-lesson-progress" role="progressbar" aria-label="Tiến độ bài học" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+done+'"><span style="width:'+pct+'%"></span></div>';
  if(s.complete)return heading+'<section class="vv-lesson-card vv-finish"><div class="vv-finish-mark">✓</div><span class="eyebrow">HOÀN THÀNH</span><h3>Tốt lắm!</h3><p>Bạn đã hoàn thành lượt học này.</p><div class="vv-result-stats"><div><strong>'+fmt(total)+'</strong><small>Đã luyện</small></div><div><strong>'+fmt(s.score)+'</strong><small>Đúng / nhớ ngay</small></div><div><strong>'+Math.round(s.score/total*100)+'%</strong><small>Kết quả</small></div></div><button class="btn btn-primary" onclick="VocabularyV2.stop()">Về trang trước →</button></section>';
  const w=s.items[s.index];let html=heading+'<section class="vv-lesson-card">';
  if(s.mode==='match')return html+renderMatch(s)+'</section>';
  if(s.mode==='flash'){
   const compact=matchMedia('(max-width: 640px)').matches;
   html+='<div class="vv-prompt"><span class="vv-kicker-dark">FLASHCARD</span><h3>Ghi nhớ từ vựng</h3><p>Đọc từ và thử nhớ nghĩa trước khi lật thẻ.</p></div><button class="vv-flashcard '+(s.flipped?'revealed':'')+'" onclick="VocabularyV2.flip()"><span>'+ (s.flipped?'NGHĨA TIẾNG VIỆT':'TIẾNG ANH')+'</span><strong>'+clean(s.flipped?w.meaning:w.word)+'</strong><small>'+clean(s.flipped?w.word:(preferences().accent==='en-GB'?w.ipaUk:w.ipaUs)||w.phonetic||'')+'</small>'+(!s.flipped?posTag(w):'')+'<span class="vv-flip-hint">↻ '+(s.flipped?'Lật lại':'Chạm để xem nghĩa')+'</span></button><div class="vv-center"><button class="vv-listen-small" onclick="VocabularyV2.speak()">'+ico('sound')+' Nghe phát âm</button></div>';
   if(s.flipped){
    const ratings='<div class="vv-rate-grid"><button class="vv-rate bad" onclick="VocabularyV2.rate(0)">Chưa nhớ<small>Ôn lại sau 10 phút</small></button><button class="vv-rate unsure" onclick="VocabularyV2.rate(1)">Còn mơ hồ<small>Ôn lại ngày mai</small></button><button class="vv-rate good" onclick="VocabularyV2.rate(2)">Đã nhớ<small>Tăng khoảng cách ôn</small></button></div>';
    const details=answerInfo(w);
    html+=compact?ratings+'<details class="vv-flash-details"><summary>Ví dụ và ghi chú từ</summary>'+details+'</details>':details+ratings;
   }
   return html+'</section>';
  }
  const listening=s.mode==='listen'||s.mode==='dictation';
  const instruction={choice:'Chọn nghĩa tiếng Việt chính xác.',listen:'Nghe phát âm và chọn từ tiếng Anh.',dictation:'Nghe từ và nhập chính xác những gì bạn nghe.',blank:'Chọn từ hoặc cụm từ hoàn thành câu.',wordform:'Chọn dạng từ phù hợp với vị trí trống.'}[s.mode];
  html+='<div class="vv-prompt"><span class="vv-kicker-dark">'+clean(modes[s.mode])+'</span><p>'+clean(instruction)+'</p>';
  if(listening)html+='<button class="vv-sound-orb" aria-label="Phát âm" onclick="VocabularyV2.speak()">'+ico('sound')+'</button><small>Nhấn để nghe lại</small>';
  else if(s.mode==='blank'||s.mode==='wordform'){const sentence=s.mode==='blank'?R.blankExample(w):s.forms[s.index].question;html+='<h3 class="vv-sentence">'+clean(sentence).replace('_____','<span class="vv-blank">_____</span>')+'</h3>';}
  else html+='<h3 class="vv-question-word">'+clean(w.word)+'</h3>'+posTag(w)+'<button class="vv-listen-small" onclick="VocabularyV2.speak()">'+ico('sound')+' Nghe từ</button>';
  html+='</div>';
  if(s.mode==='dictation'){
   html+='<form class="vv-dictation" onsubmit="event.preventDefault();VocabularyV2.answerText()"><label for="v2Answer">Câu trả lời của bạn</label><input type="text" id="v2Answer" placeholder="Nhập từ tiếng Anh..." autocomplete="off" autocapitalize="none" spellcheck="false" required value="'+attr(s.selectedAnswer||'')+'" '+(s.answered!==null?'disabled':'')+'><p class="muted">Nhấn Enter để kiểm tra.</p>'+(s.answered===null?'<button class="btn btn-primary">Kiểm tra đáp án →</button>':'')+'</form>';
  }else{
   const right=s.mode==='choice'?w.meaning:w.word;
   html+='<div class="vv-answer-grid">'+s.options.map((v,i)=>{let cls='';if(s.answered!==null){if(R.key(v)===R.key(right))cls='correct';else if(v===s.selectedAnswer)cls='incorrect';else cls='inactive';}return '<button class="vv-choice '+cls+'" '+(s.answered!==null?'disabled':'')+' onclick="VocabularyV2.answer('+i+')"><span class="vv-option-letter">'+String.fromCharCode(65+i)+'</span><span>'+clean(v)+'</span>'+(cls==='correct'?'<b>✓</b>':cls==='incorrect'?'<b>×</b>':'')+'</button>';}).join('')+'</div>';
  }
  if(s.answered!==null)html+='<div class="vv-feedback '+(s.answered?'correct':'incorrect')+'"><strong>'+(s.answered?'✓ Chính xác!':'× Chưa đúng')+'</strong><span>'+(s.answered?'Tiếp tục phát huy nhé.':'Xem đáp án và ghi nhớ từ này.')+'</span></div>'+answerInfo(w)+'<div class="vv-continue"><button class="btn btn-primary" onclick="VocabularyV2.next()">Tiếp tục →</button></div>';
  return html+'</section>';
 }
 function matchPick(side,i){
  const s=sessionV;if(!s||s.mode!=='match'||s.complete)return;
  const id=side==='left'?s.items[i]?.id:s.rightOrder[i];if(id==null||s.matched.includes(id))return;
  if(side==='left'){s.selected=id;s.matchFeedback='Chọn nghĩa tương ứng bên phải.';checkpoint();renderView('vocab');return;}
  if(s.selected==null){s.matchFeedback='Chọn một từ tiếng Anh trước.';renderView('vocab');return;}
  const w=s.items.find(x=>x.id===s.selected);if(!w)return;
  if(id!==s.selected){if(!s.mistakes.includes(w.id)){s.mistakes.push(w.id);record(w,0);}s.matchFeedback='Thử lại nhé.';checkpoint();renderView('vocab');return;}
  s.matched.push(w.id);if(!s.mistakes.includes(w.id)){s.score++;record(w,2);}s.selected=null;s.matchFeedback='Ghép đúng!';s.index=s.matched.length;
  if(s.matched.length===s.items.length)s.complete=true;checkpoint();renderView('vocab');
 }
 function record(w,r){if(isPreview()){previewProgress[w.id]=R.schedule(previewProgress[w.id],r);sayNotice('Tiến độ xem thử (không lưu vào học viên).');return;}state.vocabState ||= {};state.vocabState[w.id]=R.schedule(state.vocabState[w.id],r);sessionV.recentProgress ||= Object.create(null);sessionV.recentProgress[w.id]=state.vocabState[w.id];state.xp=(Number(state.xp)||0)+(r===2?5:0);saving=true;checkpoint();if(account)saveQueue.then(()=>{saving=false;sayNotice('Tiến độ đã lưu.');},()=>{saving=false;sayNotice('Chưa lưu được tiến độ. Hãy kiểm tra kết nối và thử lại.');});else saving=false;}
 function next(){if(!sessionV||sessionV.complete||sessionV.mode==='match')return;const s=sessionV;if(s.mode!=='flash'&&s.answered===null)return;s.index++;if(s.index>=s.items.length)s.complete=true;else prepare();checkpoint();if('speechSynthesis' in window)speechSynthesis.cancel();renderView('vocab');animateFlash(false);}
 function rate(r){
  const s=sessionV;if(!s||s.mode!=='flash'||!s.flipped||s.complete)return;
  record(s.items[s.index],r);if(r===2)s.score++;next();
  if(!matchMedia('(max-width: 640px)').matches)return;
  const card=document.querySelector('.vv-flashcard');
  if(card&&card.getBoundingClientRect().top<68)card.scrollIntoView({block:'start',behavior:'instant'});
  card?.focus({preventScroll:true});
 }
 function animateFlash(flip){
  const card=document.querySelector('.vv-flashcard');
  if(!card?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion==='reduce')return;
  card.animate(flip?[{transform:'perspective(900px) rotateY(-58deg)',opacity:.6},{transform:'perspective(900px) rotateY(0)',opacity:1}]
   :[{transform:'translateX(12px)',opacity:.7},{transform:'translateX(0)',opacity:1}],{duration:190,easing:'ease-out'});
 }
 async function flip(){
  const current=sessionV;
  if(current?.mode!=='flash'||flipping)return;
  const card=document.querySelector('.vv-flashcard');
  flipping=true;
  try {
   const doAnimate=card?.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.dataset.motion!=='reduce';
   if(doAnimate)await card.animate([{transform:'perspective(900px) rotateY(0)'},{transform:'perspective(900px) rotateY(58deg)',opacity:.65}],{duration:120,easing:'ease-in',fill:'forwards'}).finished;
   if(sessionV!==current||currentView!=='vocab')return;
   current.flipped=!current.flipped;
   checkpoint();
   renderView('vocab');
   document.querySelector('.vv-flashcard')?.focus({preventScroll:true});
   animateFlash(true);
  } catch { /* A view change can interrupt an animation. */ } finally { flipping=false; }
 }
 function check(value){const s=sessionV;if(!s||s.mode==='match'||s.answered!==null||s.complete)return;const w=s.items[s.index];const right=['choice','match'].includes(s.mode)?w.meaning:w.word;const correct=R.key(value)===R.key(right);s.answered=correct;s.selectedAnswer=value;if(correct)s.score++;if(s.mode==='match'){s.matched ||= [];s.matched.push(w.id);}record(w,correct?2:0);renderView('vocab');}
 function answer(i){const v=sessionV?.options[i];if(v!=null)check(v);}
 function answerText(){check(document.getElementById('v2Answer')?.value||'');}
 function stop(){if(!sessionV)return;backVocab(sessionV.from||{kind:'hub'});}
 return {render,restoreRoute,resumeSaved,review,learnNew,start,startFrom,single,toTab,selectGroup,backGroup,toggleTopics:()=>{showAllTopics=!showAllTopics;renderView('vocab');},page:turnPage,setAudio,speak,speakByIndex,flip,rate,answer,answerText,next,stop,matchPick,savePersonal,editPersonal,deletePersonal,cancelEdit};
})();
