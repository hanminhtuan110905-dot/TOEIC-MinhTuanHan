// ============================================================
// app.js — Toàn bộ logic của MinhtuanHanToeic (bản tĩnh, không backend)
// ------------------------------------------------------------
// Cách đọc code (cho bạn đang học code):
//  1. Phần STATE: dữ liệu lưu trong localStorage (trình duyệt)
//  2. Phần NAV: chuyển trang (go), menu Thêm, hamburger, theme
//  3. Phần RENDER: mỗi hàm renderXxx() vẽ 1 trang vào #view
//  4. Phần PRACTICE: làm bài, chấm điểm, sổ lỗi sai
//  5. Phần VOCAB: flashcard SRS + game + thêm từ
//  6. Phần ADMIN: thêm/sửa/xóa câu, nhập JSON, báo cáo
// Mọi hàm đều ngắn, tên tiếng Anh đơn giản, chú thích tiếng Việt.
// ============================================================

// ---------- 1. STATE: đọc / ghi localStorage ----------
// localStorage = bộ nhớ của trình duyệt, tắt web mở lại vẫn còn.
const LS_KEY = "toeicMoi.v1";
function loadState() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; }
  catch (e) { return {}; }
}
let account = null, saveQueue = Promise.resolve();
let accountStatus='loading',vocabLoad={status:'loading',access:null,error:'',masterPublished:false},vocabRequest=0;
const adminPreviewRequested=new URLSearchParams(location.search).get('preview')==='vocab';
function saveState() {
  if (!account) { localStorage.setItem(LS_KEY, JSON.stringify(state)); return; }
  const snapshot = JSON.stringify(state);
  saveQueue = saveQueue.catch(()=>{}).then(async()=>{
    const r = await fetch('/api/user/state',{method:'PUT',headers:{'content-type':'application/json'},body:snapshot});
    if (!r.ok) throw Error('Không lưu được tiến độ');
  });
}
async function loadAccount() {
  accountStatus='loading';
  try {
    const r=await fetch('/api/auth/me',{credentials:'same-origin',cache:'no-store'});
    if(!r.ok)throw Error('HTTP '+r.status);
    const data=await r.json();
    account=data.user||null;accountStatus=account?'ready':'guest';
    if(account){const defaults=defaultState();const saved=data.state||{};state={...defaults,...saved,settings:{...defaults.settings,...saved.settings},profile:{...defaults.profile,...saved.profile},vocabState:saved.vocabState||{}};session=null;localStorage.removeItem(LS_KEY);}
    updateHero();updateAccountButton();
  } catch(e) {accountStatus='error';console.warn('Không tải được tài khoản',e);}
}
function updateAccountButton(){const b=document.getElementById('accountBtn');if(b)b.textContent=account?(state.profile.name||'Hồ sơ'):'Đăng nhập';}
function openAccount(){if(account)go('profile');else location.href=currentView==='vocab'?'auth.html?next=vocab':'auth.html';}
async function logoutAccount(){try{await saveQueue;}catch(e){alert('Tiến độ chưa lưu được; thử lại khi server hoạt động.');return;}await fetch('/api/auth/logout',{method:'POST'});account=null;localStorage.removeItem(LS_KEY);localStorage.removeItem(SESSION_KEY);location.href='index.html';}


// Dữ liệu mặc định khi mở lần đầu (giống ảnh chụp: streak 1, đã làm 2 câu)
function defaultState() { return {
  profile: { name: "Bạn học", target: 700, examDate: "", dailyMinutes: 30, reminder: "20:00" },
  settings: { theme: "light", fontSize: 16, audioSpeed: 1 },
  streak: 0, xp: 0, questionsDone: 0, lastScore: null,
  errors: [],          // {qid, correctStreak, note}
  vocabState: {},      // id từ -> {box, due}
  myVocab: [],         // từ do người học tự thêm
  attempts: [],        // lịch sử thi thử
  roadmap: [],         // {id, text, done}
  theoryDone: {},      // id bài -> true
  reports: [],         // báo lỗi câu hỏi
  customQuestions: [], // câu admin thêm (gộp với mẫu)
  lastActivityDate: ""
}; }
let state = Object.assign(defaultState(),loadState());
if(state.profile?.target===650) { state.profile.target=700; localStorage.setItem(LS_KEY,JSON.stringify(state)); }

// Gộp câu mẫu + câu admin thêm
let publishedQuestions = [], publishedCollections = [], publishedWords = [], publishedSets = [];
function allQuestions() { return SAMPLE_QUESTIONS.concat(publishedQuestions, state.customQuestions); }
async function loadPublishedQuestions() {
  try {
    const res = await fetch('/api/content',{credentials:'same-origin',cache:'no-store'});
    if (!res.ok) { restoreSession(); return; }
    const data = await res.json();
    publishedQuestions = Array.isArray(data.questions) ? data.questions : [];
    publishedSets = Array.isArray(data.sets) ? data.sets : [];
    restoreSession();
    if (currentView !== 'home') renderView(currentView);
    const n = document.getElementById('bandQ'); if (n) n.textContent = allQuestions().length;
  } catch (e) { restoreSession(); /* file:// version uses samples */ }
}
async function loadVocabulary(){
  const request=++vocabRequest;vocabLoad={status:'loading',access:null,error:'',masterPublished:false};
  if(currentView==='vocab')renderView('vocab');
  try{
    const r=await fetch('/api/vocab/library'+(adminPreviewRequested?'?preview=1':''),{credentials:'same-origin',cache:'no-store'});
    if(request!==vocabRequest)return;
    if(r.status===401){publishedCollections=[];publishedWords=[];vocabLoad={status:'guest',access:null,error:'',masterPublished:false};}
    else{
      if(!r.ok)throw Error('HTTP '+r.status);
      const d=await r.json();if(request!==vocabRequest)return;
      if(!Array.isArray(d.collections)||!Array.isArray(d.words)||!['learner','admin-preview'].includes(d.access))throw Error('Dữ liệu từ vựng không đúng cấu trúc');
      // A learner session may have changed between the two requests. Never save to an unverified account.
      if(d.access==='learner'&&!account)throw Error('Chưa xác minh được tài khoản học viên');
      publishedCollections=d.collections;publishedWords=d.words;
      vocabLoad={status:'ready',access:d.access,error:'',masterPublished:!!d.masterPublished};
    }
  }catch(e){
    if(request!==vocabRequest)return;
    publishedCollections=[];publishedWords=[];vocabLoad={status:'error',access:null,error:e.message||'Không thể kết nối máy chủ',masterPublished:false};
    console.warn('Vocabulary API:',e);
  }
  if(currentView==='vocab')renderView('vocab');
}
async function retryVocabulary(){await loadAccount();await loadVocabulary();}
async function bootLearning(){
  if(location.hash==='#vocab')go('vocab');
  await loadAccount();
  await Promise.all([loadPublishedQuestions(),loadVocabulary()]);
  restoreSession();updateHero();updateAccountButton();
  if(currentView!=='home')renderView(currentView);
}
function allVocab() { return SAMPLE_VOCAB.concat(publishedWords, state.myVocab); }
function esc(s) { // chống lỗi khi hiển thị chữ có ký tự đặc biệt
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;").replace(/\n/g, "<br>");
}
function todayStr() { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-"); }
function daysToExam() {
  if (!state.profile.examDate) return null;
  const d = Math.round((new Date(state.profile.examDate) - new Date()) / 86400000);
  return d;
}
// Ước lượng điểm TOEIC từ tỉ lệ đúng (CHỈ tham khảo, không chính thức)
function estimateScore(correct, total) { return total ? Math.round(correct / total * 100) : 0; }

// ---------- 2. NAV: chuyển trang, menu, theme ----------
// Các trang trong app (11 mục, khớp header trong ảnh chụp)
const NAV_MAIN = [
  { id: "home", label: "Trang chủ" }, { id: "practice", label: "Luyện tập" },
  { id: "theory", label: "Lý thuyết" }, { id: "vocab", label: "Từ vựng" },
  { id: "errors", label: "Sổ lỗi sai" }, { id: "roadmap", label: "Lộ trình" }
];
const NAV_MORE = [
  { id: "stats", label: "Thống kê" }, { id: "settings", label: "Cài đặt" },
  { id: "admin", label: "Quản trị" }, { id: "soon", label: "Sắp có" },
  { id: "home", label: "Giới thiệu" }
];
let currentView = "home";

function go(view) {
  if(view!=='vocab'&&typeof speechSynthesis!=='undefined')speechSynthesis.cancel();
  currentView = view;
  document.getElementById("homeView").style.display = view === "home" ? "" : "none";
  document.getElementById("appView").style.display = view === "home" ? "none" : "block";
  document.getElementById("moreMenu").classList.remove("open");
  document.getElementById("mobileMenu").classList.remove("open");
  // Tô sáng mục đang chọn ở menu chính
  document.querySelectorAll("#mainNav button").forEach(b => b.classList.toggle("active", b.dataset.view === view));
  if (view !== "home") renderView(view);
  window.scrollTo(0, 0);
  updateHero(); // cập nhật streak / điểm / câu đã làm trên hero
}
function toggleMore(e) { e.stopPropagation(); document.getElementById("moreMenu").classList.toggle("open"); }
function toggleMobile() { document.getElementById("mobileMenu").classList.toggle("open"); }
document.addEventListener("click", () => document.getElementById("moreMenu").classList.remove("open"));
document.addEventListener("keydown", e => { if (e.key === "Escape") document.getElementById("moreMenu").classList.remove("open"); });

function toggleTheme() {
  state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
  applyTheme(); saveState();
}
function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.settings.theme);
  document.getElementById("themeBtn").textContent = state.settings.theme === "dark" ? "☀️" : "🌙";
  document.body.style.fontSize = state.settings.fontSize + "px";
}

