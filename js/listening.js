"use strict";

let selectedListeningBook = "";
let listeningPart = 0;
let listeningPlayer = null;

const listeningParts = [
  ["Mô tả ảnh", "Photographs", "rose"],
  ["Hỏi đáp", "Question–Response", "indigo"],
  ["Hội thoại", "Conversations", "teal"],
  ["Bài nói ngắn", "Short Talks", "amber"]
];
const listeningNumber = new Intl.NumberFormat("vi-VN");

function openListeningBook(id) {
  selectedListeningBook = selectedListeningBook === id ? "" : id;
  listeningPart = 0;
  renderView("practice");
  if (selectedListeningBook) document.getElementById("listeningPartsTitle")?.focus();
  else document.querySelectorAll(".listening-book").forEach(button => {
    if (button.dataset.book === id) button.focus();
  });
}

function listeningBooks() {
  const books = new Map();
  const titles = { intern: "Intern", "economy-v1": "Economy Vol 1",
    "economy-v2": "Economy Vol 2", "economy-v4": "Economy Vol 4",
    "economy-v5": "Economy Vol 5", tomato: "Tomato", "xanh-cam": "Xanh Cam" };
  for (const set of publishedSets.filter(item => item.listeningBook)) {
    const bookId = set.listeningBook === "economy-v1-t01" ? "economy-v1" : set.listeningBook;
    if (!books.has(bookId)) books.set(bookId, { title: titles[bookId] || set.title, lessons: [] });
    books.get(bookId).lessons.push(set);
  }
  for (const book of books.values()) book.lessons.sort((a, b) => a.id.localeCompare(b.id));
  for (const set of publishedSets.filter(item => !item.listeningBook)) {
    const counts = new Map();
    for (const question of publishedQuestions) {
      if (question.setId === set.id && question.part <= 4) {
        counts.set(question.part, (counts.get(question.part) || 0) + 1);
      }
    }
    if (counts.size) books.set("published:" + set.id, { title: set.title, lessons: [...counts].map(
      ([part, target]) => ({ id: set.id, title: set.title, part, target })
    ) });
  }
  return books;
}

function availableListeningCount(lessons) {
  return lessons.reduce((sum, item) => sum + (item.available === false ? 0 : Number(item.target) || 0), 0);
}

