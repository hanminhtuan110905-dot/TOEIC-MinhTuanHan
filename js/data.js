// ============================================================
// data.js — Dữ liệu MẪU của TOEIC Mới
// ------------------------------------------------------------
// - Tất cả đều là dữ liệu mẫu, ghi rõ "Câu mẫu — chờ dữ liệu thật"
// - File nghe thật (mp3 Beginner → Intermediate) CHƯA có:
//   sau này bỏ mp3 vào assets/audio/ và sửa trường audio ở dưới.
// - Muốn thêm câu hỏi / từ mới: sửa file này, hoặc sửa
//   data/questions.json và data/vocab.json rồi copy vào đây.
//   (App chạy bằng double-click index.html nên dữ liệu được
//   nhúng sẵn ở đây, không dùng fetch — fetch hay lỗi khi mở file://)
// ============================================================

const SAMPLE_QUESTIONS = [
  // ---------- Part 1: Mô tả ảnh (mẫu: mô tả bằng chữ) ----------
  {
    id: 1, part: 1, difficulty: "Dễ", topic: "Mô tả ảnh",
    prompt: "[Ảnh mẫu] Một người đang làm việc tại bàn văn phòng, trước mặt có máy tính và tài liệu.",
    question: "Câu nào mô tả đúng nhất bức ảnh?",
    options: [
      "A. The man is working at a desk with a computer.",
      "B. The man is swimming in a pool.",
      "C. The woman is cooking in the kitchen.",
      "D. The children are playing outside."
    ],
    answer: 0,
    explanation: "Trong ảnh, người đàn ông đang làm việc ở bàn, có máy tính. 'at a desk' = ở bàn làm việc.",
    transcript: "The man is working at a desk with a computer."
  },
  {
    id: 2, part: 1, difficulty: "Dễ", topic: "Mô tả ảnh",
    prompt: "[Ảnh mẫu] Hai người đang bắt tay nhau trong văn phòng.",
    question: "Câu nào mô tả đúng nhất bức ảnh?",
    options: [
      "A. They are shaking hands in an office.",
      "B. They are running in a park.",
      "C. They are eating lunch together.",
      "D. They are watching a movie."
    ],
    answer: 0,
    explanation: "'Shake hands' = bắt tay. Đây là hành động chào hỏi / ký kết trong văn phòng.",
    transcript: "They are shaking hands in an office."
  },
  // ---------- Part 2: Hỏi — đáp ----------
  {
    id: 3, part: 2, difficulty: "Dễ", topic: "Hỏi - đáp",
    question: "When will the meeting start?",
    options: ["A. At 9 o'clock.", "B. In the meeting room.", "C. With Mr. Lee.", "D. Because it is important."],
    answer: 0,
    explanation: "Câu hỏi 'When' hỏi thời gian → đáp án phải là thời gian: At 9 o'clock.",
    transcript: "When will the meeting start? — At nine o'clock."
  },
  {
    id: 4, part: 2, difficulty: "Trung bình", topic: "Hỏi - đáp",
    question: "Would you like some coffee?",
    options: ["A. Yes, please.", "B. In the kitchen.", "C. Yesterday morning.", "D. Two cups."],
    answer: 0,
    explanation: "Câu mời 'Would you like...?' → trả lời Yes/No. 'Yes, please' là đáp án tự nhiên nhất.",
    transcript: "Would you like some coffee? — Yes, please."
  },
  // ---------- Part 3: Hội thoại ----------
  {
    id: 5, part: 3, difficulty: "Trung bình", topic: "Hội thoại",
    passage: "W: Hi, did you finish the report for the sales meeting?\nM: Almost. I need one more hour to check the numbers.\nW: Okay, please send it to me before 3 p.m.",
    question: "What does the man need to do?",
    options: ["A. Check the numbers.", "B. Cancel the meeting.", "C. Call a customer.", "D. Book a flight."],
    answer: 0,
    explanation: "Người đàn ông nói 'I need one more hour to check the numbers' → cần kiểm tra số liệu.",
    transcript: "Hi, did you finish the report for the sales meeting? Almost. I need one more hour to check the numbers. Okay, please send it to me before 3 p.m."
  },
  {
    id: 6, part: 3, difficulty: "Trung bình", topic: "Hội thoại",
    passage: "M: The printer on the second floor is not working.\nW: I will call the technician this afternoon.\nM: Thank you. We need it for tomorrow's presentation.",
    question: "What is the problem?",
    options: ["A. The printer is not working.", "B. The meeting is cancelled.", "C. The office is closed.", "D. The technician is busy."],
    answer: 0,
    explanation: "Câu đầu nói rõ vấn đề: máy in tầng 2 không hoạt động.",
    transcript: "The printer on the second floor is not working. I will call the technician this afternoon."
  },
  // ---------- Part 4: Bài nói ----------
  {
    id: 7, part: 4, difficulty: "Trung bình", topic: "Bài nói",
    passage: "Good morning, everyone. The train to the city center will leave from platform 2 in ten minutes. Please have your tickets ready.",
    question: "Where will the train leave from?",
    options: ["A. Platform 2.", "B. Platform 5.", "C. The ticket office.", "D. The bus station."],
    answer: 0,
    explanation: "Nghe từ khóa 'platform 2' trong bài thông báo.",
    transcript: "Good morning, everyone. The train to the city center will leave from platform 2 in ten minutes."
  },
  {
    id: 8, part: 4, difficulty: "Khó", topic: "Bài nói",
    passage: "Attention, shoppers. Our store will close at 9 p.m. today for a special sale event. All items on the second floor are 20 percent off.",
    question: "What is on sale?",
    options: ["A. Items on the second floor.", "B. Items at the entrance.", "C. Food and drinks.", "D. Tickets for the event."],
    answer: 0,
    explanation: "'All items on the second floor are 20 percent off' → đồ tầng 2 giảm giá.",
    transcript: "Attention, shoppers. Our store will close at 9 p.m. today for a special sale event."
  },
  // ---------- Part 5: Hoàn thành câu ----------
  {
    id: 9, part: 5, difficulty: "Dễ", topic: "Từ loại",
    question: "The new manager is very _______ and helpful.",
    options: ["A. friend", "B. friendly", "C. friendship", "D. friendliness"],
    answer: 1,
    explanation: "Sau 'very' + trước 'and helpful' (tính từ) cần tính từ: friendly.",
    transcript: ""
  },
  {
    id: 10, part: 5, difficulty: "Trung bình", topic: "Thì",
    question: "The company _______ a new office in Hanoi last year.",
    options: ["A. opens", "B. opened", "C. will open", "D. is opening"],
    answer: 1,
    explanation: "Có 'last year' → quá khứ đơn: opened.",
    transcript: ""
  },
  {
    id: 11, part: 5, difficulty: "Trung bình", topic: "Giới từ",
    question: "Please send the report _______ Friday.",
    options: ["A. in", "B. on", "C. by", "D. at"],
    answer: 2,
    explanation: "'By Friday' = trước thứ Sáu (hạn chót). 'On Friday' chỉ là vào thứ Sáu, không mang nghĩa hạn chót.",
    transcript: ""
  },
  {
    id: 12, part: 5, difficulty: "Khó", topic: "Bị động",
    question: "The package _______ yesterday morning.",
    options: ["A. delivered", "B. was delivered", "C. is delivering", "D. delivers"],
    answer: 1,
    explanation: "Gói hàng được giao → bị động quá khứ: was delivered.",
    transcript: ""
  },
  // ---------- Part 6: Điền đoạn văn ----------
  {
    id: 13, part: 6, difficulty: "Trung bình", topic: "Đoạn văn",
    passage: "Dear Mr. Tran,\nThank you for your application for the position of sales assistant. We were impressed by your experience. Please come for an interview _______ Monday at 10 a.m.",
    question: "Chọn từ đúng để điền vào chỗ trống:",
    options: ["A. in", "B. on", "C. at", "D. by"],
    answer: 1,
    explanation: "Trước ngày trong tuần (Monday) dùng 'on'.",
    transcript: ""
  },
  {
    id: 14, part: 6, difficulty: "Khó", topic: "Đoạn văn",
    passage: "Our new training program will help employees improve their skills. The first session will focus on communication. All staff members _______ attend the first session.",
    question: "Chọn từ đúng để điền vào chỗ trống:",
    options: ["A. must", "B. mustn't", "C. might not", "D. don't have to"],
    answer: 0,
    explanation: "Buổi đầu bắt buộc → 'must attend'.",
    transcript: ""
  },
  // ---------- Part 7: Đọc hiểu ----------
  {
    id: 15, part: 7, difficulty: "Trung bình", topic: "Đọc hiểu",
    passage: "NOTICE: The library will be closed on Sunday for maintenance. It will reopen on Monday at 8 a.m. We apologize for any inconvenience.",
    question: "When will the library reopen?",
    options: ["A. On Sunday.", "B. On Monday at 8 a.m.", "C. On Saturday.", "D. Next week."],
    answer: 1,
    explanation: "Thông báo ghi rõ: mở lại thứ Hai lúc 8 giờ sáng.",
    transcript: ""
  },
  {
    id: 16, part: 7, difficulty: "Khó", topic: "Đọc hiểu",
    passage: "To: All staff\nFrom: Human Resources\nSubject: New parking rules\nStarting next month, employees must park in the new parking area behind the building. The old parking area will be for visitors only.",
    question: "Who can use the old parking area?",
    options: ["A. Employees.", "B. Visitors only.", "C. Managers only.", "D. Customers and staff."],
    answer: 1,
    explanation: "'The old parking area will be for visitors only' → chỉ dành cho khách.",
    transcript: ""
  }
];