// Cập nhật hero theo dữ liệu thật (giống ảnh: mục tiêu 650, streak, điểm, câu đã làm)
function updateHero() {
  const p = state.profile, d = daysToExam();
  document.getElementById("heroSub").textContent =
    "Mục tiêu " + p.target + "+ điểm · " + (d === null ? "Chưa đặt ngày thi — đặt ở mục Cài đặt để app đếm ngược và dựng lộ trình." : (d >= 0 ? "Còn " + d + " ngày đến ngày thi." : "Đã qua ngày thi " + Math.abs(d) + " ngày."));
  document.getElementById("statStreak").textContent = state.streak;
  document.getElementById("streakChip").textContent = state.streak;
  document.getElementById("statScore").textContent = state.lastScore === null ? "—" : state.lastScore;
  document.getElementById("statDone").textContent = state.questionsDone;
}

// Điền menu, lưới tính năng, chủ đề, game, bước cài app — chạy 1 lần khi mở trang
function initLanding() {
  document.getElementById("mainNav").innerHTML = NAV_MAIN.map(n =>
    '<button data-view="' + n.id + '" class="' + (n.id === "home" ? "active" : "") + '" onclick="go(\'' + n.id + '\')">' + n.label + "</button>").join("");
  document.getElementById("moreMenu").innerHTML = NAV_MORE.map(n =>
    '<button onclick="go(\'' + n.id + '\')">' + n.label + "</button>").join("");
  document.getElementById("mobileMenu").innerHTML = NAV_MAIN.concat(NAV_MORE).map(n =>
    '<button onclick="go(\'' + n.id + '\')">' + n.label + "</button>").join("");

  // 9 thẻ tính năng (nối đúng chức năng đã có)
  const feats = [
    ["📝", "Luyện Part 1–7", "2 chế độ luyện/thi, bảng số câu, đánh dấu nghi ngờ.", "practice", "tile-teal"],
    ["🎯", "Thi thử Full Test", "Đề mẫu với câu không trùng, đồng hồ đếm ngược và xem lại đáp án.", "mock", "tile-blue"],
    ["<img src='assets/icons/book-open.svg' alt='' style='width:26px;height:26px'>", "Từ vựng", "Flashcard SRS, game, tự thêm từ của bạn.", "vocab", "tile-teal"],
    ["<img src='assets/icons/book-open.svg' alt='' style='width:26px;height:26px'>", "Ngữ pháp", "8 chuyên đề trọng tâm, ví dụ + bài tập củng cố.", "theory", "tile-green"],
    ["🎧", "Listening", "Trình phát audio, chỉnh tốc độ, transcript. Đang chờ mp3 thật.", "practice", "tile-yellow"],
    ["📄", "Reading", "Part 6–7: đoạn văn bên trái, câu hỏi bên phải.", "practice", "tile-purple"],
    ["❌", "Sổ lỗi sai", "Tự gom câu sai, luyện lại đến khi đúng 2 lần liên tiếp.", "errors", "tile-orange"],
    ["🗺️", "Lộ trình học", "Dựng theo mục tiêu và ngày thi, tick từng mục.", "roadmap", "tile-blue"],
    ["📊", "Thống kê", "Tỉ lệ đúng theo các lần làm bài.", "stats", "tile-green"]
  ];
  document.getElementById("featureGrid").innerHTML = feats.map(f =>
    '<div class="card"><div class="icon-tile ' + f[4] + '">' + f[0] + "</div><h3>" + f[1] + "</h3><p>" + f[2] + '</p><p style="margin-top:10px"><a href="#" onclick="go(\'' + f[3] + '\');return false">Mở ngay →</a></p></div>').join("");

  // Từ vựng theo chủ đề (số từ thật từng chủ đề)
  document.getElementById("topicGrid").innerHTML = VOCAB_TOPICS.map((t, i) => {
    const n = allVocab().filter(w => w.topic === t).length;
    return '<div class="card"><div class="icon-tile tile-teal"><img src="assets/icons/book-open.svg" alt="Sách mở" style="width:26px;height:26px"></div><h3>' + t + "</h3><p>" + n + ' từ mẫu trong chủ đề này.</p><p style="margin-top:10px"><a href="#" onclick="go(\'vocab\');return false">Khám phá →</a></p></div>';
  }).join("");

  // 4 game từ vựng
  const games = [["🎯", "Trắc nghiệm nghĩa", "Chọn nghĩa đúng của từ."], ["⌨️", "Điền từ", "Điền từ còn thiếu vào câu."], ["🎧", "Nghe và gõ lại", "Nghe giọng máy đọc rồi gõ lại từ."], ["🃏", "Flashcard nhanh", "Lật thẻ liên tục, chấm nhớ/quên."]];
  document.getElementById("gameGrid").innerHTML = games.map(g =>
    '<div class="card"><div class="icon-tile tile-yellow">' + g[0] + "</div><h3>" + g[1] + "</h3><p>" + g[2] + '</p><p style="margin-top:10px"><a href="#" onclick="go(\'vocab\');return false">Chơi ngay →</a></p></div>').join("");

  if (document.getElementById("installSteps")) showInstall("ios");
  applyTheme(); updateHero();
}

// Trang cài app: tab iOS / Android, 4 bước đánh số
function showInstall(os, btn) {
  document.querySelectorAll(".tabs button").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  const steps = os === "ios"
    ? ["Mở web MinhtuanHanToeic bằng trình duyệt Safari.", "Nhấn biểu tượng Chia sẻ (hình vuông có mũi tên).", "Cuộn xuống và chọn 'Thêm vào Màn hình chính'.", "Nhấn 'Thêm' ở góc trên phải để hoàn tất."]
    : ["Mở web MinhtuanHanToeic bằng trình duyệt Chrome.", "Nhấn menu ⋮ ở góc trên phải.", "Chọn 'Thêm vào màn hình chính' / 'Cài đặt ứng dụng'.", "Nhấn 'Cài đặt' để hoàn tất."];
  document.getElementById("installSteps").innerHTML =
    "<h3>" + (os === "ios" ? "Hướng dẫn cho iOS" : "Hướng dẫn cho Android") + "</h3>" +
    steps.map((s, i) => "<p><b>" + (i + 1) + ".</b> " + s + "</p>").join("") +
    '<p class="muted">💡 Lưu ý: trên iOS phải dùng Safari mới thêm được vào màn hình chính.</p>';
}

// Demo flashcard ở landing: bấm để lật
let demoFlipped = false;
function flipDemo() {
  demoFlipped = !demoFlipped;
  document.getElementById("demoWord").textContent = demoFlipped ? "ngân sách" : "budget";
  document.getElementById("demoMean").textContent = demoFlipped ? "Từ đồng nghĩa: fund, allowance — Ví dụ: We need to plan the budget for next year." : "Bấm để xem nghĩa…";
}