function viewListeningLibrary() {
  const books = listeningBooks();
  const allCount = [...books.values()].reduce((sum, book) => sum + availableListeningCount(book.lessons), 0);
  let html = '<section class="study-screen listening-library"><header class="study-page-head">' +
    '<h1>Luyện nghe TOEIC</h1><p>Chọn bộ nghe, Part và bài luyện.</p></header>' +
    practiceTabs("listening") +
    '<div class="study-hero listening-hero"><div><span class="study-hero-label">TOEIC Listening</span>' +
    '<h2>Nghe kỹ.<br>Bắt đúng ý.</h2><p>Luyện từng Part với audio và câu hỏi theo bộ đề.</p></div>' +
    '<div class="study-hero-tile"><div class="listen-wave" aria-hidden="true">' +
    [18, 34, 24, 48, 61, 33, 49, 29, 19].map(height => '<i style="--wave:' + height + '%"></i>').join("") +
    '</div>' + (books.size ? '<strong>' + listeningNumber.format(allCount) + '</strong><span>câu có thể luyện</span>'
      : '<strong>1–4</strong><span>Part Listening</span>') + '</div></div>';

  if (session) {
    const answered = Object.keys(session.answers).length;
    const total = session.questions.length;
    html += '<div class="study-card listening-resume"><div><strong>Bài đang làm</strong><p>Đã trả lời ' +
      answered + '/' + total + ' câu</p><progress value="' + answered + '" max="' + total + '" aria-label="Câu đã trả lời"></progress></div>' +
      '<button class="btn btn-primary btn-sm" onclick="resumeSession()">Tiếp tục bài →</button></div>';
  }

  if (!books.size) {
    const message = accountStatus === "loading" ? "Đang tải bộ nghe…" : accountStatus === "error" || account
      ? "Chưa tải được bộ nghe." : '<div class="trial-entry"><button class="btn btn-primary btn-sm" onclick="openTrial(1)">Học thử không cần tài khoản</button> <button class="btn btn-ghost btn-sm" onclick="openAccount()">Đăng nhập</button></div>';
    return html + '<div class="study-card study-empty">' + message + '</div></section>';
  }

  const tones = ["rose", "indigo", "teal", "amber"];
  html += '<div class="study-section-head"><div><h2>Bộ nghe</h2><p>' + listeningNumber.format(books.size) +
    ' bộ trong thư viện</p></div></div><div class="part-grid listening-books">' + [...books].map(([id, book], index) => {
    const pending = book.lessons.filter(lesson => lesson.available === false).length;
    return '<button type="button" class="study-card listening-book tone-' + tones[index % tones.length] +
      '" aria-expanded="' + (selectedListeningBook === id) + '" data-book="' + esc(id) +
      '" onclick="openListeningBook(this.dataset.book)"><span class="study-icon" aria-hidden="true">♫</span><strong>' +
      esc(book.title) + '</strong><span class="listen-card-foot"><span>' + listeningNumber.format(availableListeningCount(book.lessons)) +
      ' câu</span><span aria-hidden="true">→</span></span>' +
      (pending ? '<small>' + pending + ' bài thiếu dữ liệu nghe</small>' : '') + '</button>';
  }).join("") + '</div>';

  const book = books.get(selectedListeningBook);
  if (!book) return html + '</section>';
  html += '<div class="study-section-head"><div><h2 tabindex="-1" id="listeningPartsTitle">Chọn Part</h2><p>' +
    esc(book.title) + '</p></div></div><div class="part-grid listening-parts">' + listeningParts.map(([vi, en, color], index) => {
    const part = index + 1;
    const lessons = book.lessons.filter(set => set.part === part);
    const count = availableListeningCount(lessons);
    const label = count ? listeningNumber.format(count) + ' câu' : lessons.length ? 'Thiếu dữ liệu nghe' : 'Chưa có bài';
    return '<button type="button" class="study-card listening-part tone-' + color + '" ' +
      (lessons.length ? 'aria-pressed="' + (listeningPart === part) + '" onclick="choosePracticePart(' + part + ')"' : 'disabled') +
      '><span class="study-icon">Part ' + part + '</span><strong>' + vi + '</strong><small>' + en +
      '</small><span class="listen-card-foot"><span>' + label + '</span>' +
      (lessons.length ? '<span aria-hidden="true">→</span>' : '') + '</span></button>';
  }).join("") + '</div>';

  const lessons = book.lessons.filter(set => set.part === listeningPart);
  if (lessons.length) {
    html += '<div class="study-section-head"><div><h2 tabindex="-1" id="listeningLessonsTitle">Bài luyện · Part ' + listeningPart +
      '</h2><p>' + esc(book.title) + '</p></div></div><div class="listening-lessons">' +
      lessons.map(set => '<article class="study-card listening-lesson"><div><h3>' + esc(set.title) + '</h3><p>' +
        listeningNumber.format(set.target) + ' câu</p></div>' + (set.available === false ?
        '<span class="listening-unavailable">Thiếu audio hoặc hình</span>' : '<div class="part-actions">' +
        '<button class="btn btn-primary btn-sm" data-listening-set="' + esc(set.id) +
        '" onclick="startSession(\'practice\',' + set.part + ',this.dataset.listeningSet)">Luyện tập</button>' +
        '<button class="btn btn-ghost btn-sm" data-listening-set="' + esc(set.id) +
        '" onclick="startSession(\'exam\',' + set.part + ',this.dataset.listeningSet)">Chế độ thi</button></div>') + '</article>').join('') + '</div>';
  }
  return html + '</section>';
}

function stopListeningPlayer() {
  if (!listeningPlayer) return;
  listeningPlayer.request.abort();
  listeningPlayer.audio.pause();
  listeningPlayer.audio.removeAttribute("src");
  listeningPlayer.audio.load();
  if (listeningPlayer.url) URL.revokeObjectURL(listeningPlayer.url);
  listeningPlayer = null;
}