// ---------- Từ vựng mẫu (8 từ) ----------
const SAMPLE_VOCAB = [
  { id: 1, word: "deadline", type: "noun", phonetic: "/ˈdedlaɪn/", meaning: "hạn chót", example: "The deadline for the report is Friday.", synonyms: ["due date", "time limit"], topic: "Văn phòng" },
  { id: 2, word: "budget", type: "noun", phonetic: "/ˈbʌdʒɪt/", meaning: "ngân sách", example: "We need to plan the budget for next year.", synonyms: ["fund", "allowance"], topic: "Tài chính" },
  { id: 3, word: "meeting", type: "noun", phonetic: "/ˈmiːtɪŋ/", meaning: "cuộc họp", example: "The meeting starts at 9 o'clock.", synonyms: ["conference", "session"], topic: "Văn phòng" },
  { id: 4, word: "contract", type: "noun", phonetic: "/ˈkɒntrækt/", meaning: "hợp đồng", example: "Please sign the contract before Monday.", synonyms: ["agreement"], topic: "Hợp đồng" },
  { id: 5, word: "deliver", type: "verb", phonetic: "/dɪˈlɪvər/", meaning: "giao hàng / chuyển phát", example: "They will deliver the package tomorrow.", synonyms: ["send", "ship"], topic: "Văn phòng" },
  { id: 6, word: "schedule", type: "noun", phonetic: "/ˈskedʒuːl/", meaning: "lịch trình", example: "Check your schedule before booking a flight.", synonyms: ["timetable", "plan"], topic: "Du lịch" },
  { id: 7, word: "employee", type: "noun", phonetic: "/ɪmˈplɔɪiː/", meaning: "nhân viên", example: "Every employee must wear an ID card.", synonyms: ["worker", "staff"], topic: "Tuyển dụng" },
  { id: 8, word: "invoice", type: "noun", phonetic: "/ˈɪnvɔɪs/", meaning: "hóa đơn", example: "Please send the invoice by email.", synonyms: ["bill", "receipt"], topic: "Tài chính" }
];