// Tra từ nhanh ở landing (tra thật trong bộ từ)
function lookupWord() {
  const q = document.getElementById("dictInput").value.trim().toLowerCase();
  const box = document.getElementById("dictResult");
  if (!q) { box.innerHTML = '<p class="muted">Gõ 1 từ trong bộ từ mẫu để xem phiên âm, nghĩa, ví dụ và từ đồng nghĩa.</p>'; return; }
  const w = allVocab().find(v => v.word.toLowerCase() === q) ||
    allVocab().find(v => v.word.toLowerCase().includes(q));
  box.innerHTML = w
    ? "<h3>" + esc(w.word) + " <span class='muted'>" + esc(w.phonetic) + " · " + esc(w.type) + "</span></h3><p><b>" + esc(w.meaning) + "</b></p><p>Ví dụ: " + esc(w.example) + "</p><p class='muted'>Đồng nghĩa: " + esc((w.synonyms || []).join(", ")) + "</p>"
    : "<p>Không tìm thấy từ “" + esc(q) + "” trong bộ từ mẫu. Thử: deadline, budget, contract…</p>";
}

// ---------- 3. RENDER: điều hướng tới từng trang ----------
function renderView(view) {
  const v = document.getElementById("view");
  if (view === "profile") v.innerHTML = viewProfile();
  else if (view === "placement") v.innerHTML = viewPlacement();
  else if (view === "dashboard") v.innerHTML = viewDashboard();
  else if (view === "practice") v.innerHTML = viewPracticeMenu();
  else if (view === "mock") v.innerHTML = viewMockLibrary();
  else if (view === "vocab") v.innerHTML = viewVocab();
  else if (view === "theory") v.innerHTML = viewTheory();
  else if (view === "errors") v.innerHTML = viewErrors();
  else if (view === "roadmap") v.innerHTML = viewRoadmap();
  else if (view === "stats") v.innerHTML = viewStats();
  else if (view === "settings") v.innerHTML = viewSettings();
  else if (view === "admin") { location.href = "admin.html"; return; }
  else if (view === "soon") v.innerHTML = viewSoon();
  else v.innerHTML = viewDashboard();
}

// ---------- Hồ sơ & mục tiêu (A1) ----------
function viewProfile() {
  const p = state.profile;
  return '<h2>Hồ sơ &amp; mục tiêu</h2><p class="muted">Đăng nhập Google / thanh toán / AI là khung chờ trong bản tĩnh này — hồ sơ lưu trên máy bạn (localStorage).</p>' +
    '<div class="panel"><label>Tên của bạn</label><input type="text" id="pfName" value="' + esc(p.name) + '">' +
    '<label>Mục tiêu điểm</label><select id="pfTarget">' + [450, 600, 700, 800, 900].map(t => '<option value="' + t + '"' + (p.target === t ? " selected" : "") + ">" + t + "+</option>").join("") + "</select>" +
    '<label>Ngày thi dự kiến</label><input type="date" id="pfDate" value="' + esc(p.examDate) + '">' +
    '<label>Số phút học mỗi ngày</label><input type="number" id="pfMin" value="' + p.dailyMinutes + '" min="5" max="240">' +
    '<label>Giờ nhắc học</label><input type="time" id="pfRem" value="' + esc(p.reminder) + '">' +
    '<p style="margin-top:16px"><button class="btn btn-primary" onclick="saveProfile()">Lưu hồ sơ</button></p></div>' +
    (account ? '<div class="panel"><button class="btn btn-ghost" onclick="logoutAccount()">Đăng xuất</button></div>' : '<div class="panel">Tiến độ hiện lưu trên trình duyệt. <a href="auth.html">Đăng ký để lưu trên server</a>.</div>') + '<div class="panel"><h3>Thông tin hiện tại</h3><p>Streak: <b>' + state.streak + ' ngày</b> · XP: <b>' + state.xp + '</b> · Câu đã làm: <b>' + state.questionsDone + '</b></p></div>';
}
function saveProfile() {
  state.profile.name = document.getElementById("pfName").value.trim() || "Bạn học";
  state.profile.target = parseInt(document.getElementById("pfTarget").value);
  state.profile.examDate = document.getElementById("pfDate").value;
  state.profile.dailyMinutes = parseInt(document.getElementById("pfMin").value) || 30;
  state.profile.reminder = document.getElementById("pfRem").value;
  saveState(); alert("Đã lưu hồ sơ!"); go("dashboard");
}

// ---------- Dashboard (A3 + A13) ----------
function viewDashboard() {
  const p = state.profile, d = daysToExam();
  const resume = session ? '<div class="panel resume-panel"><h3>Bài đang làm</h3><p>' + session.questions.length + ' câu · Đã trả lời ' + Object.keys(session.answers).length + ' câu</p><button class="btn btn-primary" onclick="resumeSession()">Tiếp tục bài đang làm →</button></div>' : "";
  const badges = [];
  if (state.streak >= 7) badges.push("🏅 7 ngày liên tiếp");
  if (state.questionsDone >= 100) badges.push("🏅 100 câu đã làm");
  if (state.xp >= 100) badges.push("🏅 100 XP");
  return '<h2>Xin chào, ' + esc(p.name) + '!</h2>' +
    resume + '<div class="grid grid-3"><div class="card"><h3>🔥 Streak</h3><p style="font-size:28px;font-weight:800;color:var(--title)">' + state.streak + ' ngày</p></div>' +
    '<div class="card"><h3>⭐ XP / Cấp độ</h3><p style="font-size:28px;font-weight:800;color:var(--title)">' + state.xp + ' XP</p><p>Cấp ' + (Math.floor(state.xp / 100) + 1) + '</p></div>' +
    '<div class="card"><h3>🎯 Mục tiêu</h3><p style="font-size:28px;font-weight:800;color:var(--title)">' + p.target + '+</p><p>' + (d === null ? "Chưa đặt ngày thi" : "Còn " + d + " ngày đến ngày thi") + '</p></div></div>' +
    '<div class="panel"><h3>Hôm nay nên học gì</h3><p>• Làm 10 câu Part 5 · Ôn 20 từ vựng · Đọc 1 bài lý thuyết Part 2</p>' +
    '<p style="margin-top:12px"><button class="btn btn-primary" onclick="go(\'practice\')">Tiếp tục luyện tập →</button> <button class="btn btn-ghost" onclick="go(\'vocab\')">Ôn từ vựng</button></p></div>' +
    '<div class="panel"><h3>Huy hiệu</h3><p>' + (badges.length ? badges.join(" · ") : "Chưa có huy hiệu — học 7 ngày liên tiếp để nhận huy hiệu đầu tiên!") + '</p>' +
    '<p class="muted">Điểm thi thử gần nhất: ' + (state.lastScore === null ? "chưa thi" : state.lastScore + "% câu đúng (bộ mẫu)") + '</p></div>';
}

// ---------- Test đầu vào (A2) ----------
function viewPlacement() {
  return '<h2>Test đầu vào</h2><p>Thử nhanh bộ câu mẫu hiện có. Kết quả là tỉ lệ đúng, không quy đổi thành điểm TOEIC.</p>' +
    '<div class="notice">Bản mẫu: dùng 6 câu mẫu đầu tiên để bạn thử luồng. Khi có dữ liệu thật, test sẽ đủ 30–50 câu.</div>' +
    '<button class="btn btn-primary" onclick="startSession(\'placement\')">Bắt đầu test đầu vào →</button>';
}