window.addEventListener("pagehide", stopListeningPlayer);

function listeningSegment(index = session.idx) {
  const question = session.questions[index];
  if (!question.groupId || session.errorMode) return { first: index, last: index };
  let first = index;
  let last = index;
  const group = question.groupId;
  while (session.questions[first - 1]?.groupId === group) first--;
  while (session.questions[last + 1]?.groupId === group) last++;
  return { first, last };
}

function mountListeningPlayer(host, source, first) {
  stopListeningPlayer();
  host.innerHTML = '<div class="audio-box"><audio preload="metadata"></audio>' +
    '<button class="btn btn-ghost btn-sm listening-play" type="button" disabled>▶ Phát</button>' +
    '<button class="btn btn-ghost btn-sm listening-rewind" type="button" aria-label="Lùi 10 giây" disabled>↶ 10 giây</button>' +
    '<label>Tốc độ <select>' + [0.75, 1, 1.25].map(rate => '<option value="' + rate + '">' + rate + 'x</option>').join('') +
    '</select></label><span class="muted" role="status"></span></div>';
  const audio = host.querySelector("audio");
  const button = host.querySelector(".listening-play");
  const rewind = host.querySelector(".listening-rewind");
  const select = host.querySelector("select");
  const status = host.querySelector('[role="status"]');
  const player = { session, audio, first, request: new AbortController(), url: "" };
  listeningPlayer = player;
  select.value = String(state.settings.audioSpeed || 1);
  audio.playbackRate = Number(select.value) || 1;
  select.addEventListener("change", () => {
    audio.playbackRate = Number(select.value);
    state.settings.audioSpeed = audio.playbackRate;
    saveState();
  });
  const update = () => {
    if (listeningPlayer !== player) return;
    button.textContent = !audio.paused && !audio.ended ? "⏸ Tạm dừng" :
      audio.currentTime > 0 && !audio.ended ? "▶ Tiếp tục" : "▶ Phát";
  };
  for (const event of ["play", "pause", "ended"]) audio.addEventListener(event, update);
  const showError = () => {
    if (listeningPlayer === player) status.textContent = "Không phát được audio.";
  };
  audio.addEventListener("error", showError);
  status.textContent = "Đang tải audio…";
  // Buffer each original file once so the browser can seek locally on pause and resume.
  fetch(source, { signal: player.request.signal })
    .then(response => {
      if (!response.ok) throw Error("Audio unavailable");
      return response.blob();
    })
    .then(blob => {
      if (listeningPlayer !== player) return;
      player.url = URL.createObjectURL(blob);
      audio.src = player.url;
      button.disabled = false;
      rewind.disabled = false;
      status.textContent = "";
    })
    .catch(showError);
  rewind.addEventListener("click", () => { audio.currentTime = Math.max(0, audio.currentTime - 10); });
  button.addEventListener("click", async () => {
    if (!audio.paused && !audio.ended) {
      audio.pause();
      return;
    }
    status.textContent = "";
    try { await audio.play(); } catch { showError(); }
  });
}

