"use strict";

const learningCount = new Intl.NumberFormat("vi-VN");
const historyState = {skill:"all", page:0, total:0, reading:[], accountId:null, busy:false, error:""};

function learningHero(title, description, tone, number, label) {
  return '<div class="study-hero progress-hero learning-' + tone + '"><div><h2>' + title +
    '</h2><p>' + description + '</p></div><div class="study-hero-tile"><strong>' + number + '</strong><span>' + label + '</span></div></div>';
}

function viewErrorJournal() {
  const questions = new Map(allQuestions().map(q => [q.id,q]));
  const entries = state.errors.flatMap(error => questions.has(error.qid) ? [{error, question:questions.get(error.qid)}] : []);
  const cards = entries.map(({question:q,error:e}) => {
    const streak = Math.max(0,Math.min(2,Number(e.correctStreak)||0));
    const answer = q.options?.[q.answer] || e.answerText;
    const explanation=q.explanation || e.explanation;
    return '<article class="study-card journal-card"><div class="journal-top"><span class="learning-chip tone-rose">Part ' +
      Number(q.part) + '</span><span class="journal-score">' + streak + '/2 lần đúng liên tiếp</span></div><h3>' + esc(q.question) +
      '</h3>' + (answer ? '<p class="journal-answer"><b>Đáp án:</b> ' + esc(answer) + '</p>' : '') +
      (explanation ? '<p>' + esc(explanation) + '</p>' : '') + '<label for="journal-note-' + Number(q.id) + '">Ghi chú của bạn</label>' +
      '<textarea rows="2" id="journal-note-' + Number(q.id) + '" onchange="saveNote(' + Number(q.id) + ',this.value)">' +
      esc(e.note || '') + '</textarea><button class="btn btn-primary btn-sm" onclick="reviewError(' + Number(q.id) + ')">Luyện lại câu này →</button></article>';
  }).join("");
  return '<section class="study-screen"><div class="study-page-head"><h1>Sổ lỗi sai</h1></div>' +
    learningHero("Ôn lại để nhớ lâu", "Trả lời đúng hai lần liên tiếp để hoàn thành một câu cần ôn.", "rose", learningCount.format(state.errors.length), "câu đã lưu") +
    '<div class="study-section-head learning-heading"><div><h2>Câu cần ôn</h2></div><a class="study-link" href="#practice/reading/errors" onclick="goReadingPath(\'errors\');return false">Sổ lỗi sai Reading →</a></div>' +
    (cards ? '<div class="journal-grid">' + cards + '</div>' : '<div class="study-card study-empty"><h3>' +
      (state.errors.length ? 'Chưa tải được câu hỏi đã lưu' : 'Chưa có câu sai nào') + '</h3><p>Vào Luyện tập để bắt đầu hoặc mở lại bộ đề tương ứng.</p></div>') + '</section>';
}

function viewLearningRoadmap() {
  const items = state.roadmap;
  const done = items.filter(item => item.done).length;
  const percent = items.length ? Math.round(done * 100 / items.length) : 0;
  const cards = items.map((item, index) => '<li class="study-card road-item tone-' + ["rose","indigo","teal","amber"][index % 4] +
    '"><label><input type="checkbox" ' + (item.done ? 'checked ' : '') + 'onchange="toggleRoad(' + Number(item.id) +
    ')"><span>' + esc(item.text) + '</span></label></li>').join("");
  return '<section class="study-screen"><div class="study-page-head"><h1>Lộ trình học</h1></div>' +
    learningHero("Từng bước tới mục tiêu", "Mục tiêu hiện tại: " + learningCount.format(Number(state.profile.target) || 700) + "+ điểm TOEIC.", "teal", percent + "%", "lộ trình đã xong") +
    '<div class="study-section-head learning-heading"><div><h2>Kế hoạch học</h2><p>Hoàn thành ' + done + '/' + items.length +
    ' mục</p></div><button class="btn btn-ghost btn-sm" onclick="generateRoadmap()">' + (items.length ? 'Tạo lại lộ trình' : 'Tạo lộ trình') +
    '</button></div>' + (items.length ? '<progress class="road-progress" max="' + items.length + '" value="' + done + '" aria-label="Tiến độ lộ trình"></progress><ol class="road-list">' + cards + '</ol>'
    : '<div class="study-card study-empty"><h3>Chưa có kế hoạch học</h3><p>Tạo lộ trình theo mục tiêu hoặc thêm việc của bạn bên dưới.</p></div>') +
    '<form class="study-card road-add" onsubmit="event.preventDefault();addRoad()"><label for="roadText">Thêm việc học của bạn</label><div><input id="roadText" placeholder="Ví dụ: Ôn 20 từ về tài chính" required maxlength="200"><button class="btn btn-primary" type="submit">Thêm</button></div></form></section>';
}