// ---------- Luyện tập theo Part (A4) ----------
const SESSION_KEY = "minhtuanhanToeic.session.v1";
let session = null;
function persistSession() {
  if (!session) return;
  const saved = {
    kind: session.kind, part: session.part, setId:session.setId||null, ids: session.questions.map(q => q.id),
    answers: session.answers, flagged: session.flagged, idx: session.idx,
    startTime: session.startTime, timeLimit: session.timeLimit, errorMode: session.errorMode || false
  };
  if(account){state.activeSession=saved;saveState();}
  else localStorage.setItem(SESSION_KEY,JSON.stringify(saved));
}
function restoreSession() {
  try {
    const saved = account ? state.activeSession : JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!saved || !Array.isArray(saved.ids) || !saved.ids.length) return;
    const ids = new Set(saved.ids);
    if (ids.size !== saved.ids.length) throw Error("Trùng câu");
    const questions = saved.ids.map(id => allQuestions().find(q => q.id === id));
    if (questions.some(q => !q)) throw Error("Thiếu câu");
    session = { ...saved, questions, idx: Math.min(Math.max(0,saved.idx || 0), questions.length-1) };
  } catch (e) { if(!account)localStorage.removeItem(SESSION_KEY); }
}
function resumeSession() {
  if (!session) return go("practice");
  currentView = "practice";
  document.getElementById("homeView").style.display = "none";
  document.getElementById("appView").style.display = "block";
  renderSession();
  if (session.timeLimit) startTimer();
  window.scrollTo(0,0);
}
restoreSession();
let practiceSkill = "listening", practicePart = 0;
function choosePracticeSkill(skill) { practiceSkill=skill; practicePart=0; renderView('practice'); }
function choosePracticePart(part) { practicePart=part; renderView('practice'); }
function viewPracticeMenu() {
  const listening=practiceSkill==='listening', parts=listening?[1,2,3,4]:[5,6,7];
  const names={1:'Mô tả ảnh',2:'Hỏi đáp',3:'Hội thoại',4:'Bài nói ngắn',5:'Hoàn thành câu',6:'Điền đoạn văn',7:'Đọc hiểu'};
  let html='<div class="study-header"><span class="eyebrow">Luyện tập TOEIC</span><h2>Chọn một kỹ năng để bắt đầu</h2><p>Luyện theo Part và bộ đề. Số câu bên dưới là dữ liệu hiện có, không phải số câu quảng cáo.</p></div>';
  html+='<div class="skill-switch"><button class="'+(listening?'active':'')+'" onclick="choosePracticeSkill(\'listening\')">🎧 Nghe · Part 1–4</button><button class="'+(!listening?'active':'')+'" onclick="choosePracticeSkill(\'reading\')">▤ Đọc · Part 5–7</button></div>';
  html+='<div class="skill-banner"><span class="eyebrow">'+(listening?'LISTENING':'READING')+'</span><h2>'+ (listening?'Luyện nghe theo từng Part':'Luyện đọc theo từng Part')+'</h2><p>'+(listening?'Chọn bộ đề, nghe và trả lời. Khi có file nghe thật, trình phát sẽ dùng audio của câu.':'Luyện từ câu hoàn thành đến đọc hiểu; chọn bộ đề và xem lời giải sau khi làm.')+'</p></div>';
  html+='<div class="part-tabs"><button class="'+(!practicePart?'active':'')+'" onclick="choosePracticePart(0)">Tất cả</button>'+parts.map(part=>'<button class="'+(practicePart===part?'active':'')+'" onclick="choosePracticePart('+part+')">Part '+part+'</button>').join('')+'</div>';
  if(session)html+='<div class="resume-panel panel"><b>Bài đang làm</b><p>Đã trả lời '+Object.keys(session.answers).length+'/'+session.questions.length+' câu</p><button class="btn btn-primary btn-sm" onclick="resumeSession()">Tiếp tục →</button></div>';
  const groups=[{id:null,title:'Bộ câu mẫu',level:'Dữ liệu mẫu'}].concat(publishedSets.map(x=>({id:x.id,title:x.title,level:x.level||'Bộ đề'})));
  for(const group of groups){
    const cards=parts.filter(p=>!practicePart||practicePart===p).map(part=>{
      const n=allQuestions().filter(q=>q.part===part&&(q.setId||null)===group.id).length;
      if(!n)return '';
      const setArg=group.id?"'"+group.id+"'":'null';
      return '<article class="part-card"><span class="badge">Part '+part+'</span><h3>'+names[part]+'</h3><p class="part-count">'+n+' câu</p><p class="muted">'+(listening?'Luyện phản xạ nghe':'Luyện đọc và ngữ pháp')+'</p><div class="part-actions"><button class="btn btn-primary btn-sm" onclick="startSession(\'practice\','+part+','+setArg+')">Luyện tập →</button><button class="btn btn-ghost btn-sm" onclick="startSession(\'exam\','+part+','+setArg+')">Chế độ thi</button></div></article>';
    }).filter(Boolean);
    if(cards.length)html+='<section class="practice-group"><div class="group-heading"><h3>'+esc(group.title)+'</h3><span>'+esc(group.level)+'</span></div><div class="part-grid">'+cards.join('')+'</div></section>';
  }
  html+='<p class="muted">Writing và Speaking sẽ được bổ sung sau. <button class="text-button" onclick="startSession(\'full\')">Làm đề thử từ các câu hiện có →</button></p>';
  return html;
}

// Bắt đầu 1 phiên làm bài. kind: practice | exam | placement | full | mini
function startSession(kind, part, setId) {
  let qs = allQuestions().slice();
  if (kind === "practice" || kind === "exam") qs = qs.filter(q => q.part === part && (setId === undefined || (q.setId||null) === setId));
  if ((kind === "full" || kind === "mini") && setId) qs = qs.filter(q=>q.setId===setId).sort((a,b)=>a.part-b.part);
  if (kind === "placement") qs = qs.slice(0, 6);
  if (kind === "mini" && !setId) qs = qs.slice(0, 8);
  if (kind === "full") qs = qs.slice(0, 200);
  if (session && !confirm("Bạn đang có bài chưa nộp. Bắt đầu bài mới sẽ bỏ bài đó. Tiếp tục?")) { resumeSession(); return; }
  if (!qs.length) { alert("Part này chưa có câu hỏi."); return; }
  session = { kind, part: part || 0, questions: qs, answers: {}, flagged: {}, idx: 0, startTime: Date.now(), setId: setId||null, timeLimit: kind === "full" ? (qs.length === 200 ? 120 : 20) * 60 : kind === "mini" && setId ? Math.max(1,Math.ceil(qs.length*.6))*60 : 0 };
  persistSession();
  renderSession();
  if (session.timeLimit) startTimer();
}

// Đồng hồ đếm ngược cho Full Test (A5)
let timerId = null;
function startTimer() {
  clearInterval(timerId);
  timerId = setInterval(() => {
    if (!session) { clearInterval(timerId); return; }
    const left = session.timeLimit - Math.floor((Date.now() - session.startTime) / 1000);
    const el = document.getElementById("timerBox");
    if (left <= 0 && !el) { clearInterval(timerId); submitSession(); return; }
    if (el) {
      const m = Math.max(0, Math.floor(left / 60)), s = Math.max(0, left % 60);
      el.textContent = "⏱ Còn " + m + " phút " + s + " giây";
      el.className = "timer" + (left < 300 ? " warn" : "");
      if (left <= 0) { clearInterval(timerId); alert("Hết giờ! Bài sẽ tự nộp."); submitSession(); }
      else if (left === 300) alert("Còn 5 phút! Nhanh lên nhé.");
    }
  }, 1000);
}