function viewListeningQuestion(question, index) {
  const practice = session.kind === "practice";
  const picked = session.answers[question.id];
  const reveal = practice && picked !== undefined && question.answer !== undefined;
  const hide = question.part <= 2 && !reveal;
  let html = '<section class="panel listening-question"><h3>Câu ' + question.sourceNumber + '</h3>';
  if (!hide) html += '<p><b>' + esc(question.question) + '</b></p>';
  html += question.options.map((option, choice) => {
    const letter = "ABCD"[choice];
    let style = "opt";
    if (picked === choice) style += " selected";
    if (reveal && choice === question.answer) style += " correct";
    if (reveal && choice === picked && picked !== question.answer) style += " wrong";
    return '<button class="' + style + '" aria-pressed="' + (picked === choice) +
      '" onclick="pickAnswer(' + choice + ',' + index + ')">' + letter +
      (hide ? "" : ". " + esc(option)) + '</button>';
  }).join("");
  if (reveal) {
    html += '<div class="listening-feedback"><b>' + (picked === question.answer ? "Đúng rồi!" :
      "Đáp án đúng là " + "ABCD"[question.answer]) + '</b><p>' + esc(question.explanation) + '</p>';
    if (question.part <= 2 && question.transcript) html += '<p><b>Transcript</b> ' + esc(question.transcript) + '</p>';
    if (question.sourceNotes?.image_origin) html += '<p><b>Nguồn ảnh</b> ' + esc(question.sourceNotes.image_origin) + '</p>';
    if (question.sourceNotes?.answer_source) html += '<p><b>Nguồn đáp án</b> ' +
      esc(typeof question.sourceNotes.answer_source === 'string' ? question.sourceNotes.answer_source :
        JSON.stringify(question.sourceNotes.answer_source)) + '</p>';
    html += '</div>';
  }
  html += '<button class="btn btn-ghost btn-sm" aria-pressed="' + Boolean(session.flagged[question.id]) +
    '" onclick="toggleFlag(' + question.id + ')">🚩 Đánh dấu nghi ngờ</button></section>';
  return html;
}

function renderListeningSession(view, question) {
  const { first, last } = listeningSegment();
  const grouped = question.part > 2 && !session.errorMode;
  const label = grouped ? "Đoạn" : "Câu";
  const total = session.questions.length;
  const title = publishedSets.find(set => set.id === question.setId)?.title;
  let work = view.querySelector("#listeningWork");
  const changedSegment = listeningPlayer?.session === session && listeningPlayer.first !== first;
  if (!listeningPlayer || listeningPlayer.session !== session || listeningPlayer.first !== first || !work) {
    view.innerHTML = '<section class="listening-session"><div class="group-heading"><h2>Part ' + question.part +
      ' · ' + esc(title) + '</h2><button class="btn btn-ghost btn-sm" onclick="go(\'practice\')">Thoát bài</button></div>' +
      '<div id="listeningAudio"></div><div id="listeningWork"></div></section>';
    mountListeningPlayer(view.querySelector("#listeningAudio"), question.audio, first);
    work = view.querySelector("#listeningWork");
  }
  const progress = 'Tiến độ ' + (first + 1) + (last === first ? '' : '–' + (last + 1)) + '/' + total +
    ' · Đã trả lời ' + Object.keys(session.answers).length + '/' + total;
  let html = '<p class="muted listening-progress">' + progress + '</p>';
  if (question.image) {
    const alt = question.part === 1 ? "Ảnh câu hỏi Part 1" : "Biểu đồ hoặc hình của đoạn nghe";
    html += '<img class="question-image" src="' + esc(question.image) + '" alt="' + alt + '">';
  }
  html += '<div class="listening-question-grid' + (grouped ? ' is-grouped' : '') + '">' +
    session.questions.slice(first, last + 1).map((item, i) => viewListeningQuestion(item, first + i)).join("") + '</div>';
  const transcript = session.kind === "practice" && grouped &&
    session.questions.slice(first, last + 1).find(item => item.transcript)?.transcript;
  if (transcript) html += '<details class="panel"><summary>Transcript</summary><p>' + esc(transcript) + '</p></details>';
  html += '<div class="part-actions listening-step-actions">' + (first > 0 ?
    '<button class="btn btn-ghost btn-sm" onclick="jumpTo(' + (first - 1) + ')">← ' + label + ' trước</button>' : '') +
    (last + 1 < total ? '<button class="btn btn-primary btn-sm" onclick="jumpTo(' + (last + 1) +
    ')">' + label + ' tiếp →</button>' : '<button class="btn btn-primary" onclick="confirmSubmit()">Xác nhận nộp bài</button>') + '</div>';
  work.innerHTML = html;
  if (changedSegment && matchMedia("(max-width: 640px)").matches) {
    view.querySelector(".listening-session").scrollIntoView({ block: "start", behavior: "instant" });
  }
}
