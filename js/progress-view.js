"use strict";

const progressNumber = new Intl.NumberFormat("vi-VN");
const progressKinds = { practice: "Luyện tập", exam: "Chế độ thi", mini: "Mini Test", full: "Thi thử", placement: "Test đầu vào" };

function progressAttempts() {
  if (!Array.isArray(state.attempts)) return [];
  return state.attempts.flatMap(attempt => {
    const total = Number(attempt?.total);
    const correct = Number(attempt?.correct);
    if (!Number.isInteger(total) || total <= 0 || !Number.isInteger(correct) || correct < 0 || correct > total) return [];
    return [{ total, correct, percent: Math.round(correct * 100 / total),
      kind: Object.hasOwn(progressKinds, attempt.kind) ? progressKinds[attempt.kind] : "Bài làm",
      date: typeof attempt.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(attempt.date) ? attempt.date : "" }];
  });
}

function progressDate(date, short = false) {
  const [year, month, day] = date.split("-");
  if (!day) return short ? "—" : "Không rõ ngày";
  return short ? day + "/" + month : day + "/" + month + "/" + year;
}

function viewProgressChart(attempts, limit) {
  if (!attempts.length) return '<div class="study-empty"><h3>Chưa có bài đã nộp</h3><p>Hoàn thành một bài luyện hoặc thi thử để xem tỉ lệ đúng.</p>' +
    '<a class="btn btn-primary btn-sm" href="#practice">Bắt đầu luyện tập →</a></div>';
  const recent = attempts.slice(0, limit).reverse();
  const detail = '<p class="progress-chart-detail" id="progressChartDetail" aria-live="polite">' + progressDetail(recent.at(-1)) + '</p>';
  const marks = recent.map((attempt, i) => {
    const rank = attempts.length - recent.length + i + 1;
    const description = 'Lần ' + rank + ', ' + progressDetail(attempt);
    return '<button type="button" class="progress-mark ' + (i === recent.length - 1 ? 'is-active' : '') + '"' +
      ' aria-label="' + description + '" aria-pressed="' + (i === recent.length - 1) + '"' +
      ' data-detail="' + description + '" onclick="selectProgressMark(this)">' +
      '<span class="progress-column" style="--value:' + attempt.percent + '%"><span class="progress-column-fill"></span>' +
      '<span class="progress-column-value">' + attempt.percent + '%</span></span>' +
      '<span class="progress-column-date">' + progressDate(attempt.date, true) + '</span></button>';
  }).join("");
  return '<div class="progress-chart-scroll"><div class="progress-chart" style="--marks:' + recent.length + '">' +
    '<div class="progress-axis" aria-hidden="true"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div>' +
    '<div class="progress-marks">' + marks + '</div></div></div>' + detail;
}

function progressDetail(attempt) {
  return progressDate(attempt.date) + ' · ' + attempt.kind + ' · ' +
    progressNumber.format(attempt.correct) + '/' + progressNumber.format(attempt.total) + ' câu đúng (' + attempt.percent + '%)';
}

function selectProgressMark(button) {
  const chart = button.closest(".progress-chart");
  for (const mark of chart.querySelectorAll(".progress-mark")) {
    mark.classList.toggle("is-active", mark === button);
    mark.setAttribute("aria-pressed", String(mark === button));
  }
  document.getElementById("progressChartDetail").textContent = button.dataset.detail;
}

function updateProgressChart(value) {
  const limit = [5, 10, 15].includes(Number(value)) ? Number(value) : 10;
  document.getElementById("progressChartContent").innerHTML = viewProgressChart(progressAttempts(), limit);
}