// Vẽ màn hình làm bài: câu hỏi, đáp án, bảng số câu, đánh dấu nghi ngờ
function renderSession() {
  const v = document.getElementById("view");
  const q = session.questions[session.idx];
  const isPractice = session.kind === "practice";
  const picked = session.answers[q.id];
  let html = '<h2>' + (session.kind === "full" ? (session.setId ? esc(publishedSets.find(s=>s.id===session.setId)?.title||"Full Test") : "Đề thử từ câu hiện có") : session.kind === "placement" ? "Test đầu vào (mẫu)" : session.kind === "mini" ? (session.setId ? esc(publishedSets.find(s=>s.id===session.setId)?.title||"Mini Test") : "Mini Test (mẫu)") : "Part " + session.part + " — " + (isPractice ? "Chế độ luyện" : "Chế độ thi")) + '</h2>';
  if (session.timeLimit) html += '<div id="timerBox" class="timer">⏱ Đang tính thời gian</div>';
  html += '<div class="notice">' + (q.setId ? 'Bộ đề đã xuất bản. ' : 'Câu mẫu — chờ dữ liệu thật. ') + '' + (isPractice ? "Chế độ luyện: chọn đáp án sẽ thấy đúng/sai và giải thích ngay." : "Chế độ thi: làm hết rồi mới xem kết quả.") + '</div>';
  // Bảng số câu
  html += '<div class="palette">' + session.questions.map((qq, i) =>
    '<button class="' + (session.answers[qq.id] !== undefined ? "done " : "") + (session.flagged[qq.id] ? "flagged" : "") + '" onclick="jumpTo(' + i + ')">' + (i + 1) + "</button>").join("") + "</div>";
  html += '<div class="panel"><p><b>Câu ' + (session.idx + 1) + "/" + session.questions.length + '</b> · Part ' + q.part + ' · ' + esc(q.difficulty || "") + ' · ' + esc(q.topic || "") + '</p>';
  if (q.passage) html += '<div class="two-col"><div><p>' + esc(q.passage) + '</p></div><div>';
  if (q.image && /^assets\/images\/[a-zA-Z0-9_.-]+$/.test(q.image)) html += '<img class="question-image" src="' + esc(q.image) + '" alt="Ảnh câu hỏi Part 1">';
  else if (q.part === 1) html += '<div class="image-placeholder">Ảnh Part 1 sẽ xuất hiện khi thêm đường dẫn <code>image</code> vào dữ liệu câu hỏi.</div>';
  if (q.prompt) html += "<p>" + esc(q.prompt) + "</p>";
  html += "<p><b>" + esc(q.question) + "</b></p>";
  // Audio mẫu: giọng máy đọc transcript (ghi rõ là mẫu, chưa có mp3 thật)
  if (q.part <= 4) {
    html += '<div class="audio-box"><button class="btn btn-ghost btn-sm" onclick="playSample(' + q.id + ')">▶ ' + (q.audio ? 'Nghe audio' : 'Nghe mẫu') + '</button>' +
      '<label style="margin:0">Tốc độ <select id="speedSel" onchange="state.settings.audioSpeed=parseFloat(this.value);saveState()">' +
      [0.75, 1, 1.25].map(s => '<option value="' + s + '"' + (state.settings.audioSpeed === s ? " selected" : "") + ">" + s + "x</option>").join("") + "</select></label>" +
      '<span class="muted">' + (q.audio ? 'Phát file nghe của câu này.' : 'Giọng máy đọc transcript mẫu; chưa có MP3.') + '</span></div>';
  }
  html += q.options.map((op, i) => {
    let cls = "opt";
    if (picked === i) cls += " selected";
    if (isPractice && picked !== undefined && q.answer !== undefined) cls += (i === q.answer ? " correct" : (i === picked ? " wrong" : ""));
    return '<button class="' + cls + '" onclick="pickAnswer(' + i + ')">' + esc(op) + "</button>";
  }).join("");
  if (q.passage) html += "</div></div>";
  // Giải thích ngay ở chế độ luyện
  if (isPractice && picked !== undefined && q.answer !== undefined) {
    html += '<div class="panel" style="background:var(--bg-soft)"><b>' + (picked === q.answer ? "✅ Đúng rồi!" : "❌ Chưa đúng. Đáp án đúng là " + "ABCD"[q.answer]) + "</b><p>" + esc(q.explanation || "") + "</p>" +
      (q.transcript ? "<p><b>Transcript:</b> " + esc(q.transcript) + "</p>" : "") +
      '<p><a href="#" onclick="go(\'theory\');return false">Xem lại bài lý thuyết về dạng này →</a></p></div>';
  }
  html += '<p style="margin-top:14px"><button class="btn btn-ghost btn-sm" onclick="toggleFlag(' + q.id + ')">🚩 Đánh dấu nghi ngờ</button> ' +
    '<button class="btn btn-ghost btn-sm" onclick="prevQ()">← Câu trước</button> ' +
    (session.idx < session.questions.length - 1
      ? '<button class="btn btn-primary btn-sm" onclick="nextQ()">Câu tiếp →</button>'
      : '<button class="btn btn-primary" onclick="confirmSubmit()">Xác nhận nộp bài</button>') + "</p></div>";
  v.innerHTML = html;
}
function playSample(qid) {
  const q = allQuestions().find(x => x.id === qid);
  const text = q && q.transcript ? q.transcript : (q ? q.question : "");
  if (q && q.audio && /^assets\/audio\/[a-zA-Z0-9_.-]+$/.test(q.audio)) {
    if (window.currentAudio) window.currentAudio.pause();
    window.currentAudio = new Audio(q.audio);
    window.currentAudio.playbackRate = state.settings.audioSpeed || 1;
    window.currentAudio.play().catch(() => alert("Không phát được file nghe: " + q.audio));
    return;
  }
  if (!("speechSynthesis" in window)) { alert("Trình duyệt này không hỗ trợ giọng máy. Khi có mp3 thật, nút này sẽ phát file thật."); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = state.settings.audioSpeed || 1;
  speechSynthesis.speak(u);
}
async function pickAnswer(i) {
  const q = session.questions[session.idx];
  session.answers[q.id] = i;
  if (session.kind === 'practice' && q.setId && q.answer === undefined) {
    try { const r=await fetch('/api/grade',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids:[q.id]})});if(r.ok){const item=(await r.json()).result[0];Object.assign(q,item);} }
    catch(e) { /* result remains hidden until connection works */ }
  }
  persistSession(); renderSession(); // vẽ lại để hiện đúng/sai ở chế độ luyện
}
function toggleFlag(qid) { session.flagged[qid] = !session.flagged[qid]; persistSession(); renderSession(); }
function jumpTo(i) { session.idx = i; persistSession(); renderSession(); }
function prevQ() { if (session.idx > 0) { session.idx--; persistSession(); renderSession(); } }
function nextQ() { if (session.idx < session.questions.length - 1) { session.idx++; persistSession(); renderSession(); } }
function confirmSubmit() { if (confirm("Nộp bài ngay?")) submitSession(); }

// Nộp bài: chấm điểm, lưu sổ lỗi, cập nhật streak/XP (A6, A7)
async function submitSession() {
  if(!session)return;
  clearInterval(timerId);
  const missing=session.questions.filter(q=>q.setId&&q.answer===undefined);
  if(missing.length){
    try{const r=await fetch('/api/grade',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids:missing.map(q=>q.id)})});if(!r.ok)throw Error('Không chấm được đề. Kiểm tra kết nối rồi nộp lại.');const data=await r.json();for(const q of missing)Object.assign(q,data.result.find(x=>x.id===q.id));}
    catch(e){alert(e.message||'Không chấm được đề');return;}
  }
  let correct = 0;
  const rows = session.questions.map((q, i) => {
    const ok = session.answers[q.id] === q.answer;
    if (ok) correct++;
    else if (session.answers[q.id] !== undefined && !state.errors.find(e => e.qid === q.id)) state.errors.push({ qid: q.id, correctStreak: 0, note: "" });
    return { q, picked: session.answers[q.id], ok };
  });
  state.questionsDone += Object.keys(session.answers).length;
  const today = todayStr();
  if (state.lastActivityDate !== today) {
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate()-1);
    const prev = [yesterday.getFullYear(), String(yesterday.getMonth()+1).padStart(2,"0"), String(yesterday.getDate()).padStart(2,"0")].join("-");
    state.streak = state.lastActivityDate === prev ? state.streak + 1 : 1;
    state.lastActivityDate = today;
  }
  state.xp += correct * 10;
  state.lastScore = estimateScore(correct, session.questions.length);
  state.attempts.unshift({ date: todayStr(), kind: session.kind, correct, total: session.questions.length, score: state.lastScore });
  state.attempts = state.attempts.slice(0, 20);
  delete state.activeSession;
  saveState();
  // Trang kết quả & phân tích
  const perPart = {};
  rows.forEach(r => { perPart[r.q.part] = perPart[r.q.part] || { c: 0, t: 0 }; perPart[r.q.part].t++; if (r.ok) perPart[r.q.part].c++; });
  let html = '<h2>Kết quả</h2><div class="panel"><p style="font-size:22px">Tỉ lệ đúng: <b>' + state.lastScore + '%</b> <span class="muted">(bộ câu mẫu, không quy đổi TOEIC)</span></p>' +
    "<p>Đúng " + correct + "/" + session.questions.length + " câu · Đã trả lời " + Object.keys(session.answers).length + " câu.</p>" +
    "<p><b>Theo từng Part:</b></p>" + Object.keys(perPart).sort().map(p =>
      "<p>Part " + p + ": " + perPart[p].c + "/" + perPart[p].t + " đúng</p><div class='bar'><i style='width:" + Math.round(perPart[p].c / perPart[p].t * 100) + "%'></i></div>").join("") +
    '<p><b>Gợi ý:</b> Part yếu nhất của bạn nên ôn lại ở mục Lý thuyết, rồi luyện lại các câu sai trong Sổ lỗi sai.</p>' +
    '<p><button class="btn btn-primary" onclick="go(\'errors\')">Mở sổ lỗi sai →</button> <button class="btn btn-ghost" onclick="go(\'theory\')">Xem lý thuyết →</button></p></div>';
  html += "<h3>Xem lại toàn bộ đề</h3>" + rows.map((r, i) =>
    '<div class="panel"><p><b>Câu ' + (i + 1) + ' (Part ' + r.q.part + ')</b> — ' + (r.ok ? "✅ Đúng" : "❌ Sai") + "</p><p>" + esc(r.q.question) + "</p>" +
    "<p>Bạn chọn: " + (r.picked === undefined ? "bỏ trống" : esc(r.q.options[r.picked])) + "</p>" +
    "<p>Đáp án đúng: " + esc(r.q.options[r.q.answer]) + "</p><p>" + esc(r.q.explanation || "") + "</p>" +
    (r.q.transcript ? "<p><b>Transcript:</b> " + esc(r.q.transcript) + "</p>" : "") +
    '<p><button class="btn btn-ghost btn-sm" onclick="saveError(' + r.q.id + ')">Lưu câu này vào sổ lỗi sai</button></p></div>').join("");
  document.getElementById("view").innerHTML = html;
  session = null;
  localStorage.removeItem(SESSION_KEY);
}
function saveError(qid) {
  if (!state.errors.find(e => e.qid === qid)) state.errors.push({ qid, correctStreak: 0, note: "" });
  saveState(); alert("Đã lưu vào sổ lỗi sai!");
}