function viewLearningSettings() {
  const s = state.settings;
  const theme = Object.hasOwn({light:1,dark:1,system:1},s.theme) ? s.theme : "light";
  const font = Math.min(20,Math.max(14,Number(s.fontSize)||16));
  const themes = [["light","Sáng"],["dark","Tối"],["system","Theo hệ thống"]];
  return '<section class="study-screen"><div class="study-page-head"><h1>Cài đặt</h1><p>Chỉnh cách hiển thị và mục tiêu học.</p></div>' +
    '<form class="settings-grid" onsubmit="event.preventDefault();saveSettings()"><section class="study-card settings-card tone-indigo"><span class="study-icon" aria-hidden="true">◐</span>' +
    '<h2>Giao diện</h2><label for="setTheme">Chủ đề</label><select id="setTheme">'+themes.map(([value,label])=>'<option value="'+value+'" '+(theme===value?'selected':'')+'>'+label+'</option>').join('')+'</select>' +
    '<label for="setFont">Cỡ chữ</label><input type="range" id="setFont" min="14" max="20" value="'+font+'" oninput="previewSettingsFont(this.value)"><p id="settingsFontSample" style="font-size:'+font+'px">Xem trước cỡ chữ · '+font+' px</p>' +
    '<label class="settings-check"><input id="setMotion" type="checkbox" '+(s.reducedMotion?'checked':'')+'> Giảm chuyển động</label></section>' +
    '<section class="study-card settings-card tone-teal"><span class="study-icon" aria-hidden="true">♫</span><h2>Luyện nghe và mục tiêu</h2><label for="setSpeed">Tốc độ audio mặc định</label><select id="setSpeed">' +
    [0.75,1,1.25].map(r=>'<option value="'+r+'" '+(s.audioSpeed===r?'selected':'')+'>'+r+'x</option>').join('')+'</select>' +
    '<label for="setDaily">Số phút học mỗi ngày</label><input type="number" id="setDaily" min="5" max="240" required value="'+(Number(state.profile.dailyMinutes)||30)+'"></section>' +
    '<div class="settings-actions"><button class="btn btn-primary" type="submit">Lưu cài đặt</button></div></form>' +
    (account ? '' : '<section class="study-card settings-local"><h2>Dữ liệu trên trình duyệt</h2><p>Xóa tiến độ học thử và buổi từ vựng đang dở trên trình duyệt này.</p><button class="btn btn-ghost" onclick="clearGuestProgress()">Xóa tiến độ học thử</button></section>')+'</section>';
}

function previewSettingsFont(value) {
  const px=Math.min(20,Math.max(14,Number(value)||16));
  const sample=document.getElementById("settingsFontSample");
  sample.style.fontSize=px+"px";
  sample.textContent="Xem trước cỡ chữ · "+px+" px";
}

async function clearGuestProgress() {
  if(account)return;
  if(!await confirmNotice({title:"Xóa tiến độ học thử?",message:"Tiến độ học thử và các bài đang dở trong trình duyệt này sẽ bị xóa.",accept:"Xóa tiến độ"}))return;
  localStorage.removeItem(LS_KEY);
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(LS_KEY+'.vocab.guest');
  location.reload();
}

function listeningHistory() {
  return (state.attempts || []).flatMap((attempt,index) => {
    if(!attempt || !(Number(attempt.total)>0))return [];
    return [{...attempt,index,skill:attempt.skill || "legacy",
      time:Number(attempt.submittedAt)||Date.parse(attempt.date)||0}];
  });
}

