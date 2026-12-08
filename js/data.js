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
  {
    "id": 1,
    "section": 1,
    "part": null,
    "title": "TOEIC là gì?",
    "summary": "Hiểu bài thi để chọn bài luyện đúng mục tiêu.",
    "content": "TOEIC L&R đo gì?\nPhần Nghe và Đọc kiểm tra khả năng hiểu tiếng Anh trong tình huống quen thuộc như cuộc họp, thông báo, lịch hẹn và email. Bài này không kiểm tra trực tiếp khả năng nói hoặc viết; hai kỹ năng đó có bài đánh giá riêng.\n\nBắt đầu từ đâu?\nLàm một lượt chẩn đoán có đủ Nghe và Đọc. Ghi lỗi theo nguyên nhân: chưa nhận ra âm, thiếu từ, đọc nhầm yêu cầu hay quản lý thời gian chưa tốt. Chọn một lỗi để xử lý trong buổi kế tiếp.",
    "blocks": [
      {
        "title": "TOEIC L&R đo gì?",
        "text": "Phần Nghe và Đọc kiểm tra khả năng hiểu tiếng Anh trong tình huống quen thuộc như cuộc họp, thông báo, lịch hẹn và email. Bài này không kiểm tra trực tiếp khả năng nói hoặc viết; hai kỹ năng đó có bài đánh giá riêng."
      },
      {
        "title": "Bắt đầu từ đâu?",
        "text": "Làm một lượt chẩn đoán có đủ Nghe và Đọc. Ghi lỗi theo nguyên nhân: chưa nhận ra âm, thiếu từ, đọc nhầm yêu cầu hay quản lý thời gian chưa tốt. Chọn một lỗi để xử lý trong buổi kế tiếp."
      }
    ],
    "examples": [
      {
        "en": "Please confirm your appointment by Friday.",
        "vi": "Vui lòng xác nhận lịch hẹn trước hoặc vào thứ Sáu."
      }
    ],
    "tips": "Chọn mục tiêu theo yêu cầu thực tế của trường hoặc công việc, không chỉ vì một mốc điểm phổ biến.",
    "checks": [
      {
        "prompt": "Kỹ năng nào không được chấm trực tiếp trong TOEIC Listening & Reading?",
        "options": [
          "Nghe thông báo",
          "Đọc email",
          "Viết email",
          "Đọc lịch trình"
        ],
        "answer": 2,
        "explanation": "L&R đánh giá nghe và đọc; tự viết email là kỹ năng viết."
      }
    ]
  },
  {
    "id": 2,
    "section": 1,
    "part": null,
    "title": "Cấu trúc bài thi",
    "summary": "Nắm trình tự, số câu và thời lượng để luyện đúng kiểu đề.",
    "content": "Listening: Part 1–4\n100 câu, khoảng 45 phút. Part 1 có 6 câu ảnh, Part 2 có 25 câu hỏi đáp, Part 3 có 39 câu hội thoại, Part 4 có 30 câu bài nói. Part 3–4 có ba câu cho mỗi đoạn.\n\nReading: Part 5–7\n100 câu, 75 phút. Part 5 có 30 câu hoàn thành câu; Part 6 có 16 câu hoàn thành đoạn; Part 7 có 54 câu đọc hiểu. Khi luyện thi thử, dùng chung 75 phút cho cả ba Part.\n\nNhận biết đề cũ\nMột số bộ Economy dùng cách chia Listening khác. Có thể dùng luyện kỹ năng nhưng không lấy số câu từng Part trong đề cũ làm chuẩn cho đề hiện hành.",
    "blocks": [
      {
        "title": "Listening: Part 1–4",
        "text": "100 câu, khoảng 45 phút. Part 1 có 6 câu ảnh, Part 2 có 25 câu hỏi đáp, Part 3 có 39 câu hội thoại, Part 4 có 30 câu bài nói. Part 3–4 có ba câu cho mỗi đoạn."
      },
      {
        "title": "Reading: Part 5–7",
        "text": "100 câu, 75 phút. Part 5 có 30 câu hoàn thành câu; Part 6 có 16 câu hoàn thành đoạn; Part 7 có 54 câu đọc hiểu. Khi luyện thi thử, dùng chung 75 phút cho cả ba Part."
      },
      {
        "title": "Nhận biết đề cũ",
        "text": "Một số bộ Economy dùng cách chia Listening khác. Có thể dùng luyện kỹ năng nhưng không lấy số câu từng Part trong đề cũ làm chuẩn cho đề hiện hành."
      }
    ],
    "examples": [
      {
        "en": "Questions 32–34 refer to the following conversation.",
        "vi": "Câu 32–34 nói về đoạn hội thoại sau."
      }
    ],
    "tips": "So sánh kết quả giữa những đề cùng định dạng và điều kiện làm bài.",
    "checks": [
      {
        "prompt": "Phần nào có 16 câu, chủ yếu hoàn thành các đoạn văn?",
        "options": [
          "Part 4",
          "Part 5",
          "Part 6",
          "Part 7"
        ],
        "answer": 2,
        "explanation": "Part 6 có 16 câu; Part 5 điền câu riêng lẻ, Part 7 đọc hiểu."
      }
    ]
  },
  {
    "id": 3,
    "section": 1,
    "part": null,
    "title": "Cách đọc điểm TOEIC",
    "summary": "Phân biệt số câu đúng trên web với điểm TOEIC được báo cáo.",
    "content": "Hai con số khác nhau\nSố đúng là điểm thô. Bài thi chính thức quy đổi riêng từng phần sang thang 5–495, rồi cộng thành tổng 10–990. Không dùng một bảng quy đổi cố định để khẳng định điểm chính thức từ mọi bộ đề luyện.\n\nĐọc kết quả luyện tập\nXem riêng số đúng Listening và Reading, rồi xem Part nào kéo kết quả xuống. So sánh ít nhất vài lượt cùng điều kiện và xem lỗi lặp lại. Nếu web hiện điểm quy đổi, coi đó là ước tính.",
    "blocks": [
      {
        "title": "Hai con số khác nhau",
        "text": "Số đúng là điểm thô. Bài thi chính thức quy đổi riêng từng phần sang thang 5–495, rồi cộng thành tổng 10–990. Không dùng một bảng quy đổi cố định để khẳng định điểm chính thức từ mọi bộ đề luyện."
      },
      {
        "title": "Đọc kết quả luyện tập",
        "text": "Xem riêng số đúng Listening và Reading, rồi xem Part nào kéo kết quả xuống. So sánh ít nhất vài lượt cùng điều kiện và xem lỗi lặp lại. Nếu web hiện điểm quy đổi, coi đó là ước tính."
      }
    ],
    "examples": [
      {
        "en": "Listening: 67/100; Reading: 54/100.",
        "vi": "Nghe đúng 67 câu; đọc đúng 54 câu. Đây chưa phải điểm TOEIC."
      }
    ],
    "tips": "Không suy ra trình độ nói/viết từ tổng điểm L&R.",
    "checks": [
      {
        "prompt": "Làm đúng 70 câu Listening trên web cho biết chắc chắn điều gì?",
        "options": [
          "Điểm TOEIC chính thức là 350",
          "Điểm TOEIC chính thức là 400",
          "Đúng 70 câu ở bài vừa làm",
          "Đọc tốt hơn nghe"
        ],
        "answer": 2,
        "explanation": "Đây là số đúng của một bài luyện. Không đủ dữ kiện để khẳng định điểm quy đổi chính thức."
      }
    ]
  },
  {
    "id": 4,
    "section": 2,
    "part": 1,
    "title": "Part 1 — Mô tả ảnh",
    "summary": "Chọn câu mô tả đúng toàn bộ cảnh, không chỉ có từ xuất hiện trong ảnh.",
    "content": "Nhìn trước khi nghe\nXác định ảnh có người hay không. Nếu có người, nhìn bàn tay, hướng nhìn, tư thế và vật đang thao tác. Nếu chủ yếu có vật, để ý vị trí, số lượng và cách sắp xếp.\n\nSo hành động với trạng thái\nIs being moved diễn tả đang được di chuyển; is next to diễn tả vị trí. Đừng suy ra hành động không nhìn thấy, như đang đặt ghế, chỉ vì ảnh có ghế.\n\nẢnh một người và ảnh nhiều người\nVới một người, xác định họ làm gì, với vật gì, ở đâu. Với nhiều người, đừng biến hành động của một người thành hành động của cả nhóm. Ví dụ, nếu chỉ một người cầm tài liệu, không suy ra everyone is holding a document.",
    "blocks": [
      {
        "title": "Nhìn trước khi nghe",
        "text": "Xác định ảnh có người hay không. Nếu có người, nhìn bàn tay, hướng nhìn, tư thế và vật đang thao tác. Nếu chủ yếu có vật, để ý vị trí, số lượng và cách sắp xếp."
      },
      {
        "title": "So hành động với trạng thái",
        "text": "Is being moved diễn tả đang được di chuyển; is next to diễn tả vị trí. Đừng suy ra hành động không nhìn thấy, như đang đặt ghế, chỉ vì ảnh có ghế."
      },
      {
        "title": "Ảnh một người và ảnh nhiều người",
        "text": "Với một người, xác định họ làm gì, với vật gì, ở đâu. Với nhiều người, đừng biến hành động của một người thành hành động của cả nhóm. Ví dụ, nếu chỉ một người cầm tài liệu, không suy ra everyone is holding a document."
      }
    ],
    "examples": [
      {
        "en": "A cart is parked beside the door.",
        "vi": "Một chiếc xe đẩy đang đỗ cạnh cửa."
      },
      {
        "en": "A box is being loaded onto the cart.",
        "vi": "Một chiếc hộp đang được chất lên xe đẩy."
      }
    ],
    "tips": "Khi lựa chọn có từ giống trong ảnh, vẫn kiểm tra chủ thể, hành động và vị trí.",
    "checks": [
      {
        "prompt": "Ảnh cho thấy xe đẩy đứng cạnh cửa; không có người. Câu nào mô tả được cảnh?",
        "options": [
          "A worker is pushing a cart.",
          "A cart is beside the door.",
          "The door is being painted.",
          "Boxes are being loaded onto a cart."
        ],
        "answer": 1,
        "explanation": "Chỉ B nói đúng vị trí đã quan sát, không thêm người hoặc hành động."
      }
    ]
  },
  {
    "id": 5,
    "section": 2,
    "part": 2,
    "title": "Part 2 — Hỏi đáp",
    "summary": "Nghe mục đích câu nói và chọn phản hồi tự nhiên, kể cả phản hồi gián tiếp.",
    "content": "Nhận diện loại câu\nWh- thường hỏi người, nơi, thời điểm, lý do, cách thức hoặc số lượng. Câu lựa chọn hỏi chọn phương án; lời đề nghị hoặc câu trần thuật có thể cần nhận lời, từ chối hoặc phản hồi thích hợp.\n\nPhản hồi không nhất thiết nói Yes/No\nMột câu hỏi Có/Không có thể được trả lời bằng lý do hay thông tin thay thế. Câu hỏi phủ định hoặc đuôi hỏi cũng cần nghe ý chính, không chọn chỉ vì đáp án có từ giống câu hỏi.\n\nCác tín hiệu dễ nghe nhầm\nPhân biệt how long (bao lâu), how often (bao thường xuyên) và how soon (còn bao lâu nữa). Với câu hỏi đuôi như The room is booked, isn’t it?, phần trước dấu phẩy nêu điều người nói muốn xác nhận. Trả lời thông tin đó, không chỉ đoán theo isn’t it.",
    "blocks": [
      {
        "title": "Nhận diện loại câu",
        "text": "Wh- thường hỏi người, nơi, thời điểm, lý do, cách thức hoặc số lượng. Câu lựa chọn hỏi chọn phương án; lời đề nghị hoặc câu trần thuật có thể cần nhận lời, từ chối hoặc phản hồi thích hợp."
      },
      {
        "title": "Phản hồi không nhất thiết nói Yes/No",
        "text": "Một câu hỏi Có/Không có thể được trả lời bằng lý do hay thông tin thay thế. Câu hỏi phủ định hoặc đuôi hỏi cũng cần nghe ý chính, không chọn chỉ vì đáp án có từ giống câu hỏi."
      },
      {
        "title": "Các tín hiệu dễ nghe nhầm",
        "text": "Phân biệt how long (bao lâu), how often (bao thường xuyên) và how soon (còn bao lâu nữa). Với câu hỏi đuôi như The room is booked, isn’t it?, phần trước dấu phẩy nêu điều người nói muốn xác nhận. Trả lời thông tin đó, không chỉ đoán theo isn’t it."
      }
    ],
    "examples": [
      {
        "en": "Could you cover the front desk this afternoon? — I have a client meeting at two.",
        "vi": "Bạn trực quầy lễ tân chiều nay được không? — Hai giờ tôi có cuộc họp với khách."
      },
      {
        "en": "Which room should we reserve? — The smaller one will do.",
        "vi": "Mình nên đặt phòng nào? — Phòng nhỏ hơn là đủ."
      }
    ],
    "tips": "Nếu nghe được từ hỏi, dự đoán loại thông tin cần trả lời, đừng cố dịch từng chữ.",
    "checks": [
      {
        "prompt": "Where can I pick up my visitor badge?",
        "options": [
          "At the reception desk.",
          "For two hours.",
          "I visited last week."
        ],
        "answer": 0,
        "explanation": "Where hỏi nơi chốn. At the reception desk nêu đúng nơi lấy thẻ."
      }
    ]
  },
  {
    "id": 6,
    "section": 2,
    "part": 3,
    "title": "Part 3 — Hội thoại",
    "summary": "Đọc ba câu như một nhóm, theo dõi ai nói gì và kế hoạch thay đổi ra sao.",
    "content": "Trước khi nghe\nĐọc nhanh ba câu hỏi nếu có thời gian: câu nào hỏi bối cảnh, câu nào hỏi vấn đề, câu nào hỏi hành động tiếp theo. Nếu có biểu đồ, xem tiêu đề và tên cột.\n\nKhi nghe\nTheo dõi người nói và các dấu hiệu đổi hướng như actually, instead, but. Đối chiếu thông tin được nói với đúng dòng trên biểu đồ nếu câu hỏi yêu cầu. Không giữ một đáp án chỉ vì nó nhắc lại từ trong audio.\n\nGhép câu hỏi với loại bằng chứng\nWhere cần dấu hiệu nơi chốn, không nhất thiết tên địa điểm; một cuộc trao đổi về việc đổi vé có thể gợi ý quầy dịch vụ. Who có thể hỏi nghề nghiệp; dùng nhắc đến công việc để suy ra thay vì mặc định tìm tên riêng.",
    "blocks": [
      {
        "title": "Trước khi nghe",
        "text": "Đọc nhanh ba câu hỏi nếu có thời gian: câu nào hỏi bối cảnh, câu nào hỏi vấn đề, câu nào hỏi hành động tiếp theo. Nếu có biểu đồ, xem tiêu đề và tên cột."
      },
      {
        "title": "Khi nghe",
        "text": "Theo dõi người nói và các dấu hiệu đổi hướng như actually, instead, but. Đối chiếu thông tin được nói với đúng dòng trên biểu đồ nếu câu hỏi yêu cầu. Không giữ một đáp án chỉ vì nó nhắc lại từ trong audio."
      },
      {
        "title": "Ghép câu hỏi với loại bằng chứng",
        "text": "Where cần dấu hiệu nơi chốn, không nhất thiết tên địa điểm; một cuộc trao đổi về việc đổi vé có thể gợi ý quầy dịch vụ. Who có thể hỏi nghề nghiệp; dùng nhắc đến công việc để suy ra thay vì mặc định tìm tên riêng."
      }
    ],
    "examples": [
      {
        "en": "We were going to meet at ten, but let's move it to eleven.",
        "vi": "Ban đầu ta định họp lúc 10 giờ, nhưng hãy dời sang 11 giờ."
      }
    ],
    "tips": "Phân biệt kế hoạch ban đầu với quyết định cuối cùng; cả hai đều có thể xuất hiện trong đáp án.",
    "checks": [
      {
        "prompt": "Hai người ban đầu định họp ở Room A. Sau khi biết phòng đang sửa, họ đồng ý họp ở Room B. Họ chốt phòng nào?",
        "options": [
          "Room A",
          "Room B",
          "Cả hai phòng",
          "Không chốt phòng"
        ],
        "answer": 1,
        "explanation": "Room A chỉ là dự kiến ban đầu; hai người chốt Room B sau khi biết phòng A đang sửa."
      }
    ]
  },
  {
    "id": 7,
    "section": 2,
    "part": 4,
    "title": "Part 4 — Bài nói ngắn",
    "summary": "Nắm mục đích của một người nói và phân biệt thông tin nền với việc người nghe phải làm.",
    "content": "Nghe phần mở đầu\nNhận ra ngữ cảnh: lời nhắn, thông báo, quảng cáo hay hướng dẫn. Phần mở đầu thường cho biết người nói là ai hoặc vì sao họ đang nói.\n\nTheo dõi chỉ dẫn và thay đổi\nGhi nhanh giờ, nơi, hành động. Dấu hiệu như please, be sure to, no longer hoặc has been moved có thể báo yêu cầu hoặc thay đổi. Nếu có hình, dùng lời nói để chọn đúng dòng hay mục.\n\nSố lượng, thời lượng và tần suất\nTách how many khỏi how long và how often. Trong câu The shuttle leaves every 20 minutes and takes 35 minutes, 20 phút là tần suất, 35 phút là thời gian di chuyển. Khoanh loại thông tin cần trước khi nghe con số.",
    "blocks": [
      {
        "title": "Nghe phần mở đầu",
        "text": "Nhận ra ngữ cảnh: lời nhắn, thông báo, quảng cáo hay hướng dẫn. Phần mở đầu thường cho biết người nói là ai hoặc vì sao họ đang nói."
      },
      {
        "title": "Theo dõi chỉ dẫn và thay đổi",
        "text": "Ghi nhanh giờ, nơi, hành động. Dấu hiệu như please, be sure to, no longer hoặc has been moved có thể báo yêu cầu hoặc thay đổi. Nếu có hình, dùng lời nói để chọn đúng dòng hay mục."
      },
      {
        "title": "Số lượng, thời lượng và tần suất",
        "text": "Tách how many khỏi how long và how often. Trong câu The shuttle leaves every 20 minutes and takes 35 minutes, 20 phút là tần suất, 35 phút là thời gian di chuyển. Khoanh loại thông tin cần trước khi nghe con số."
      }
    ],
    "examples": [
      {
        "en": "The session has moved to Room 208. Please bring your ID.",
        "vi": "Buổi hướng dẫn chuyển sang phòng 208. Vui lòng mang giấy tờ tùy thân."
      }
    ],
    "tips": "Đừng bám vào nơi hoặc giờ cũ nếu sau đó có thông báo thay đổi.",
    "checks": [
      {
        "prompt": "Nghe câu mẫu về buổi hướng dẫn rồi kiểm tra: người nghe được yêu cầu mang gì?",
        "options": [
          "Vé xe",
          "Giấy tờ tùy thân",
          "Máy tính",
          "Đơn đăng ký"
        ],
        "answer": 1,
        "explanation": "Please bring your ID là chỉ dẫn trực tiếp."
      }
    ]
  },
  {
    "id": 8,
    "section": 2,
    "part": 5,
    "title": "Part 5 — Hoàn thành câu",
    "summary": "Giải chỗ trống bằng cấu trúc, rồi kiểm tra nghĩa.",
    "content": "Bước 1: Xác định loại câu hỏi\nNếu các phương án là nhiều dạng của một gốc từ, kiểm vị trí và vai trò trong cụm. Nếu các phương án cùng từ loại nhưng khác nghĩa, xét ngữ cảnh và cụm từ. Nếu đều là dạng động từ, tìm chủ ngữ và quan hệ thời gian.\n\nBước 2: Kiểm tra lại toàn câu\nSau khi điền, đọc lại từ trước và sau chỗ trống. Tự giải thích vì sao phương án gần nhất còn lại không phù hợp, chẳng hạn sai số, sai quan hệ nguyên nhân hoặc không đi với danh từ đó.",
    "blocks": [
      {
        "title": "Bước 1: Xác định loại câu hỏi",
        "text": "Nếu các phương án là nhiều dạng của một gốc từ, kiểm vị trí và vai trò trong cụm. Nếu các phương án cùng từ loại nhưng khác nghĩa, xét ngữ cảnh và cụm từ. Nếu đều là dạng động từ, tìm chủ ngữ và quan hệ thời gian."
      },
      {
        "title": "Bước 2: Kiểm tra lại toàn câu",
        "text": "Sau khi điền, đọc lại từ trước và sau chỗ trống. Tự giải thích vì sao phương án gần nhất còn lại không phù hợp, chẳng hạn sai số, sai quan hệ nguyên nhân hoặc không đi với danh từ đó."
      }
    ],
    "examples": [
      {
        "en": "The technician completed the inspection quickly.",
        "vi": "Kỹ thuật viên hoàn thành việc kiểm tra nhanh chóng."
      },
      {
        "en": "The team made a decision after the inspection.",
        "vi": "Nhóm đưa ra quyết định sau khi kiểm tra."
      }
    ],
    "tips": "Nếu bí câu từ vựng sau khi cân nhắc ngắn, đánh dấu để quay lại.",
    "checks": [
      {
        "prompt": "The manager will ___ the final schedule this afternoon.",
        "options": [
          "approval",
          "approved",
          "approve",
          "approving"
        ],
        "answer": 2,
        "explanation": "Sau will dùng động từ nguyên mẫu không to; approve phù hợp cả cấu trúc lẫn nghĩa."
      }
    ]
  },
  {
    "id": 9,
    "section": 2,
    "part": 6,
    "title": "Part 6 — Điền đoạn văn",
    "summary": "Điền ngữ pháp, từ vựng và câu chèn theo mạch của cùng một đoạn.",
    "content": "ngữ pháp, mạch ý và câu chèn\nĐọc tiêu đề hoặc câu mở đầu để biết đây là thông báo, email hay quảng cáo và người viết muốn gì.\n\nGiải câu ngữ pháp tại chỗ trước nếu đủ dữ kiện. Với từ vựng và câu chèn, đọc cả câu trước lẫn câu sau.\n\nKiểm tra từ nối, đại từ chỉ sự vật và mốc thời gian. 8–10 phút là mục tiêu luyện có thể điều chỉnh, không phải giới hạn bắt buộc.",
    "blocks": [
      {
        "title": "ngữ pháp, mạch ý và câu chèn",
        "text": "Đọc tiêu đề hoặc câu mở đầu để biết đây là thông báo, email hay quảng cáo và người viết muốn gì.\n\nGiải câu ngữ pháp tại chỗ trước nếu đủ dữ kiện. Với từ vựng và câu chèn, đọc cả câu trước lẫn câu sau.\n\nKiểm tra từ nối, đại từ chỉ sự vật và mốc thời gian. 8–10 phút là mục tiêu luyện có thể điều chỉnh, không phải giới hạn bắt buộc."
      }
    ],
    "examples": [
      {
        "en": "The north entrance is closed for repairs. Please use the east entrance instead.",
        "vi": "Cửa phía bắc đóng để sửa chữa. Vui lòng dùng cửa phía đông thay thế."
      },
      {
        "en": "Registration closes on Friday. After that date, requests will go on a waiting list.",
        "vi": "Hạn đăng ký là thứ Sáu. Sau ngày đó, yêu cầu sẽ vào danh sách chờ."
      }
    ],
    "tips": "Khi phân vân câu chèn, chỉ rõ nó nối với ý nào trước và sau. Nếu không chỉ được, đọc lại thay vì chọn vì câu nghe tự nhiên.",
    "checks": [
      {
        "prompt": "The elevator will be out of service on Tuesday. [___] Staff who need step-free access should contact reception in advance.",
        "options": [
          "Please use the stairs to reach the upper floors.",
          "The elevator was installed five years ago.",
          "The receptionist starts work at nine.",
          "Our cafeteria offers a lunch discount."
        ],
        "answer": 0,
        "explanation": "Câu nói về cầu thang nối trực tiếp việc thang máy ngừng hoạt động với chỉ dẫn dành cho người cần lối đi không bậc."
      }
    ]
  },
  {
    "id": 10,
    "section": 2,
    "part": 7,
    "title": "Part 7 — Đọc hiểu",
    "summary": "Luyện đọc ba dạng văn bản thường gặp: tin tuyển dụng, chuỗi tin nhắn và email.",
    "content": "quảng cáo tuyển dụng\nĐọc tên vị trí và phần giới thiệu để xác định công việc, ngành và nơi làm việc.\n\nMust/required/at least nêu yêu cầu nếu có; preferred/an advantage nêu điểm cộng, không nhất thiết bắt buộc.\n\nScan theo từng nhóm: trách nhiệm, kinh nghiệm, giấy tờ, kênh gửi hồ sơ và hạn cuối.\n\nchuỗi tin nhắn và câu hỏi ngụ ý\nXem tin nhắn ngay trước và ngay sau câu được trích. Đừng dịch riêng No problem hoặc I can do that rồi đoán.\n\nTheo dõi ai yêu cầu, ai nhận việc và việc có hoàn thành hay chỉ được hứa làm.\n\nNếu hai tin có lịch khác nhau, tìm lời xác nhận mới nhất thay vì chọn mốc xuất hiện đầu.\n\nemail, mục đích và hành động cần làm\nDùng To/From/Subject để phân vai và đoán bối cảnh, nhưng kiểm tra mục đích trong nội dung thật.\n\nTìm động từ yêu cầu như confirm, submit, review hoặc bring. Ghi ai làm gì, cho ai, trước khi nào.\n\nVới email nối tiếp, kiểm tra thông tin đã đổi ở thư sau: lịch mới, địa điểm mới hoặc tài liệu mới.\n\nGhép thông tin giữa hai văn bản\nVí dụ tự soạn: lịch ghi Workshop Design diễn ra ở phòng 204; email sau đó báo Workshop Design chuyển sang phòng 310. Dùng tên workshop để nối hai văn bản và dùng email mới nhất để xác định địa điểm.",
    "blocks": [
      {
        "title": "quảng cáo tuyển dụng",
        "text": "Đọc tên vị trí và phần giới thiệu để xác định công việc, ngành và nơi làm việc.\n\nMust/required/at least nêu yêu cầu nếu có; preferred/an advantage nêu điểm cộng, không nhất thiết bắt buộc.\n\nScan theo từng nhóm: trách nhiệm, kinh nghiệm, giấy tờ, kênh gửi hồ sơ và hạn cuối."
      },
      {
        "title": "chuỗi tin nhắn và câu hỏi ngụ ý",
        "text": "Xem tin nhắn ngay trước và ngay sau câu được trích. Đừng dịch riêng No problem hoặc I can do that rồi đoán.\n\nTheo dõi ai yêu cầu, ai nhận việc và việc có hoàn thành hay chỉ được hứa làm.\n\nNếu hai tin có lịch khác nhau, tìm lời xác nhận mới nhất thay vì chọn mốc xuất hiện đầu."
      },
      {
        "title": "email, mục đích và hành động cần làm",
        "text": "Dùng To/From/Subject để phân vai và đoán bối cảnh, nhưng kiểm tra mục đích trong nội dung thật.\n\nTìm động từ yêu cầu như confirm, submit, review hoặc bring. Ghi ai làm gì, cho ai, trước khi nào.\n\nVới email nối tiếp, kiểm tra thông tin đã đổi ở thư sau: lịch mới, địa điểm mới hoặc tài liệu mới."
      },
      {
        "title": "Ghép thông tin giữa hai văn bản",
        "text": "Ví dụ tự soạn: lịch ghi Workshop Design diễn ra ở phòng 204; email sau đó báo Workshop Design chuyển sang phòng 310. Dùng tên workshop để nối hai văn bản và dùng email mới nhất để xác định địa điểm."
      }
    ],
    "examples": [
      {
        "en": "A forklift certificate is required; warehouse experience is preferred.",
        "vi": "Chứng chỉ lái xe nâng là bắt buộc; kinh nghiệm kho là lợi thế."
      },
      {
        "en": "Submit a résumé through our careers portal by May 14.",
        "vi": "Nộp CV qua cổng tuyển dụng trước hoặc vào ngày 14 tháng 5."
      },
      {
        "en": "A: Can you cover the front desk at noon? B: I can do that.",
        "vi": "A: Bạn trực quầy lễ tân lúc 12 giờ được không? B: Tôi làm được."
      },
      {
        "en": "A: The courier will be late. B: Then I'll let the client know.",
        "vi": "A: Đơn vị giao hàng sẽ đến muộn. B: Vậy tôi sẽ báo cho khách."
      }
    ],
    "tips": "Với nhiều văn bản, đánh dấu dữ kiện ở từng văn bản. Chỉ giải xong khi tìm được điểm nối, chẳng hạn cùng tên khách hàng hoặc cùng mã đặt chỗ.",
    "checks": [
      {
        "prompt": "Applicants must hold a driver's license. Weekend availability is preferred. What is required?",
        "options": [
          "Weekend availability",
          "A driver's license",
          "A reference letter",
          "Supervisory experience"
        ],
        "answer": 1,
        "explanation": "Must hold chỉ điều bắt buộc. Preferred chỉ điều được ưu tiên."
      },
      {
        "prompt": "9:10 Mia: Can you print the revised agenda before the meeting? 9:12 Lee: Sure, I'll take care of it. What does Lee mean?",
        "options": [
          "He will print the revised agenda.",
          "He already attended the meeting.",
          "He will revise the agenda.",
          "He wants Mia to print the agenda."
        ],
        "answer": 0,
        "explanation": "It quay về yêu cầu gần nhất của Mia là in lịch họp đã sửa; I'll là lời nhận việc."
      },
      {
        "prompt": "Hi Linh, the draft is attached. Please send your comments by Wednesday. We'll discuss them at Friday's meeting. What is Linh asked to do?",
        "options": [
          "Send comments by Wednesday.",
          "Attach the draft to the email.",
          "Book a room for Friday.",
          "Move the meeting to Wednesday."
        ],
        "answer": 0,
        "explanation": "Yêu cầu trực tiếp là send your comments by Wednesday. Friday là ngày họp, không phải hạn gửi."
      }
    ]
  },
  {
    "id": 11,
    "section": 3,
    "part": 5,
    "title": "Từ loại và vị trí",
    "summary": "Nhận ra chức năng của từ trong câu và tránh bẫy từ loại.",
    "content": "Đại từ: chủ ngữ, tân ngữ và sở hữu\nChủ ngữ đứng trước động từ của mệnh đề; tân ngữ đứng sau động từ hoặc giới từ. Tìm động từ chính trước khi quyết định.\n\nMy/your/his/her/its/our/their đi trước danh từ. Mine/yours/his/hers/ours/theirs thay cho cả cụm danh từ.\n\nDùng đại từ phản thân khi chủ ngữ và tân ngữ chỉ cùng một người; by + đại từ phản thân có thể mang nghĩa tự làm, không có người giúp.\n\nDanh từ: đếm được, không đếm được và danh từ ghép\nA/an và each đi với danh từ đếm được số ít; many và several đi với danh từ đếm được số nhiều.\n\nMuch và a little dùng với danh từ không đếm được như equipment, information hoặc advice trong các nghĩa thông dụng này.\n\nTrong một cụm ghép như expense report, từ cuối thường là danh từ chính. Xác định số ít/số nhiều của danh từ chính.\n\nDanh động từ: V-ing và to-V\nCụm V-ing có thể làm chủ ngữ hoặc đứng sau một số động từ, như avoid, consider, finish.\n\nKhi nói về một hành động sau giới từ, thường dùng V-ing. Trong look forward to và be responsible for, to và for là giới từ.\n\nMột số động từ đi với to-V như decide, plan, agree; có trường hợp nghĩa đổi: stop doing là ngừng làm, stop to do là dừng lại để làm việc khác.\n\nTính từ: vị trí và bổ ngữ\nTính từ thường đứng trước danh từ: a reliable vendor. Cũng có thể đứng sau đại từ bất định: something urgent.\n\nSau động từ liên kết như seem, remain hoặc become, tính từ mô tả chủ ngữ.\n\nTrong keep/find + tân ngữ + tính từ, tính từ mô tả tân ngữ, như keep the doors open.\n\nPhân từ: -ing và -ed\nTrước hết phân biệt phân từ trong động từ chính (has shipped, was shipped, is shipping) với phân từ bổ nghĩa danh từ.\n\nVới nhóm từ chỉ cảm xúc, -ing thường chỉ thứ gây cảm xúc, -ed thường chỉ bên trải nghiệm cảm xúc.\n\nVới động từ thường, tìm ai thực hiện hành động hoặc cái gì chịu tác động: a growing market và a revised schedule.\n\nTrạng từ: bổ nghĩa cho từ nào?\nTrạng từ có thể bổ nghĩa cho động từ, tính từ, trạng từ khác hoặc cả mệnh đề.\n\nVị trí không cố định: usually đứng trước động từ thường, nhưng thường sau be; carefully có thể đứng sau tân ngữ hoặc trước động từ chính.\n\nMột số từ dễ nhầm: hard = chăm chỉ/mạnh, hardly = hầu như không; late = muộn, lately = gần đây.\n\nTổng hợp từ loại: giải chỗ trống theo ba bước\nTìm chủ ngữ và động từ chính để biết câu đã đủ khung chưa.\n\nNhìn cả cụm quanh chỗ trống: a ___ report cần một từ bổ nghĩa cho report, trong khi submitted the report ___ có thể cần trạng từ.\n\nNếu còn hai phương án cùng từ loại, xét nghĩa, kết hợp từ, số ít/số nhiều và chủ động/bị động.",
    "blocks": [
      {
        "title": "Đại từ: chủ ngữ, tân ngữ và sở hữu",
        "text": "Chủ ngữ đứng trước động từ của mệnh đề; tân ngữ đứng sau động từ hoặc giới từ. Tìm động từ chính trước khi quyết định.\n\nMy/your/his/her/its/our/their đi trước danh từ. Mine/yours/his/hers/ours/theirs thay cho cả cụm danh từ.\n\nDùng đại từ phản thân khi chủ ngữ và tân ngữ chỉ cùng một người; by + đại từ phản thân có thể mang nghĩa tự làm, không có người giúp."
      },
      {
        "title": "Danh từ: đếm được, không đếm được và danh từ ghép",
        "text": "A/an và each đi với danh từ đếm được số ít; many và several đi với danh từ đếm được số nhiều.\n\nMuch và a little dùng với danh từ không đếm được như equipment, information hoặc advice trong các nghĩa thông dụng này.\n\nTrong một cụm ghép như expense report, từ cuối thường là danh từ chính. Xác định số ít/số nhiều của danh từ chính."
      },
      {
        "title": "Danh động từ: V-ing và to-V",
        "text": "Cụm V-ing có thể làm chủ ngữ hoặc đứng sau một số động từ, như avoid, consider, finish.\n\nKhi nói về một hành động sau giới từ, thường dùng V-ing. Trong look forward to và be responsible for, to và for là giới từ.\n\nMột số động từ đi với to-V như decide, plan, agree; có trường hợp nghĩa đổi: stop doing là ngừng làm, stop to do là dừng lại để làm việc khác."
      },
      {
        "title": "Tính từ: vị trí và bổ ngữ",
        "text": "Tính từ thường đứng trước danh từ: a reliable vendor. Cũng có thể đứng sau đại từ bất định: something urgent.\n\nSau động từ liên kết như seem, remain hoặc become, tính từ mô tả chủ ngữ.\n\nTrong keep/find + tân ngữ + tính từ, tính từ mô tả tân ngữ, như keep the doors open."
      },
      {
        "title": "Phân từ: -ing và -ed",
        "text": "Trước hết phân biệt phân từ trong động từ chính (has shipped, was shipped, is shipping) với phân từ bổ nghĩa danh từ.\n\nVới nhóm từ chỉ cảm xúc, -ing thường chỉ thứ gây cảm xúc, -ed thường chỉ bên trải nghiệm cảm xúc.\n\nVới động từ thường, tìm ai thực hiện hành động hoặc cái gì chịu tác động: a growing market và a revised schedule."
      },
      {
        "title": "Trạng từ: bổ nghĩa cho từ nào?",
        "text": "Trạng từ có thể bổ nghĩa cho động từ, tính từ, trạng từ khác hoặc cả mệnh đề.\n\nVị trí không cố định: usually đứng trước động từ thường, nhưng thường sau be; carefully có thể đứng sau tân ngữ hoặc trước động từ chính.\n\nMột số từ dễ nhầm: hard = chăm chỉ/mạnh, hardly = hầu như không; late = muộn, lately = gần đây."
      },
      {
        "title": "Tổng hợp từ loại: giải chỗ trống theo ba bước",
        "text": "Tìm chủ ngữ và động từ chính để biết câu đã đủ khung chưa.\n\nNhìn cả cụm quanh chỗ trống: a ___ report cần một từ bổ nghĩa cho report, trong khi submitted the report ___ có thể cần trạng từ.\n\nNếu còn hai phương án cùng từ loại, xét nghĩa, kết hợp từ, số ít/số nhiều và chủ động/bị động."
      }
    ],
    "examples": [
      {
        "en": "The auditors sent us their findings.",
        "vi": "Các kiểm toán viên gửi cho chúng tôi kết quả của họ."
      },
      {
        "en": "Our invoice is attached; theirs will arrive tomorrow.",
        "vi": "Hóa đơn của chúng tôi được đính kèm; hóa đơn của họ sẽ đến ngày mai."
      },
      {
        "en": "The office ordered three pieces of equipment.",
        "vi": "Văn phòng đặt mua ba thiết bị."
      },
      {
        "en": "All expense reports must include receipts.",
        "vi": "Tất cả báo cáo chi phí phải kèm biên lai."
      },
      {
        "en": "Reviewing contracts takes time.",
        "vi": "Việc rà soát hợp đồng cần thời gian."
      },
      {
        "en": "We look forward to meeting your team.",
        "vi": "Chúng tôi mong được gặp đội của bạn."
      }
    ],
    "tips": "Tìm cả cụm quanh chỗ trống. Chỉ dùng hậu tố để xác nhận sau khi đã xác định vị trí và ý nghĩa.",
    "checks": [
      {
        "prompt": "The purchasing team updated ___ supplier list on Monday.",
        "options": [
          "it",
          "its",
          "itself",
          "they"
        ],
        "answer": 1,
        "explanation": "Sau chỗ trống có supplier list; team ở đây được xem là một đơn vị, nên dùng tính từ sở hữu its."
      },
      {
        "prompt": "The new branch needs additional ___ before it can open.",
        "options": [
          "equip",
          "equipped",
          "equipment",
          "equipments"
        ],
        "answer": 2,
        "explanation": "Additional bổ nghĩa cho danh từ; equipment không đếm được trong ngữ cảnh này."
      },
      {
        "prompt": "The company is considering ___ a second warehouse.",
        "options": [
          "open",
          "opening",
          "to open",
          "opened"
        ],
        "answer": 1,
        "explanation": "Consider theo sau bởi V-ing khi nói về việc đang cân nhắc làm, nên chọn opening."
      },
      {
        "prompt": "All emergency exits must remain ___.",
        "options": [
          "access",
          "accessible",
          "accessibly",
          "accessibility"
        ],
        "answer": 1,
        "explanation": "Remain là động từ liên kết ở đây; accessible mô tả trạng thái của các lối thoát hiểm."
      },
      {
        "prompt": "Only invoices ___ by the finance team will be paid this week.",
        "options": [
          "approve",
          "approving",
          "approved",
          "approval"
        ],
        "answer": 2,
        "explanation": "Hóa đơn được duyệt; approved by the finance team là cụm phân từ mang nghĩa bị động."
      },
      {
        "prompt": "The updated instructions are now ___ available online.",
        "options": [
          "public",
          "publicly",
          "publicize",
          "publicity"
        ],
        "answer": 1,
        "explanation": "Publicly bổ nghĩa cho tính từ available; cụm này nói hướng dẫn được công khai trên mạng."
      },
      {
        "prompt": "Because the original venue was unavailable, the event was ___ moved to the training center.",
        "options": [
          "temporary",
          "temporarily",
          "temporariness",
          "temporaries"
        ],
        "answer": 1,
        "explanation": "Temporarily bổ nghĩa cho cụm động từ bị động was moved."
      }
    ]
  },
  {
    "id": 12,
    "section": 3,
    "part": 5,
    "title": "Thì và hòa hợp chủ vị",
    "summary": "Dùng quan hệ thời gian và chủ ngữ thật để chọn động từ.",
    "content": "Chọn thì theo quan hệ thời gian\nGiờ/ngày có thể là dấu hiệu, nhưng cần xem hành động đã kết thúc, đang diễn ra hay có ảnh hưởng đến hiện tại. Dùng quá khứ đơn với thời điểm quá khứ đã kết thúc; hiện tại hoàn thành khi ngữ cảnh nối hành động với hiện tại mà không gắn với thời điểm quá khứ đã kết thúc.\n\nTìm chủ ngữ chính\nBỏ qua cụm of hoặc giới từ chen giữa chủ ngữ và động từ. Each of + danh từ số nhiều thường đi với động từ số ít. The number of ... thường số ít, a number of ... thường số nhiều.\n\nTìm mệnh đề chính trước khi chia động từ\nTrong The suppliers that work with us deliver on Fridays, work thuộc mệnh đề quan hệ; deliver mới là động từ của mệnh đề chính. Khi có nhiều động từ, gạch dưới động từ mà chỗ trống thực sự yêu cầu thay vì chia toàn câu theo một dấu hiệu.",
    "blocks": [
      {
        "title": "Chọn thì theo quan hệ thời gian",
        "text": "Giờ/ngày có thể là dấu hiệu, nhưng cần xem hành động đã kết thúc, đang diễn ra hay có ảnh hưởng đến hiện tại. Dùng quá khứ đơn với thời điểm quá khứ đã kết thúc; hiện tại hoàn thành khi ngữ cảnh nối hành động với hiện tại mà không gắn với thời điểm quá khứ đã kết thúc."
      },
      {
        "title": "Tìm chủ ngữ chính",
        "text": "Bỏ qua cụm of hoặc giới từ chen giữa chủ ngữ và động từ. Each of + danh từ số nhiều thường đi với động từ số ít. The number of ... thường số ít, a number of ... thường số nhiều."
      },
      {
        "title": "Tìm mệnh đề chính trước khi chia động từ",
        "text": "Trong The suppliers that work with us deliver on Fridays, work thuộc mệnh đề quan hệ; deliver mới là động từ của mệnh đề chính. Khi có nhiều động từ, gạch dưới động từ mà chỗ trống thực sự yêu cầu thay vì chia toàn câu theo một dấu hiệu."
      }
    ],
    "examples": [
      {
        "en": "We shipped the order yesterday.",
        "vi": "Chúng tôi đã gửi đơn hàng hôm qua."
      },
      {
        "en": "The list of approved vendors is on the intranet.",
        "vi": "Danh sách nhà cung cấp đã duyệt nằm trên mạng nội bộ."
      }
    ],
    "tips": "Không chọn động từ theo danh từ gần nhất nếu danh từ đó chỉ nằm trong cụm giới từ.",
    "checks": [
      {
        "prompt": "The list of upcoming workshops ___ available online.",
        "options": [
          "are",
          "have",
          "is",
          "be"
        ],
        "answer": 2,
        "explanation": "Chủ ngữ là the list, số ít; of upcoming workshops chỉ bổ nghĩa."
      }
    ]
  },
  {
    "id": 13,
    "section": 3,
    "part": 5,
    "title": "Bị động, điều kiện, mệnh đề quan hệ",
    "summary": "Nhận diện chủ thể chịu tác động, giả thiết và phần bổ nghĩa cho danh từ.",
    "content": "Bị động\nDùng be + phân từ quá khứ khi chủ ngữ nhận tác động. Biến đổi be theo thì: was approved, will be approved. Không bắt buộc phải có by + tác nhân.\n\nĐiều kiện\nIf + hiện tại, will + động từ là một cách diễn đạt kết quả tương lai có thể xảy ra. If + quá khứ, would + động từ có thể diễn tả giả định ít thực tế hoặc trái hiện tại.\n\nMệnh đề quan hệ\nWho thường chỉ người, which chỉ vật. That có thể dùng ở mệnh đề xác định cho người/vật nhưng không dùng trong mệnh đề bổ sung ngăn bằng dấu phẩy. Kiểm xem chỗ trống cần chủ ngữ, tân ngữ hay sở hữu.",
    "blocks": [
      {
        "title": "Bị động",
        "text": "Dùng be + phân từ quá khứ khi chủ ngữ nhận tác động. Biến đổi be theo thì: was approved, will be approved. Không bắt buộc phải có by + tác nhân."
      },
      {
        "title": "Điều kiện",
        "text": "If + hiện tại, will + động từ là một cách diễn đạt kết quả tương lai có thể xảy ra. If + quá khứ, would + động từ có thể diễn tả giả định ít thực tế hoặc trái hiện tại."
      },
      {
        "title": "Mệnh đề quan hệ",
        "text": "Who thường chỉ người, which chỉ vật. That có thể dùng ở mệnh đề xác định cho người/vật nhưng không dùng trong mệnh đề bổ sung ngăn bằng dấu phẩy. Kiểm xem chỗ trống cần chủ ngữ, tân ngữ hay sở hữu."
      }
    ],
    "examples": [
      {
        "en": "The invoice will be approved tomorrow.",
        "vi": "Hóa đơn sẽ được duyệt ngày mai."
      },
      {
        "en": "If the venue is available, we will book it.",
        "vi": "Nếu địa điểm còn trống, chúng tôi sẽ đặt."
      },
      {
        "en": "The technician who repaired the printer works upstairs.",
        "vi": "Kỹ thuật viên sửa máy in làm việc ở tầng trên."
      }
    ],
    "tips": "Thấy by không đủ để kết luận bị động; by Friday chỉ hạn chót.",
    "checks": [
      {
        "prompt": "The candidates ___ meet the minimum requirements will be contacted.",
        "options": [
          "whom",
          "who",
          "whose",
          "where"
        ],
        "answer": 1,
        "explanation": "Đại từ quan hệ đứng làm chủ ngữ của meet và chỉ người, nên dùng who."
      }
    ]
  },
  {
    "id": 14,
    "section": 3,
    "part": 5,
    "title": "Giới từ, liên từ, so sánh",
    "summary": "Chọn theo cấu trúc theo sau và kiểm xem hai vế có so sánh cùng loại.",
    "content": "Giới từ và liên từ\nBecause + mệnh đề, because of + cụm danh từ. Although + mệnh đề, despite + cụm danh từ hoặc V-ing. At thường đi với giờ, on với ngày cụ thể và in với tháng/năm.\n\nSo sánh\nDùng comparative + than để so hai đối tượng; as + tính từ/trạng từ + as để so ngang bằng; the + superlative khi chọn một đối tượng trong nhóm. Đảm bảo đang so hai thứ tương đương, chẳng hạn chi phí với chi phí.",
    "blocks": [
      {
        "title": "Giới từ và liên từ",
        "text": "Because + mệnh đề, because of + cụm danh từ. Although + mệnh đề, despite + cụm danh từ hoặc V-ing. At thường đi với giờ, on với ngày cụ thể và in với tháng/năm."
      },
      {
        "title": "So sánh",
        "text": "Dùng comparative + than để so hai đối tượng; as + tính từ/trạng từ + as để so ngang bằng; the + superlative khi chọn một đối tượng trong nhóm. Đảm bảo đang so hai thứ tương đương, chẳng hạn chi phí với chi phí."
      }
    ],
    "examples": [
      {
        "en": "The flight was delayed because of heavy rain.",
        "vi": "Chuyến bay bị hoãn vì mưa lớn."
      },
      {
        "en": "This model is less expensive than the previous one.",
        "vi": "Mẫu này ít tốn kém hơn mẫu trước."
      }
    ],
    "tips": "Không viết despite the manager was absent; dùng although hoặc đổi thành despite the manager’s absence.",
    "checks": [
      {
        "prompt": "___ the short deadline, the team finished on time.",
        "options": [
          "Although",
          "Despite",
          "Because",
          "While"
        ],
        "answer": 1,
        "explanation": "The short deadline là cụm danh từ; despite phù hợp cấu trúc và ý tương phản."
      }
    ]
  },
  {
    "id": 15,
    "section": 4,
    "part": null,
    "title": "Cách học từ vựng TOEIC",
    "summary": "Học từ trong tình huống để nhận ra khi nghe và khi đọc.",
    "content": "Học cụm, không chỉ học nghĩa\nVới invoice, lưu issue an invoice, pay an invoice và overdue invoice. Tự đặt một câu về công việc và ghi cả từ loại.\n\nÔn chủ động\nChe từ tiếng Anh, nhìn nghĩa để tự nhớ cụm. Sau đó nghe hoặc đọc một câu mới chứa từ đó. Xếp từ hay quên vào lượt ôn gần hơn.",
    "blocks": [
      {
        "title": "Học cụm, không chỉ học nghĩa",
        "text": "Với invoice, lưu issue an invoice, pay an invoice và overdue invoice. Tự đặt một câu về công việc và ghi cả từ loại."
      },
      {
        "title": "Ôn chủ động",
        "text": "Che từ tiếng Anh, nhìn nghĩa để tự nhớ cụm. Sau đó nghe hoặc đọc một câu mới chứa từ đó. Xếp từ hay quên vào lượt ôn gần hơn."
      }
    ],
    "examples": [
      {
        "en": "The supplier issued an invoice for the replacement parts.",
        "vi": "Nhà cung cấp xuất hóa đơn cho linh kiện thay thế."
      },
      {
        "en": "Please confirm your reservation by email.",
        "vi": "Vui lòng xác nhận đặt chỗ qua email."
      }
    ],
    "tips": "Dùng các chủ đề như hóa đơn, tuyển dụng, lịch hẹn để nối từ vựng với câu luyện.",
    "checks": [
      {
        "prompt": "Với từ deadline, cách ghi nào giúp dùng được trong câu?",
        "options": [
          "deadline = hạn, học riêng",
          "meet a deadline + một câu tự đặt",
          "Chỉ nhớ số chữ",
          "Chỉ nghe phát âm một lần"
        ],
        "answer": 1,
        "explanation": "Cụm đi kèm và ví dụ giúp nhận ra nghĩa và cách dùng trong tình huống mới."
      }
    ]
  },
  {
    "id": 16,
    "section": 4,
    "part": null,
    "title": "Họ từ và từ dễ nhầm",
    "summary": "Học họ từ, rồi kiểm vai trò và nghĩa trong câu.",
    "content": "Lập nhóm theo từ loại\nVí dụ: apply (động từ), application và applicant (danh từ), applicable (tính từ). Cùng họ từ vẫn có thể khác nghĩa; applicant là người, application có thể là hồ sơ hoặc quá trình nộp.\n\nĐể ý từ trông giống nhau\nLate nghĩa là muộn, lately nghĩa là gần đây. Economic thường liên quan kinh tế; economical thường nói tiết kiệm. Dùng cả cấu trúc và nghĩa để chọn.",
    "blocks": [
      {
        "title": "Lập nhóm theo từ loại",
        "text": "Ví dụ: apply (động từ), application và applicant (danh từ), applicable (tính từ). Cùng họ từ vẫn có thể khác nghĩa; applicant là người, application có thể là hồ sơ hoặc quá trình nộp."
      },
      {
        "title": "Để ý từ trông giống nhau",
        "text": "Late nghĩa là muộn, lately nghĩa là gần đây. Economic thường liên quan kinh tế; economical thường nói tiết kiệm. Dùng cả cấu trúc và nghĩa để chọn."
      }
    ],
    "examples": [
      {
        "en": "All applicants must submit an application.",
        "vi": "Mọi ứng viên phải nộp hồ sơ."
      },
      {
        "en": "The discount is applicable to online orders only.",
        "vi": "Ưu đãi chỉ áp dụng cho đơn hàng trực tuyến."
      }
    ],
    "tips": "Lưu họ từ bằng câu ngắn; hậu tố là dấu hiệu, không phải quy tắc tuyệt đối.",
    "checks": [
      {
        "prompt": "Every ___ must provide two references.",
        "options": [
          "apply",
          "applicable",
          "application",
          "applicant"
        ],
        "answer": 3,
        "explanation": "Provide two references cần một chủ thể là người; every đi với danh từ đếm được số ít applicant."
      }
    ]
  },
  {
    "id": 17,
    "section": 5,
    "part": null,
    "title": "Kỹ năng Listening",
    "summary": "Luyện nghe theo lượt: bắt ý, tìm chỗ hụt, rồi nghe lại không nhìn chữ.",
    "content": "Lượt 1: làm như bài thi\nNghe một lần và ghi ý chính. Part 2 chú ý loại câu nói; Part 3–4 bám theo người nói, vấn đề và giải pháp. Không dừng để tra từng từ khi đang làm lượt đầu.\n\nLượt 2 và 3: tìm nguyên nhân\nMở transcript sau khi làm, đánh dấu chỗ nghe nhầm do âm nối, từ chưa biết hoặc chưa theo kịp ý. Nghe lại một đoạn ngắn rồi bỏ transcript, tự nhắc lại ý. Khi luyện kỹ thuật có thể tạm dừng; khi đo tốc độ thì không.",
    "blocks": [
      {
        "title": "Lượt 1: làm như bài thi",
        "text": "Nghe một lần và ghi ý chính. Part 2 chú ý loại câu nói; Part 3–4 bám theo người nói, vấn đề và giải pháp. Không dừng để tra từng từ khi đang làm lượt đầu."
      },
      {
        "title": "Lượt 2 và 3: tìm nguyên nhân",
        "text": "Mở transcript sau khi làm, đánh dấu chỗ nghe nhầm do âm nối, từ chưa biết hoặc chưa theo kịp ý. Nghe lại một đoạn ngắn rồi bỏ transcript, tự nhắc lại ý. Khi luyện kỹ thuật có thể tạm dừng; khi đo tốc độ thì không."
      }
    ],
    "examples": [
      {
        "en": "Could you send it over by noon?",
        "vi": "Bạn gửi nó qua trước hoặc vào 12 giờ trưa được không?"
      }
    ],
    "tips": "Chọn một đoạn ngắn để nghe kỹ thay vì tua lại cả đề mà không biết mình vấp ở đâu.",
    "checks": [
      {
        "prompt": "Sau lượt nghe đầu, nên làm gì nếu bỏ lỡ một cụm?",
        "options": [
          "Luôn mở transcript trước khi nghe lần đầu",
          "Đối chiếu đúng vị trí hụt rồi nghe lại không nhìn chữ",
          "Bỏ bài vĩnh viễn",
          "Chỉ học đáp án"
        ],
        "answer": 1,
        "explanation": "Đối chiếu đúng chỗ giúp phân biệt lỗi từ vựng, nhận âm và bắt ý; nghe lại để kiểm tra đã cải thiện."
      }
    ]
  },
  {
    "id": 18,
    "section": 6,
    "part": 7,
    "title": "Kỹ năng Reading",
    "summary": "Đọc lướt để hiểu mục đích, quét chi tiết rồi đối chiếu bằng chứng.",
    "content": "đọc lướt, quét chi tiết và tìm bằng chứng\nĐọc lướt để xác định loại văn bản, người viết, người nhận và mục đích. Quét để tìm tên, ngày, số liệu hoặc cụm được diễn đạt lại.\n\nMục đích và nghề nghiệp thường cần hiểu ngữ cảnh; suy luận phải dựa trên dấu hiệu trong bài. Câu NOT cần đối chiếu từng lựa chọn.\n\nVới ngụ ý, điền vị trí hoặc từ đồng nghĩa, đọc câu liền trước/sau. Với nhiều văn bản, ghi rõ đáp án cần thông tin từ văn bản nào.",
    "blocks": [
      {
        "title": "đọc lướt, quét chi tiết và tìm bằng chứng",
        "text": "Đọc lướt để xác định loại văn bản, người viết, người nhận và mục đích. Quét để tìm tên, ngày, số liệu hoặc cụm được diễn đạt lại.\n\nMục đích và nghề nghiệp thường cần hiểu ngữ cảnh; suy luận phải dựa trên dấu hiệu trong bài. Câu NOT cần đối chiếu từng lựa chọn.\n\nVới ngụ ý, điền vị trí hoặc từ đồng nghĩa, đọc câu liền trước/sau. Với nhiều văn bản, ghi rõ đáp án cần thông tin từ văn bản nào."
      }
    ],
    "examples": [
      {
        "en": "at no extra cost = included in the price",
        "vi": "Không trả thêm phí = đã bao gồm trong giá."
      },
      {
        "en": "rescheduled to July 8 = the new date is July 8",
        "vi": "Dời sang ngày 8 tháng 7 = ngày mới là 8 tháng 7."
      }
    ],
    "tips": "Bấm giờ theo từng nhóm đoạn. Sau khi làm, chỉ ra một dòng chứng minh đáp án và ghi lại chỗ mình đọc chậm.",
    "checks": [
      {
        "prompt": "Notice: The workshop price includes printed materials. Coffee is available for purchase. What is provided at no extra cost?",
        "options": [
          "Printed materials",
          "Coffee",
          "Parking",
          "An online recording"
        ],
        "answer": 0,
        "explanation": "Includes printed materials là cách nói lại của provided at no extra cost; coffee phải mua riêng."
      }
    ]
  },
  {
    "id": 19,
    "section": 7,
    "part": null,
    "title": "Chiến lược theo mục tiêu điểm",
    "summary": "Chọn ưu tiên theo lỗi thực tế, không theo mốc điểm cứng.",
    "content": "Chẩn đoán trước\nĐo Nghe và Đọc trong điều kiện giống nhau. Ghi hai lỗi lặp lại nhiều nhất, chẳng hạn bỏ lỡ ý định người nói hoặc đọc không kịp đoạn kép.\n\nChọn mục tiêu tuần\nĐặt một việc có thể quan sát được: làm đúng hơn với câu hỏi ngụ ý, giảm câu trống khi làm Part 7, hoặc sửa lỗi chọn sai từ loại. Sau vài buổi, thử bộ khác độ khó tương đương.",
    "blocks": [
      {
        "title": "Chẩn đoán trước",
        "text": "Đo Nghe và Đọc trong điều kiện giống nhau. Ghi hai lỗi lặp lại nhiều nhất, chẳng hạn bỏ lỡ ý định người nói hoặc đọc không kịp đoạn kép."
      },
      {
        "title": "Chọn mục tiêu tuần",
        "text": "Đặt một việc có thể quan sát được: làm đúng hơn với câu hỏi ngụ ý, giảm câu trống khi làm Part 7, hoặc sửa lỗi chọn sai từ loại. Sau vài buổi, thử bộ khác độ khó tương đương."
      }
    ],
    "examples": [
      {
        "en": "I missed the question because I followed the first speaker only.",
        "vi": "Tôi bỏ lỡ câu hỏi vì chỉ theo dõi người nói đầu tiên."
      }
    ],
    "tips": "Ưu tiên lỗi ảnh hưởng nhiều nhất đến kết quả; không nhất thiết ai cũng bắt đầu cùng Part.",
    "checks": [
      {
        "prompt": "Nghe ổn nhưng thường bỏ trống đoạn kép khi hết giờ. Nên ưu tiên gì?",
        "options": [
          "Chỉ học thêm Part 1",
          "Tập đọc đoạn kép có bấm giờ và ghi nguyên nhân chậm",
          "Làm lại mãi đề đã thuộc",
          "Chỉ tăng tốc audio"
        ],
        "answer": 1,
        "explanation": "Luyện đoạn kép có bấm giờ tác động trực tiếp đến điểm yếu và giúp phân biệt chậm vì tìm thông tin hay đọc chưa hiểu."
      }
    ]
  },
  {
    "id": 20,
    "section": 7,
    "part": null,
    "title": "Tâm lý phòng thi",
    "summary": "Chuẩn bị trước và có cách xử lý khi mắc ở một câu.",
    "content": "Trước ngày thi\nĐọc thông tin địa điểm, giờ có mặt và giấy tờ cần đem từ đơn vị tổ chức. Chuẩn bị từ tối trước. Khi luyện ở nhà, thử một lượt có thời gian thực để biết nhịp làm bài.\n\nTrong lúc làm\nLỡ một câu Nghe thì lấy lại nhịp ở câu hoặc đoạn tiếp theo. Với Đọc, đánh dấu câu khó, tiếp tục làm rồi quay lại nếu còn thời gian. Dành một lượt cuối để kiểm tra câu bỏ trống.",
    "blocks": [
      {
        "title": "Trước ngày thi",
        "text": "Đọc thông tin địa điểm, giờ có mặt và giấy tờ cần đem từ đơn vị tổ chức. Chuẩn bị từ tối trước. Khi luyện ở nhà, thử một lượt có thời gian thực để biết nhịp làm bài."
      },
      {
        "title": "Trong lúc làm",
        "text": "Lỡ một câu Nghe thì lấy lại nhịp ở câu hoặc đoạn tiếp theo. Với Đọc, đánh dấu câu khó, tiếp tục làm rồi quay lại nếu còn thời gian. Dành một lượt cuối để kiểm tra câu bỏ trống."
      }
    ],
    "examples": [
      {
        "en": "I can return to this question if there is time.",
        "vi": "Tôi có thể quay lại câu này nếu còn thời gian."
      }
    ],
    "tips": "Không đổi nhiều thứ sát ngày thi; dùng một cách làm đã thử và thấy hiệu quả.",
    "checks": [
      {
        "prompt": "Nếu vừa bỏ lỡ một câu Nghe và audio đã sang câu mới, việc nào hợp lý nhất?",
        "options": [
          "Cố nhớ câu cũ trong lúc nghe câu mới",
          "Theo dõi câu mới để không mất thêm câu",
          "Đọc hết trang sau",
          "Bỏ cả bài"
        ],
        "answer": 1,
        "explanation": "Quay lại câu cũ lúc audio đang chạy dễ khiến mất thêm thông tin."
      }
    ]
  },
  {
    "id": 21,
    "section": 8,
    "part": null,
    "title": "Tài liệu tham khảo",
    "summary": "Tìm tài liệu đúng mục tiêu và tránh nhầm nguồn luyện với thông tin chính thức.",
    "content": "Chọn tài liệu theo việc cần luyện\nMuốn học cấu trúc, mở Ngữ pháp và làm bài củng cố; muốn luyện phản xạ, chọn một Part có media đủ; muốn đo sức bền, chọn một bài thi thử đủ thời lượng.\n\nDùng đúng loại nguồn\nSách luyện dùng để xem dạng câu và chiến thuật. Cấu trúc, cách báo điểm và quy định thi nên lấy từ hướng dẫn chính thức. Đề cũ vẫn hữu ích để luyện, nhưng không dùng để đo tốc độ theo một định dạng khác.",
    "blocks": [
      {
        "title": "Chọn tài liệu theo việc cần luyện",
        "text": "Muốn học cấu trúc, mở Ngữ pháp và làm bài củng cố; muốn luyện phản xạ, chọn một Part có media đủ; muốn đo sức bền, chọn một bài thi thử đủ thời lượng."
      },
      {
        "title": "Dùng đúng loại nguồn",
        "text": "Sách luyện dùng để xem dạng câu và chiến thuật. Cấu trúc, cách báo điểm và quy định thi nên lấy từ hướng dẫn chính thức. Đề cũ vẫn hữu ích để luyện, nhưng không dùng để đo tốc độ theo một định dạng khác."
      }
    ],
    "examples": [
      {
        "en": "Use a practice set to train a skill; use an official handbook to check a rule.",
        "vi": "Dùng bộ luyện để rèn kỹ năng; dùng sổ tay chính thức để kiểm tra quy định."
      }
    ],
    "tips": "Chọn một nguồn chính và một nguồn bổ sung cho cùng kỹ năng, thay vì đổi sách mỗi buổi.",
    "checks": [
      {
        "prompt": "Nên xem ở đâu để biết giấy tờ cần mang đi thi?",
        "options": [
          "Bảng từ vựng",
          "Hướng dẫn chính thức của đơn vị tổ chức",
          "Một đề cũ không rõ nguồn",
          "Lời giải trong câu Part 5"
        ],
        "answer": 1,
        "explanation": "Quy định thi cần kiểm tra từ đơn vị tổ chức hoặc sổ tay chính thức, không suy ra từ sách luyện."
      }
    ]
  }
];

const THEORY_SECTIONS = [
  {
    "id": 1,
    "title": "Tổng quan kỳ thi TOEIC"
  },
  {
    "id": 2,
    "title": "Lý thuyết theo từng Part"
  },
  {
    "id": 3,
    "title": "Ngữ pháp"
  },
  {
    "id": 4,
    "title": "Từ vựng"
  },
  {
    "id": 5,
    "title": "Kỹ năng Listening"
  },
  {
    "id": 6,
    "title": "Kỹ năng Reading"
  },
  {
    "id": 7,
    "title": "Chiến lược và tâm lý thi"
  },
  {
    "id": 8,
    "title": "Tài liệu tham khảo"
  }
];

// Chủ đề từ vựng
const VOCAB_TOPICS = ["Văn phòng", "Hợp đồng", "Tuyển dụng", "Tài chính", "Du lịch"];