// ---------- Sổ lỗi sai (A7) ----------
function viewErrors() {
  if (!state.errors.length) return "<h2>Sổ lỗi sai</h2><p>Chưa có câu sai nào. Làm bài xong, câu sai sẽ tự gom vào đây.</p>";
  let html = "<h2>Sổ lỗi sai (" + state.errors.length + " câu)</h2><p class='muted'>Luyện lại riêng các câu sai — làm đúng liên tiếp 2 lần mới xóa khỏi sổ.</p>";
  state.errors.forEach(e => {
    const q = allQuestions().find(x => x.id === e.qid);
    if (!q) return;
    html += '<div class="panel"><p><b>Part ' + q.part + ':</b> ' + esc(q.question) + "</p><p>Đáp án đúng: " + esc(q.options[q.answer]) + " — " + esc(q.explanation || "") + "</p>" +
      '<label>Ghi chú của bạn</label><textarea onchange="saveNote(' + e.qid + ',this.value)">' + esc(e.note || "") + "</textarea>" +
      '<p style="margin-top:10px">Chuỗi đúng liên tiếp: ' + e.correctStreak + '/2 · <button class="btn btn-primary btn-sm" onclick="reviewError(' + e.qid + ')">Luyện lại câu này</button></p></div>';
  });
  return html;
}
function saveNote(qid, v) { const e = state.errors.find(x => x.qid === qid); if (e) { e.note = v; saveState(); } }
function reviewError(qid) {
  const q = allQuestions().find(x => x.id === qid);
  if (!q) return;
  if (session && !confirm("Bắt đầu ôn lỗi sẽ bỏ bài đang làm. Tiếp tục?")) { resumeSession(); return; }
  session = { kind: "practice", part: q.part, questions: [q], answers: {}, flagged: {}, idx: 0, startTime: Date.now(), timeLimit: 0, errorMode: true };
  persistSession(); renderSession();
}

// ---------- Từ vựng (A8) ----------
let vocabShelf='v2', vocabCollection=null, vocabIdx=0, vocabFlipped=false, gameWord=null;
function shelfVocab(name){if(vocabShelf==='v2'&&name!=='v2')VocabularyV2.leave();vocabShelf=name;vocabCollection=null;vocabIdx=0;vocabFlipped=false;renderView('vocab');}
function openVocab(id){vocabCollection=id;vocabIdx=0;vocabFlipped=false;renderView('vocab');}
function vocabWords(){if(vocabShelf==='mine')return state.myVocab;if(!vocabCollection)return [];
  if(vocabCollection.startsWith('sample:'))return SAMPLE_VOCAB.filter(w=>w.topic===vocabCollection.slice(7));
  return publishedWords.filter(w=>w.collectionId===vocabCollection);
}
function viewVocab(){
 if(vocabShelf==='v2')return VocabularyV2.render();
 let html='<div class="study-header"><span class="eyebrow">VOCABULARY</span><h2>Học từ theo bộ và chủ đề</h2><p>Chọn bộ từ, lật thẻ để xem nghĩa rồi tự đánh giá mức độ nhớ.</p></div>';
 html+='<div class="shelf-tabs"><button onclick="shelfVocab(\'v2\')">Kho từ vựng V2</button><button class="'+(vocabShelf==='system'?'active':'')+'" onclick="shelfVocab(\'system\')">Bộ từ vựng hệ thống</button><button class="'+(vocabShelf==='mine'?'active':'')+'" onclick="shelfVocab(\'mine\')">Bộ sưu tập của tôi ('+state.myVocab.length+')</button></div>';
 if(vocabShelf==='system'&&!vocabCollection){
   const groups=[...new Set(publishedCollections.map(c=>c.category||'TOEIC'))];
   html+='<div class="category-pills"><span class="badge">Bộ mẫu</span>'+groups.map(x=>'<span class="badge">'+esc(x)+'</span>').join('')+'</div>';
   html+='<div class="collection-grid">'+VOCAB_TOPICS.map((t,i)=>'<button class="collection-card tone-'+i%4+'" onclick="openVocab(\'sample:'+t+'\')"><small>BỘ MẪU · '+SAMPLE_VOCAB.filter(w=>w.topic===t).length+' TỪ</small><strong>'+esc(t)+'</strong><span>Học bộ này →</span></button>').join('')+
     publishedCollections.map((c,i)=>{const cover=/^assets\/images\/[a-zA-Z0-9_.-]+$/.test(c.cover||'')?' style="background-image:linear-gradient(90deg,rgba(83,18,22,.82),rgba(83,18,22,.20)),url(\''+esc(c.cover)+'\')"':'';return '<button class="collection-card tone-'+i%4+'"'+cover+' onclick="openVocab(\''+c.id+'\')"><small>'+esc(c.category||'TOEIC')+' · '+publishedWords.filter(w=>w.collectionId===c.id).length+' TỪ</small><strong>'+esc(c.title)+'</strong><span>Học bộ này →</span></button>'}).join('')+'</div>';
   return html;
 }
 const words=vocabWords(),w=words[vocabIdx%Math.max(words.length,1)];
 if(vocabShelf==='system')html+='<button class="text-button" onclick="openVocab(null)">← Tất cả bộ từ</button>';
 html+='<div class="deck-layout"><div><h3>'+esc(vocabShelf==='mine'?'Từ của tôi':vocabCollection?.startsWith('sample:')?vocabCollection.slice(7):publishedCollections.find(c=>c.id===vocabCollection)?.title||'Bộ từ')+'</h3><p class="muted">'+words.length+' từ · '+(words.length?Math.min(vocabIdx+1,words.length):0)+'/'+words.length+'</p>';
 if(w)html+='<div class="flip-card '+(vocabFlipped?'flipped':'')+'" id="flipCard" role="button" tabindex="0" aria-label="Lật thẻ từ vựng" onclick="flipVocab()" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();flipVocab()}"><div class="flip-inner"><div class="flip-face"><span class="eyebrow">TỪ VỰNG</span><strong>'+esc(w.word)+'</strong><span>'+esc(w.phonetic||'')+' · '+esc(w.type||'')+'</span><small>Bấm để xem nghĩa ↻</small></div><div class="flip-face flip-back"><span class="eyebrow">NGHĨA</span><strong>'+esc(w.meaning)+'</strong><p>'+esc(w.example||'')+'</p><small>Bấm để lật lại ↻</small></div></div></div><div class="deck-actions"><button class="btn btn-ghost btn-sm" onclick="gradeCurrentVocab(0)">Chưa nhớ</button><button class="btn btn-primary btn-sm" onclick="gradeCurrentVocab(1)">Đã nhớ</button><button class="btn btn-ghost btn-sm" onclick="nextVocab()">Từ tiếp →</button></div>';
 else html+='<div class="panel">Bộ này chưa có từ. Admin có thể thêm nội dung sau.</div>';
 html+='</div><aside class="word-list"><h3>Danh sách từ</h3>'+words.map((x,i)=>'<button class="word-row '+(i===vocabIdx?'active':'')+'" onclick="vocabIdx='+i+';vocabFlipped=false;renderView(\'vocab\')"><b>'+esc(x.word)+'</b><span>'+esc(x.meaning)+'</span></button>').join('')+'</aside></div>';
 if(vocabShelf==='mine')html+='<div class="panel"><h3>Thêm từ của bạn</h3><div class="two-col"><div><label>Từ</label><input type="text" id="nwWord"></div><div><label>Nghĩa</label><input type="text" id="nwMean"></div></div><p style="margin-top:12px"><button class="btn btn-primary btn-sm" onclick="addMyVocab()">Thêm từ</button></p></div>';
 return html;
}
function flipVocab(){vocabFlipped=!vocabFlipped;document.getElementById('flipCard')?.classList.toggle('flipped',vocabFlipped);}
function nextVocab(){const words=vocabWords();if(!words.length)return;vocabIdx=(vocabIdx+1)%words.length;vocabFlipped=false;renderView('vocab');}
function gradeCurrentVocab(grade){const w=vocabWords()[vocabIdx];if(!w)return;const x=state.vocabState[w.id]||{box:1};x.box=grade?Math.min(5,x.box+1):1;state.vocabState[w.id]=x;state.xp+=5;saveState();nextVocab();}
function addMyVocab(){const word=document.getElementById('nwWord').value.trim(),meaning=document.getElementById('nwMean').value.trim();if(!word||!meaning)return alert('Nhập đủ từ và nghĩa nhé.');state.myVocab.push({id:Date.now(),word,meaning,type:'',phonetic:'',example:'',synonyms:[],topic:'Của tôi'});saveState();renderView('vocab');}
// ---------- Lý thuyết (8 mục) ----------
let theorySection=1, theoryLesson=null, theoryQuery='';
function selectTheorySection(id){theorySection=id;theoryLesson=null;theoryQuery='';renderView('theory');}
function selectTheoryLesson(id){theoryLesson=id;renderView('theory');}
function searchTheory(query){theoryQuery=query.trim().toLowerCase();theoryLesson=null;renderView('theory');const input=document.getElementById('theoryQuery');if(input){input.focus();input.setSelectionRange(input.value.length,input.value.length);}}
function viewTheory(){
 const items=theoryQuery?SAMPLE_THEORY.filter(l=>(l.title+' '+l.summary+' '+l.content).toLowerCase().includes(theoryQuery)):SAMPLE_THEORY.filter(l=>l.section===theorySection);
 const lesson=SAMPLE_THEORY.find(l=>l.id===theoryLesson);
 let html='<div class="study-header"><span class="eyebrow">THƯ VIỆN HỌC</span><h2>Lý thuyết TOEIC</h2><p>Chọn chủ đề, mở từng bài để đọc và đánh dấu khi đã học.</p></div>';
 html+='<div class="theory-layout"><aside class="theory-sidebar"><h3>Chủ đề</h3>'+THEORY_SECTIONS.map(sec=>'<button class="'+(theorySection===sec.id&&!theoryQuery?'active':'')+'" onclick="selectTheorySection('+sec.id+')"><span>'+('0'+sec.id).slice(-2)+'</span>'+esc(sec.title)+'</button>').join('')+'</aside><div class="theory-main"><input id="theoryQuery" type="text" placeholder="Tìm bài học, ví dụ: bị động, Part 2…" value="'+esc(theoryQuery)+'" oninput="searchTheory(this.value)">';
 if(lesson&&!theoryQuery){const part=lesson.section===2?lesson.id-3:null;html+='<button class="text-button" onclick="selectTheoryLesson(null)">← Danh sách bài học</button><article class="lesson-detail"><span class="eyebrow">BÀI '+lesson.id+' · '+esc(THEORY_SECTIONS.find(x=>x.id===lesson.section)?.title||'')+'</span><h2>'+esc(lesson.title)+'</h2><p class="lead-text">'+esc(lesson.summary)+'</p><div class="lesson-body">'+esc(lesson.content)+'</div><div class="lesson-tip"><b>Ghi nhớ</b><p>'+esc(lesson.tips)+'</p></div><div class="lesson-actions"><button class="btn btn-ghost" onclick="markTheory('+lesson.id+')">'+(state.theoryDone[lesson.id]?'✓ Đã học':'Đánh dấu đã học')+'</button>'+(part?'<button class="btn btn-primary" onclick="go(\'practice\');choosePracticeSkill(\''+(part<=4?'listening':'reading')+'\');choosePracticePart('+part+')">Luyện Part '+part+' →</button>':'')+'</div></article>';
 }else{html+='<h3>'+esc(theoryQuery?'Kết quả tìm kiếm':THEORY_SECTIONS.find(x=>x.id===theorySection)?.title||'')+' <small>('+items.length+' bài)</small></h3><div class="lesson-grid">'+items.map(l=>'<button class="lesson-card" onclick="theorySection='+l.section+';theoryQuery=\'\';selectTheoryLesson('+l.id+')"><span class="eyebrow">BÀI '+('0'+l.id).slice(-2)+'</span><strong>'+esc(l.title)+'</strong><span>'+esc(l.summary)+'</span><small>'+(state.theoryDone[l.id]?'✓ Đã học':'Đọc bài →')+'</small></button>').join('')+'</div>';}
 return html+'</div></div>';
}
function markTheory(id){if(!state.theoryDone[id]){state.theoryDone[id]=true;state.xp+=5;saveState();}renderView('theory');}