function viewProgressDashboard() {
  const attempts = progressAttempts();
  const total = attempts.reduce((sum, item) => sum + item.total, 0);
  const correct = attempts.reduce((sum, item) => sum + item.correct, 0);
  const accuracy = total ? Math.round(correct * 100 / total) : 0;
  const theory = SAMPLE_THEORY.filter(lesson => state.theoryDone?.[lesson.id]).length;
  const words = Object.values(state.vocabState || {}).filter(record => record && typeof record === "object").length;
  const cards = [
    ["rose", "✓", "Câu đã làm", progressNumber.format(Number(state.questionsDone) || 0)],
    ["indigo", "Aa", "Từ đã ôn", progressNumber.format(words)],
    ["amber", "↻", "Câu sai đang ôn", progressNumber.format(state.errors?.length || 0)],
    ["teal", "§", "Bài lý thuyết đã học", theory + "/" + SAMPLE_THEORY.length]
  ].map(([color, icon, label, value]) =>
    '<article class="study-card progress-metric tone-' + color + '"><span class="study-icon" aria-hidden="true">' + icon +
    '</span><p>' + label + '</p><strong>' + value + '</strong></article>').join("");

  const rows = attempts.slice(0, 5).map(attempt =>
    '<li><div><strong>' + attempt.kind + '</strong><span>' + progressDate(attempt.date) + '</span></div>' +
    '<span>' + progressNumber.format(attempt.correct) + '/' + progressNumber.format(attempt.total) + ' câu</span>' +
    '<b>' + attempt.percent + '%</b></li>').join("");

  return '<section class="study-screen progress-screen">' +
    '<header class="study-page-head"><h1>Thống kê tiến độ</h1><p>Xem kết quả luyện tập và theo dõi những gì bạn đã học.</p></header>' +
    '<div class="study-hero progress-hero"><div><span class="study-hero-label">Tiến độ học tập</span><h2>Mỗi bài, một bước tiến.</h2>' +
    '<p>' + (attempts.length ? progressNumber.format(attempts.length) + ' lượt luyện tập và thi thử đã ghi nhận.' : 'Kết quả sẽ hiện ở đây sau khi bạn nộp bài đầu tiên.') + '</p></div>' +
    '<div class="study-hero-tile"><strong>' + (attempts[0] ? attempts[0].percent + '%' : '—') + '</strong><span>Tỉ lệ đúng gần nhất</span></div></div>' +
    '<div class="progress-metrics">' + cards + '</div>' +
    '<div class="progress-insights"><section class="study-card progress-trend"><div class="study-section-head">' +
    '<div><h2>Tỉ lệ đúng qua các lần làm bài</h2><p>Mỗi cột là một lượt nộp bài.</p></div>' +
    (attempts.length ? '<label class="progress-filter">Hiển thị <select onchange="updateProgressChart(this.value)"><option value="5">5 lượt</option><option value="10" selected>10 lượt</option><option value="15">15 lượt</option></select></label>' : '') +
    '</div><div id="progressChartContent">' + viewProgressChart(attempts, 10) + '</div></section>' +
    '<section class="study-card progress-breakdown"><div class="study-section-head"><div><h2>Độ chính xác</h2><p>Tính theo tổng số câu trong lịch sử.</p></div></div>' +
    '<div class="progress-ring' + (total ? '' : ' is-empty') + '" style="--value:' + accuracy + '%"><div><strong>' +
    (total ? accuracy + '%' : '—') + '</strong><span>Tỉ lệ đúng</span></div></div>' +
    '<div class="progress-legend"><span><i></i>Đúng <b>' + progressNumber.format(correct) +
    '</b></span><span><i></i>Sai hoặc bỏ trống <b>' + progressNumber.format(total - correct) + '</b></span></div></section></div>' +
    '<section class="study-card progress-history"><div class="study-section-head"><div><h2>Bài làm gần đây</h2><p>Lịch sử luyện tập và thi thử trên trang học.</p></div>' +
    '<a class="study-link" href="#history" onclick="go(\'history\');return false">Lịch sử làm bài →</a></div>' +
    (rows ? '<ol>' + rows + '</ol>' : '<p class="study-history-empty">Chưa có bài làm để hiển thị.</p>') + '</section></section>';
}