function renderLearningHistory(view=document.getElementById("view")) {
  if(historyState.accountId!==(account?.id||null)){
    Object.assign(historyState,{page:0,total:0,reading:[],accountId:account?.id||null,busy:false,error:""});
  }
  const skill=historyState.skill;
  const listening=listeningHistory();
  const reading=historyState.reading.map(item=>({...item,skill:"reading",time:item.submittedAt}));
  const visible=(skill==="reading"?[...reading,...listening.filter(item=>item.skill==="reading-legacy")]:skill==="listening"?listening.filter(item=>item.skill==="listening"):[...listening,...reading]).sort((a,b)=>b.time-a.time);
  const rows=visible.map(item=>{
    const label=(item.skill==="reading"||item.skill==="reading-legacy")?"Reading":item.skill==="listening"?"Listening":item.skill==="mixed"?"Thi thử tổng hợp":"Bài làm cũ";
    const title=item.title||label;
    const day=item.time?new Date(item.time).toLocaleDateString("vi-VN"):"—";
    return '<article class="study-card history-row"><div><span class="learning-chip '+(item.skill==="reading"?'tone-teal':'tone-indigo')+'">'+label+
      '</span><h3>'+esc(title)+'</h3><p>'+day+'</p></div><b>'+Number(item.correct)+'/'+Number(item.total)+' đúng</b>' +
      (item.skill==="reading"?'<a class="btn btn-ghost btn-sm" data-attempt="'+encodeURIComponent(item.id)+'" href="#practice/reading/attempt/'+encodeURIComponent(item.id)+'" onclick="goReadingPath(\'attempt/\'+this.dataset.attempt);return false">Xem kết quả →</a>':
      '<button class="btn btn-ghost btn-sm" onclick="openListeningResult('+item.index+')">Xem kết quả →</button>')+'</article>';
  }).join("");
  view.innerHTML='<section class="study-screen"><div class="study-page-head"><h1>Lịch sử làm bài</h1><p>Xem lại kết quả từng lượt đã nộp.</p></div>' +
    '<div class="study-tabs history-tabs" aria-label="Lọc lịch sử">'+[["all","Tất cả"],["listening","Listening"],["reading","Reading"]].map(([value,label])=>
    '<button type="button" aria-pressed="'+(skill===value)+'" onclick="selectLearningHistory(\''+value+'\')">'+label+'</button>').join('')+'</div>' +
    '<div class="history-list">'+(rows||'<div class="study-card study-empty">Chưa có lượt làm nào trong mục này.</div>')+'</div>' +
    (account && skill!=="listening" ? '<div class="history-controls">'+(historyState.error?'<p role="alert">'+esc(historyState.error)+'</p>':'')+
     (historyState.busy?'<p role="status">Đang tải lịch sử Reading…</p>':(!historyState.page||historyState.reading.length<historyState.total?
       '<button class="btn btn-ghost" onclick="loadReadingHistory()">Tải thêm lịch sử Reading</button>':''))+'</div>':'')+'</section>';
  if(account&&skill!=="listening"&&!historyState.page&&!historyState.busy&&!historyState.error)loadReadingHistory();
}

function selectLearningHistory(skill) {
  if(!["all","listening","reading"].includes(skill))return;
  historyState.skill=skill;
  renderLearningHistory();
  document.querySelector('.history-tabs [aria-pressed="true"]')?.focus();
}

async function loadReadingHistory() {
  if(!account||historyState.busy)return;
  const userId=account.id;
  historyState.busy=true;
  historyState.error="";
  renderLearningHistory();
  try {
    const res=await fetch("/api/reading/history?page="+(historyState.page+1),{cache:"no-store"});
    if(!res.ok)throw Error("Chưa tải được lịch sử Reading. Hãy thử lại.");
    const data=await res.json();
    if(account?.id!==userId)return;
    const existing=new Set(historyState.reading.map(item=>item.id));
    historyState.reading.push(...data.items.filter(item=>!existing.has(item.id)));
    historyState.page++;
    historyState.total=data.total;
  } catch(error) {
    if(account?.id===userId)historyState.error=error.message;
  } finally {
    if(account?.id===userId){
      historyState.busy=false;
      if(currentView==="history")renderLearningHistory();
    }
  }
}

function openListeningResult(index) {
  const item=state.attempts?.[index];
  if(!item)return;
  const hasDetails=Array.isArray(item.details)&&item.details.length;
  const details=hasDetails?item.details.map(row=>'<article class="study-card journal-card"><span class="learning-chip '+(row.ok?'tone-teal':'tone-rose')+
    '">Part '+Number(row.part)+' · Câu '+Number(row.number)+'</span><h3>'+esc(row.question)+'</h3><p><b>Bạn chọn:</b> '+esc(row.picked)+'</p><p><b>Đáp án:</b> '+esc(row.answer)+
    '</p>'+(row.explanation?'<p>'+esc(row.explanation)+'</p>':'')+'</article>').join(""):'';
  document.getElementById("view").innerHTML='<section class="study-screen"><button class="btn btn-ghost" onclick="renderLearningHistory()">← Lịch sử làm bài</button>'+
    '<div class="study-page-head"><h1>'+esc(item.title||"Kết quả bài làm")+'</h1></div>'+
    learningHero("Kết quả", Number(item.correct)+'/'+Number(item.total)+' câu đúng', "indigo", Math.round(100*item.correct/item.total)+'%',"tỉ lệ đúng")+
    (hasDetails?'<div class="journal-grid history-detail">'+details+'</div>':'<div class="study-card study-empty">Lượt làm cũ chỉ có kết quả tổng.</div>')+'</section>';
  window.scrollTo(0,0);
}

const trialState={part:0,data:null,answers:null,result:null,error:"",busy:false,request:0};