// ---------- Lý thuyết: 21 bài (8 mục) ----------
// Mỗi bài: id, section (1-8), title, summary, content (ngắn gọn), tips
const SAMPLE_THEORY = [
  { id: 1, section: 1, title: "TOEIC là gì?", summary: "Giới thiệu kỳ thi, ai cần thi, dùng để làm gì.", content: "TOEIC là bài thi tiếng Anh giao tiếp quốc tế, dùng để đánh giá khả năng dùng tiếng Anh trong môi trường làm việc. Nhiều công ty và trường đại học dùng điểm TOEIC để tuyển dụng và xét tốt nghiệp.", tips: "Xác định mục tiêu điểm trước khi học, đừng học lan man." },
  { id: 2, section: 1, title: "Cấu trúc bài thi", summary: "Listening 100 câu / 45 phút, Reading 100 câu / 75 phút, tổng 200 câu / 120 phút.", content: "Listening: Part 1 (6 câu), Part 2 (25 câu), Part 3 (39 câu), Part 4 (30 câu). Reading: Part 5 (30 câu), Part 6 (16 câu), Part 7 (54 câu). Tổng điểm 10–990, mỗi kỹ năng 5–495.", tips: "Điểm quy đổi trong app chỉ là ước lượng tham khảo, không phải điểm chính thức." },
  { id: 3, section: 1, title: "Cách tính điểm và bảng đối chiếu", summary: "Điểm thô quy đổi ra thang 5–495 mỗi kỹ năng.", content: "Số câu đúng càng nhiều thì điểm càng cao, nhưng bảng quy đổi không tuyến tính. Mức 450: giao tiếp cơ bản. 650: làm việc được bằng tiếng Anh. 800+: thành thạo trong công việc.", tips: "Mục tiêu 450 thì tập trung Part 1, 2, 5 trước." },
  { id: 4, section: 2, title: "Part 1 — Mô tả ảnh", summary: "Nghe 1 câu mô tả ảnh, chọn đáp án đúng.", content: "Dạng bài: 6 câu, mỗi câu 4 lựa chọn. Cách làm: nhìn ảnh trước, đoán hành động / vị trí, nghe và loại đáp án sai. Bẫy: từ phát âm gần giống, đáp án có từ trong ảnh nhưng sai nghĩa.", tips: "Tập trung vào động từ chính trong câu nghe." },
  { id: 5, section: 2, title: "Part 2 — Hỏi đáp", summary: "Nghe 1 câu hỏi + 3 câu trả lời, chọn 1.", content: "Các dạng: câu hỏi Wh-, Yes/No, lựa chọn, đề nghị, câu gián tiếp. Cách làm: nghe từ hỏi đầu câu (When, Where, Who...), đừng đoán trước đáp án.", tips: "Đáp án 'I don't know' đôi khi cũng đúng." },
  { id: 6, section: 2, title: "Part 3 — Hội thoại", summary: "Nghe hội thoại ngắn, trả lời 3 câu hỏi.", content: "Đọc trước 3 câu hỏi và đáp án trước khi nghe. Nghe từ khóa: ai, ở đâu, làm gì, khi nào. Bẫy: đáp án chứa từ có trong đoạn nghe nhưng sai ngữ cảnh.", tips: "Đọc trước câu hỏi là chìa khóa của Part 3." },
  { id: 7, section: 2, title: "Part 4 — Bài nói ngắn", summary: "Nghe 1 bài nói, trả lời 3 câu hỏi.", content: "Dạng: thông báo, tin nhắn, hướng dẫn, quảng cáo. Đọc trước câu hỏi, nghe ý chính trước rồi mới nghe chi tiết.", tips: "Lỡ 1 câu thì bỏ qua ngay, đừng mất cả đoạn sau." },
  { id: 8, section: 2, title: "Part 5 — Hoàn thành câu", summary: "Chọn từ/cụm đúng điền vào câu.", content: "Chủ yếu kiểm tra từ loại, thì, giới từ, liên từ. Cách làm: đọc câu, xác định chỗ trống cần loại từ gì, loại 2 đáp án sai trước.", tips: "Làm Part 5 nhanh để dành thời gian cho Part 7." },
  { id: 9, section: 2, title: "Part 6 — Điền đoạn văn", summary: "Đọc đoạn văn, điền 4 chỗ trống mỗi đoạn.", content: "Có cả câu hỏi chọn câu chèn vào đoạn. Đọc cả đoạn trước, hiểu mạch ý rồi mới điền.", tips: "Câu chèn thêm thường nối ý với câu trước/sau nó." },
  { id: 10, section: 2, title: "Part 7 — Đọc hiểu", summary: "Đọc đoạn đơn, đôi, ba và trả lời câu hỏi.", content: "Dạng hỏi: tìm chi tiết, suy luận, từ đồng nghĩa trong ngữ cảnh, câu chèn thêm. Dùng skimming (đọc lướt) + scanning (tìm thông tin).", tips: "Đọc câu hỏi trước, rồi mới đọc đoạn để tìm đáp án." },
  { id: 11, section: 3, title: "Từ loại và vị trí", summary: "Danh từ, động từ, tính từ, trạng từ và hậu tố nhận biết.", content: "Danh từ thường kết thúc -tion, -ment, -ness. Tính từ: -ful, -ous, -ive. Trạng từ: -ly. Vị trí: tính từ đứng trước danh từ, trạng từ đứng sau động từ.", tips: "Nhớ hậu tố là làm được hơn nửa câu từ loại." },
  { id: 12, section: 3, title: "Thì và hòa hợp chủ vị", summary: "Các thì hay gặp và quy tắc chủ ngữ - động từ.", content: "Dấu hiệu thời gian: yesterday → quá khứ, tomorrow → tương lai, since/for → hiện tại hoàn thành. Chủ ngữ số ít → động từ thêm s/es.", tips: "Tìm dấu hiệu thời gian trong câu trước khi chọn thì." },
  { id: 13, section: 3, title: "Bị động, điều kiện, mệnh đề quan hệ", summary: "Công thức bị động, câu điều kiện loại 1-2, who/which/that.", content: "Bị động: be + V3. Điều kiện loại 1: If + hiện tại, will + V. Mệnh đề quan hệ: who (người), which (vật), that (cả hai).", tips: "Thấy 'by' + tác nhân thì nghĩ ngay tới bị động." },
  { id: 14, section: 3, title: "Giới từ, liên từ, so sánh", summary: "in/on/at, because/so, so sánh hơn/nhất.", content: "in + tháng/năm, on + ngày, at + giờ. Because = bởi vì, so = vì vậy. So sánh hơn: -er / more, so sánh nhất: the -est / the most.", tips: "Học giới từ theo cụm, đừng học lẻ từng từ." },
  { id: 15, section: 4, title: "Cách học từ vựng TOEIC", summary: "Học theo chủ đề và cụm từ, không học từ lẻ.", content: "Từ vựng TOEIC tập trung vào công sở: hợp đồng, tuyển dụng, tài chính, du lịch, văn phòng. Học theo collocation (cụm từ đi cùng nhau) sẽ nhớ lâu hơn học từ lẻ.", tips: "Mỗi từ học kèm 1 câu ví dụ thật." },
  { id: 16, section: 4, title: "Họ từ và từ dễ nhầm", summary: "Tiền tố, hậu tố, họ từ và cặp từ dễ nhầm.", content: "Một gốc từ có thể sinh ra danh từ, động từ, tính từ, trạng từ. Ví dụ: success (n), succeed (v), successful (adj), successfully (adv).", tips: "Gặp từ mới thì tra luôn họ từ của nó." },
  { id: 17, section: 5, title: "Kỹ năng Listening", summary: "Đọc trước câu hỏi, nghe từ khóa, tránh mất cả đoạn.", content: "Đọc trước câu hỏi và đáp án trước khi audio chạy. Nghe từ khóa, đừng cố nghe từng từ. Chú ý nối âm, nuốt âm và các giọng Mỹ, Anh, Úc, Canada.", tips: "Lỡ 1 câu thì bỏ ngay, tập trung câu tiếp theo." },
  { id: 18, section: 6, title: "Kỹ năng Reading", summary: "Skimming, scanning và quản lý thời gian Part 7.", content: "Skimming: đọc lướt lấy ý chính. Scanning: tìm nhanh thông tin cụ thể. Part 7 nên làm đoạn đơn trước, đoạn đôi/ba sau. Dành khoảng 50 phút cho Part 7.", tips: "Đừng đọc từng chữ, hãy đọc theo cụm ý." },
  { id: 19, section: 7, title: "Chiến lược theo mục tiêu điểm", summary: "450 tập trung gì, 800+ khác gì.", content: "Mục tiêu 450: chắc Part 1, 2, 5 và từ vựng cơ bản. Mục tiêu 650: thêm Part 3, 4, 6. Mục tiêu 800+: phải chắc Part 7 và các câu khó Part 5, 6.", tips: "Học theo điểm yếu của mình, không học dàn đều." },
  { id: 20, section: 7, title: "Tâm lý phòng thi", summary: "Chuẩn bị trước ngày thi, giữ bình tĩnh trong phòng thi.", content: "Ngủ đủ trước ngày thi, mang đủ giấy tờ, đến sớm. Trong phòng thi: hết giờ 1 câu thì bỏ, không hoảng. Đoán khi không biết cũng tốt hơn bỏ trống.", tips: "Tô bừa thông minh: loại được 1 đáp án sai thì xác suất đúng đã tăng lên." },
  { id: 21, section: 8, title: "Tài liệu tham khảo", summary: "Sách và nguồn học nên dùng, bảng tóm tắt.", content: "Dùng chính bộ câu hỏi và bài nghe trong app này để luyện. Khi có file nghe thật Beginner → Intermediate, thay vào thư mục assets/audio/ theo hướng dẫn trong README.md.", tips: "In bảng công thức ngữ pháp ra giấy, dán chỗ học." }
];

// Tên 8 mục lý thuyết
const THEORY_SECTIONS = [
  { id: 1, title: "Tổng quan kỳ thi TOEIC" },
  { id: 2, title: "Lý thuyết theo từng Part" },
  { id: 3, title: "Ngữ pháp" },
  { id: 4, title: "Từ vựng" },
  { id: 5, title: "Kỹ năng Listening" },
  { id: 6, title: "Kỹ năng Reading" },
  { id: 7, title: "Chiến lược và tâm lý thi" },
  { id: 8, title: "Tài liệu tham khảo" }
];

// Chủ đề từ vựng
const VOCAB_TOPICS = ["Văn phòng", "Hợp đồng", "Tuyển dụng", "Tài chính", "Du lịch"];