// ---------- Lộ trình (A11) ----------
function viewRoadmap() {
  const items = state.roadmap;
  let html = "<h2>Lộ trình học</h2><p class='muted'>Lộ trình theo mục tiêu và ngày thi, chia theo tuần/ngày. Tick hoàn thành từng mục.</p>" +
    '<p><button class="btn btn-primary" onclick="generateRoadmap()">Tạo lộ trình từ mục tiêu / ngày thi</button></p>';
  html += items.length ? items.map(it =>
    '<div class="panel"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" ' + (it.done ? "checked" : "") + ' onchange="toggleRoad(' + it.id + ')" style="width:20px;height:20px"> <span style="text-decoration:' + (it.done ? "line-through" : "none") + '">' + esc(it.text) + "</span></label></div>").join("")
    : "<p>Chưa có lộ trình. Bấm nút trên để tạo.</p>";
  html += '<div class="panel"><h3>Thêm mục riêng</h3><input type="text" id="roadText" placeholder="Ví dụ: Ôn 20 từ chủ đề Tài chính"><p style="margin-top:10px"><button class="btn btn-ghost btn-sm" onclick="addRoad()">Thêm</button></p></div>';
  return html;
}
function generateRoadmap() {
  const p = state.profile;
  const steps = [
    "Tuần 1: Học lý thuyết Part 1–2 + 50 từ vựng cơ bản",
    "Tuần 2: Luyện Part 1–2 + ngữ pháp từ loại",
    "Tuần 3: Học lý thuyết Part 3–4 + nghe mỗi ngày",
    "Tuần 4: Luyện Part 3–4 + Part 5",
    "Tuần 5: Luyện Part 6–7 + đọc hiểu",
    "Tuần 6: Thi thử Mini Test, xem lại lỗi sai",
    "Tuần 7: Thi thử Full Test, ôn lại Part yếu nhất",
    "Mục tiêu: đạt " + p.target + "+ điểm" + (p.examDate ? " trước ngày " + p.examDate : "")
  ];
  state.roadmap = steps.map((t, i) => ({ id: i + 1, text: t, done: false }));
  saveState(); renderView("roadmap");
}
function toggleRoad(id) { const it = state.roadmap.find(x => x.id === id); if (it) { it.done = !it.done; saveState(); renderView("roadmap"); } }
function addRoad() {
  const t = document.getElementById("roadText").value.trim(); if (!t) return;
  state.roadmap.push({ id: Date.now(), text: t, done: false }); saveState(); renderView("roadmap");
}

// ---------- Thống kê (A12) ----------
function viewStats() {

  let html = "<h2>Thống kê tiến độ</h2>";
  html += '<div class="panel"><h3>Tỉ lệ đúng qua các lần làm bài</h3>' +
    (state.attempts.length ? state.attempts.map(a => "<p>" + esc(a.date) + " — " + esc(a.kind) + ": " + a.correct + "/" + a.total + " đúng, " + a.score + "%" + "</p><div class='bar'><i style='width:" + Math.round(a.correct / a.total * 100) + "%'></i></div>").join("") : "<p>Chưa có lần thi nào.</p>") + "</div>";
  html += '<div class="panel"><h3>Tổng quan</h3><p>Câu đã làm: <b>' + state.questionsDone + '</b> · Từ đã học: <b>' + allVocab().length + '</b> · Câu sai đang ôn: <b>' + state.errors.length + '</b> · Bài lý thuyết đã học: <b>' + Object.keys(state.theoryDone).length + '/21</b></p></div>';
  return html;
}