async function openTrial(part) {
  if(!Number.isInteger(part)||part<1||part>7)return;
  document.querySelectorAll(".trial-form audio").forEach(audio=>audio.pause());
  const ticket=++trialState.request;
  Object.assign(trialState,{part,data:null,answers:null,result:null,error:"",busy:true});
  if(currentView==="trial")renderTrial();else go("trial");
  try {
    const response=await fetch("/api/trial/"+part,{cache:"no-store"});
    const data=await response.json();
    if(ticket!==trialState.request)return;
    if(!response.ok)throw Error(data.error||"Chưa tải được bài thử.");
    trialState.data=data;
  }catch(error){
    if(ticket===trialState.request)trialState.error=error.message;
  }finally{
    if(ticket===trialState.request){
      trialState.busy=false;
      if(currentView==="trial")renderTrial();
    }
  }
}

document.addEventListener("play",event=>{
  if(!event.target.matches?.(".trial-form audio"))return;
  document.querySelectorAll(".trial-form audio").forEach(audio=>{if(audio!==event.target)audio.pause();});
},true);

function renderTrial() {
  const {part,data,answers,result,error,busy}=trialState;
  const tabs='<div class="trial-parts" aria-label="Chọn Part học thử">'+Array.from({length:7},(_,i)=>i+1).map(p=>
    '<button type="button" class="btn '+(part===p?'btn-primary':'btn-ghost')+'" aria-pressed="'+(part===p)+'" onclick="openTrial('+p+')">Part '+p+'</button>').join("")+'</div>';
  let body=busy&&!data?'<p role="status">Đang tải bài thử…</p>':error?'<p role="alert">'+esc(error)+'</p>':'';
  if(data){
    let index=0;
    const cards=data.groups.map(group=>{
      const documents=(group.documents||[]).map(doc=>'<div class="trial-document"><strong>'+esc(doc.title)+'</strong><p>'+esc(doc.text)+'</p></div>').join("");
      const media=(group.audio?'<audio preload="none" controls src="'+esc(group.audio)+'"></audio>':'')+
        (group.image?'<img src="'+esc(group.image)+'" alt="Hình của câu hỏi">':'');
      const fields=group.questions.map(q=>{
        const at=index++,review=result?.review[at];
        const options=(review?.options||q.options).map((option,i)=>'<label class="trial-choice"><input type="radio" name="q'+at+
          '" value="'+i+'" '+(answers?.[at]===i?'checked ':'')+(review?'disabled ':'')+'>'+'ABCD'[i]+'. '+esc(option)+
          (review?.answer===i?' <strong>✓ Đáp án</strong>':'')+'</label>').join("");
        return '<fieldset><legend>Câu '+(at+1)+'</legend><p>'+esc(q.text)+'</p>'+options+
          (review?.explanation?'<p class="journal-answer">'+esc(review.explanation)+'</p>':'')+'</fieldset>';
      }).join("");
      return '<article class="study-card trial-group">'+media+documents+fields+'</article>';
    }).join("");
    body+=(result?'<div class="study-card listening-resume"><div><strong>Kết quả bài thử</strong><p>'+result.correct+'/'+index+' câu đúng</p></div>'+
      (!account?'<a class="btn btn-primary" href="auth.html?next=practice">Đăng nhập để luyện tiếp →</a>':'<button class="btn btn-primary" onclick="go(\'practice\')">Mở kho bài luyện →</button>')+'</div>':'')+
      '<form class="trial-form" onsubmit="event.preventDefault();submitTrial(this,event.submitter)">'+cards+
      (result?'':'<button class="btn btn-primary" type="submit">Nộp bài thử</button>')+'</form>';
  }
  document.getElementById("view").innerHTML='<section class="study-screen"><div class="study-page-head"><h1>Học thử TOEIC</h1><p>Chọn một Part, làm thử và xem lời giải.</p></div>'+tabs+body+'</section>';
}

async function submitTrial(form,button) {
  if(trialState.busy||!trialState.data||trialState.result)return;
  const ticket=trialState.request;
  const fields=new FormData(form);
  const total=trialState.data.groups.reduce((sum,g)=>sum+g.questions.length,0);
  const answers=Array.from({length:total},(_,i)=>fields.has("q"+i)?Number(fields.get("q"+i)):null);
  trialState.busy=true;
  if(button)button.disabled=true;
  try {
    const response=await fetch("/api/trial/"+trialState.part,{
      method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:trialState.data.id,answers})
    });
    const result=await response.json();
    if(ticket!==trialState.request)return;
    if(!response.ok)throw Error(result.error||"Chưa chấm được bài thử.");
    trialState.result=result;trialState.answers=answers;
    if(currentView==="trial"){form.querySelectorAll("audio").forEach(audio=>audio.pause());renderTrial();window.scrollTo(0,0);}
  }catch(error){if(ticket===trialState.request&&currentView==="trial")showNotice(error.message);}
  finally{
    if(ticket===trialState.request)trialState.busy=false;
    if(button)button.disabled=false;
  }
}