// ---------- Cài đặt (A14) ----------
function viewSettings() {
  const s = state.settings;
  return "<h2>Cài đặt</h2>" +
    '<div class="panel"><label>Chế độ sáng / tối</label><p><button class="btn btn-ghost" onclick="toggleTheme()">Đổi sang ' + (s.theme === "dark" ? "sáng" : "tối") + '</button></p>' +
    '<label>Cỡ chữ (px)</label><input type="number" id="setFont" value="' + s.fontSize + '" min="14" max="20">' +
    '<label>Tốc độ audio mặc định</label><select id="setSpeed">' + [0.75, 1, 1.25].map(v => '<option value="' + v + '"' + (s.audioSpeed === v ? " selected" : "") + ">" + v + "x</option>").join("") + "</select>" +
    '<p style="margin-top:16px"><button class="btn btn-primary" onclick="saveSettings()">Lưu cài đặt</button></p></div>' +
    '<div class="panel"><h3>Khung chờ</h3><p class="muted">Đăng nhập Google, gói trả phí, AI giải thích, diễn đàn — ghi rõ là khung chờ, chưa tích hợp thật trong bản tĩnh này.</p>' +
    '<p><button class="btn btn-ghost" onclick="if(confirm(\'Xóa toàn bộ tiến độ trên máy này?\')){localStorage.removeItem(LS_KEY);location.reload()}">Xóa toàn bộ tiến độ</button></p></div>';
}
function saveSettings() {
  state.settings.fontSize = parseInt(document.getElementById("setFont").value) || 16;
  state.settings.audioSpeed = parseFloat(document.getElementById("setSpeed").value);
  saveState(); applyTheme(); alert("Đã lưu cài đặt!");
}

// ---------- Admin (B) ----------
function viewAdmin() {
  const qs = allQuestions();
  let html = "<h2>Admin — Quản lý câu hỏi</h2><p class='muted'>Thêm/sửa/xóa câu hỏi, nhập hàng loạt từ JSON, upload audio/ảnh (bản tĩnh: chỉ lưu tên file, chưa upload thật lên server).</p>";
  html += '<div class="panel"><h3>Thêm câu hỏi mới</h3><label>Part</label><select id="adPart">' + [1, 2, 3, 4, 5, 6, 7].map(p => "<option>" + p + "</option>").join("") + "</select>" +
    '<label>Câu hỏi</label><input type="text" id="adQ"><label>Đáp án đúng (A/B/C/D)</label><select id="adAns"><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select>' +
    '<label>4 lựa chọn, mỗi dòng 1 lựa chọn (ghi cả A. …)</label><textarea id="adOpts" rows="4" placeholder="A. …&#10;B. …&#10;C. …&#10;D. …"></textarea>' +
    '<label>Giải thích</label><input type="text" id="adExp">' +
    '<p style="margin-top:12px"><button class="btn btn-primary" onclick="addQuestion()">Thêm câu hỏi</button></p></div>';
  html += '<div class="panel"><h3>Nhập hàng loạt từ JSON</h3><p class="muted">Dán mảng JSON giống mẫu trong data/questions.json rồi bấm Nhập. Sai định dạng sẽ báo lỗi, không nhập gì cả.</p><textarea id="adJson" rows="4" placeholder=\'[{"part":5,"question":"...","options":["A. ..","B. ..","C. ..","D. .."],"answer":0,"explanation":"..."}]\'></textarea><p style="margin-top:10px"><button class="btn btn-ghost" onclick="importJson()">Nhập JSON</button></p></div>';
  html += '<div class="panel"><h3>Upload audio / ảnh</h3><label>File audio (mp3) — bản tĩnh chỉ ghi tên file</label><input type="file" accept="audio/*" onchange="alert(\'Đã chọn: \'+this.files[0].name+\' — bản tĩnh chưa upload lên server. Hãy copy file vào assets/audio/ theo README.\')"><label>Ảnh Part 1</label><input type="file" accept="image/*" onchange="alert(\'Đã chọn: \'+this.files[0].name+\' — copy file vào assets/images/ theo README.\')"></div>';
  html += "<h3>Danh sách câu hỏi (" + qs.length + ")</h3>" + qs.map(q =>
    '<div class="panel"><p><b>#' + q.id + ' · Part ' + q.part + ':</b> ' + esc(q.question) + "</p><p class='muted'>" + esc(q.options.join(" | ")) + "</p>" +
    (q.id > 100 ? '<button class="btn btn-ghost btn-sm" onclick="deleteQ(' + q.id + ')">Xóa</button>' : '<span class="badge">Câu mẫu</span>') + "</div>").join("");
  html += '<div class="panel"><h3>Thống kê hệ thống</h3><p>Câu hỏi: ' + qs.length + ' · Từ vựng: ' + allVocab().length + ' · Lần thi: ' + state.attempts.length + ' · Báo lỗi: ' + state.reports.length + '</p></div>';
  html += '<div class="panel"><h3>Báo lỗi từ người học</h3><p>' + (state.reports.length ? state.reports.map(r => esc(r)).join("<br>") : "Chưa có báo lỗi nào.") + '</p><label>Báo 1 lỗi mẫu</label><input type="text" id="repText" placeholder="Ví dụ: Câu 9 đáp án sai?"><p style="margin-top:10px"><button class="btn btn-ghost btn-sm" onclick="addReport()">Gửi báo lỗi</button></p></div>';
  return html;
}
function addQuestion() {
  const q = document.getElementById("adQ").value.trim();
  const opts = document.getElementById("adOpts").value.split("\n").map(s => s.trim()).filter(Boolean);
  if (!q || opts.length !== 4) { alert("Nhập câu hỏi và đủ 4 lựa chọn (mỗi dòng 1 lựa chọn)."); return; }
  state.customQuestions.push({ id: 1000 + Date.now() % 100000, part: parseInt(document.getElementById("adPart").value), difficulty: "Trung bình", topic: "Admin thêm", question: q, options: opts, answer: parseInt(document.getElementById("adAns").value), explanation: document.getElementById("adExp").value, transcript: "" });
  saveState(); alert("Đã thêm câu hỏi!"); renderView("admin");
}
function deleteQ(id) { state.customQuestions = state.customQuestions.filter(q => q.id !== id); saveState(); renderView("admin"); }
function importJson() {
  try {
    const arr = JSON.parse(document.getElementById("adJson").value);
    if (!Array.isArray(arr)) throw new Error("not array");
    let n = 0;
    arr.forEach(o => { if (o.question && Array.isArray(o.options) && o.options.length === 4) { state.customQuestions.push({ id: 1000 + Date.now() % 100000 + n, part: o.part || 5, difficulty: "Trung bình", topic: "Import", question: o.question, options: o.options, answer: o.answer || 0, explanation: o.explanation || "", transcript: o.transcript || "" }); n++; } });
    saveState(); alert("Đã nhập " + n + " câu!"); renderView("admin");
  } catch (e) { alert("JSON sai định dạng, chưa nhập câu nào. Kiểm tra lại dấu ngoặc và dấu phẩy."); }
}
function addReport() {
  const t = document.getElementById("repText").value.trim(); if (!t) return;
  state.reports.push(t); saveState(); renderView("admin");
}

// ---------- Trang Sắp có (C) ----------
function viewSoon() {
  return "<h2>Sắp có</h2><p class='muted'>Các tính năng làm sau, hiện chỉ là khung chờ:</p>" +
    ["Giải thích câu sai bằng AI", "Luyện nói / Shadowing (nghe rồi đọc lại)", "Học nhóm / thách đấu bạn bè", "PWA offline một phần", "Gói miễn phí và gói trả phí", "Diễn đàn hỏi đáp dưới từng câu hỏi"]
      .map(t => '<div class="panel"><h3>' + t + '</h3><p><span class="badge warn">Sắp có</span></p></div>').join("");
}

// ---------- Khởi động app ----------
initLanding();
updateAccountButton();
bootLearning();

function viewMockLibrary(){const sets=publishedSets.filter(s=>['full','mini'].includes(s.kind));return '<div class="study-header"><span class="eyebrow">TOEIC TEST CENTER</span><h2>Thi thử TOEIC</h2><p>Chọn đề đã xuất bản. Đề mẫu chỉ dùng để thử giao diện.</p></div>'+ (sets.length?sets.map(s=>{const n=allQuestions().filter(q=>q.setId===s.id).length;return '<article class="panel"><span class="badge">'+(s.kind==='full'?'Full Test':'Mini Test')+'</span><h3>'+esc(s.title)+'</h3><p>'+n+' câu · '+esc(s.level||'')+'</p><button class="btn btn-primary" data-exam-id="'+esc(s.id)+'" onclick="beginPublishedExam(this.dataset.examId)">Bắt đầu thi →</button></article>';}).join(''):'<div class="panel">Chưa có Full Test hoặc Mini Test đã xuất bản.</div>')+'<div class="panel"><h3>Thử giao diện bằng câu hiện có</h3><button class="btn btn-ghost" onclick="startSession(\'mini\')">Mini Test mẫu</button></div>';}
function beginPublishedExam(id){const s=publishedSets.find(s=>s.id===id);if(s&&['full','mini'].includes(s.kind))startSession(s.kind,0,s.id);}
