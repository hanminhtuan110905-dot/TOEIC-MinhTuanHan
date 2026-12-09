# MinhtuanHanToeic — trang học và quản trị nội dung

Đây là bản dự án dựa trên mã TOEIC Mới mà bạn gửi, giao diện trắng đỏ. Backend Node.js lưu bộ đề và câu hỏi vào `storage/content.json`, ảnh/audio vào `assets/images` và `assets/audio`. Không cần cài thêm gói npm.

## Chạy trên Windows (PowerShell)

Mở thư mục dự án trong VS Code, mở Terminal và chạy:

```powershell
$env:ADMIN_PASSWORD = 'ChonMatKhauRiengTu12KyTu'
npm start
```

Mở `http://localhost:3002` để học, `http://localhost:3002/admin.html` để quản trị. Nhập đúng mật khẩu đã đặt ở lệnh trên. Nếu cổng 3002 đang dùng, đặt `$env:PORT = '3003'` trước `npm start` và dùng cổng mới. Dừng server bằng Ctrl+C. Mật khẩu là biến môi trường của lần chạy; có thể đặt lại mật khẩu khác khi khởi động, không lưu trong mã nguồn.

Không mở `index.html` bằng cách nhấp đúp nếu muốn dùng dữ liệu được quản trị; cách đó chỉ chạy 16 câu mẫu ở trình duyệt.

## Quy trình nhập nội dung

1. Mở trang quản trị, tạo bộ đề như `Beginner – Đề 01`. Bộ đề ban đầu là **bản nháp**.
2. Tải ảnh và MP3 trong tab **Ảnh & audio**, sao chép đường dẫn nhận được.
3. Thêm từng câu hoặc dán mảng JSON trong tab **Nhập JSON**. Mỗi câu có `part` (1–7), `question`, `options` (4 chuỗi), `answer` (0=A, 1=B, 2=C, 3=D), `explanation`; thêm `transcript`, `passage`, `image`, `audio` khi cần. Đường dẫn media vừa tải có dạng `assets/images/...` hoặc `assets/audio/...`.
4. Kiểm tra câu, đáp án và học liệu. Bấm **Xuất bản bộ đề** để câu xuất hiện ở mục Luyện tập. Có thể ẩn lại. Xóa bộ đề sẽ xóa tất cả câu thuộc bộ đề đó.
5. Lưu một bản sao thư mục `storage` và `assets` định kỳ, nhất là trước khi sửa/xóa nhiều câu.

Ví dụ JSON:

```json
[
  {"part":5,"question":"The report is ___ today.","options":["A. due","B. dues","C. duly","D. duty"],"answer":0,"explanation":"Due nghĩa là đến hạn."}
]
```

## Tài khoản học viên và riêng tư

Vào trang chủ rồi bấm **Đăng ký** để tạo tài khoản bằng email và mật khẩu tối thiểu 12 ký tự. Mã email dùng khi đăng ký và khi bấm **Quên mật khẩu?** ở màn đăng nhập. Hồ sơ và tiến độ lưu trong `storage/users.sqlite`. Khi đổi mật khẩu, các phiên đăng nhập cũ hết hiệu lực.

### Thử mã email trên máy

Dùng máy chủ local và tài khoản thử. Mã hiện trong terminal ở dòng `TOEIC_MAIL_TEST`.

- PowerShell: `$env:TOEIC_MAIL_MODE = 'test'` rồi chạy `npm start`.
- macOS hoặc Linux: `TOEIC_MAIL_MODE=test npm start`.

Giữ cấu hình `ADMIN_PASSWORD` như khi chạy web bình thường. Chế độ thử bị tắt khi `NODE_ENV=production`.

### Gửi email thật

Cấu hình `BREVO_API_KEY` và `TOEIC_MAIL_FROM` trong môi trường máy chủ. `TOEIC_MAIL_FROM` là địa chỉ gửi được Brevo chấp nhận. Bỏ biến `TOEIC_MAIL_MODE` khi gửi thật. Giữ khóa API và `storage/users.sqlite` ngoài Git. Bản chạy local dùng HTTP ở `localhost`. Khi đưa lên Internet, dùng HTTPS và đặt `COOKIE_SECURE=1`.

Đề nhập từ quản trị chỉ gửi câu hỏi đã xuất bản cho tài khoản học viên; đáp án/giải thích nằm trên server và chỉ trả về khi chấm. Nội dung câu đã xuất bản vẫn có thể được người học xem và chụp lại; không thể bảo đảm chống sao chép tuyệt đối. Các câu mẫu gốc vẫn có sẵn trong mã frontend.

Mục tiêu mặc định là **700+**. Số mục tiêu hiện trên trang chủ do `js/app.js` lấy từ hồ sơ đã lưu, nên sửa chữ trong `index.html` sẽ bị ghi đè khi trang tải. Vào **Hồ sơ & mục tiêu** để đổi.

## Những gì đã làm

- Trang quản trị riêng có đăng nhập bằng mật khẩu, tạo/ẩn/xuất bản/xóa bộ đề, thêm/xóa câu, nhập nhiều câu JSON, tải ảnh và audio.
- Trang học gọi API để lấy câu từ các bộ đề đã xuất bản. Các câu mẫu của dự án gốc vẫn hiển thị. Bài đang làm và tiến độ lưu trên trình duyệt từng máy.
- Bài thử chỉ dùng câu khác nhau hiện có, chấm tỉ lệ đúng; chưa quy đổi ra điểm TOEIC 990.

## Giới hạn hiện tại

Backend này chạy **trên máy của bạn**. Đã có tài khoản học viên lưu tiến độ riêng nhưng chưa có xác thực email, quên mật khẩu, đồng bộ đa máy qua Internet hay dịch vụ lưu file online. Mật khẩu quản trị chỉ dành cho một người và sẽ hết hiệu lực đăng nhập khi server khởi động lại. File nghe/ảnh phải là dữ liệu bạn có quyền sử dụng. Có thể sửa câu đã lưu trực tiếp trên Admin. File đã tải lên không bị xóa tự động khi xóa câu, có thể dọn thủ công trong thư mục assets.

## Màn học mới và quản trị từ vựng

- **Luyện tập:** chuyển qua Nghe (Part 1–4) hoặc Đọc (Part 5–7), lọc theo Part và xem các bộ đề đã xuất bản. Số câu trên mỗi thẻ là số câu thực sự đang có. Speaking/Writing dành cho giai đoạn sau.
- **Từ vựng:** chọn bộ từ theo chủ đề, lật flashcard bằng chuột hoặc Enter/Space, tự đánh giá nhớ/chưa nhớ và chọn từ từ danh sách bên cạnh. Bộ mẫu có ít từ để thử giao diện; bộ thật nhập trong trang quản trị.
- **Lý thuyết:** chọn nhóm bên trái, tìm bài và chỉ mở một bài tại một thời điểm.
- **Quản trị bộ từ:** mở `http://localhost:3002/admin.html`, chọn **Bộ từ**, tạo bộ (có thể dán đường dẫn ảnh bìa đã tải lên ở tab Ảnh & audio), chọn bộ, thêm/sửa/xóa từng từ và bấm **Xuất bản**. Bộ nháp chỉ admin xem; khi xuất bản, học viên đã đăng nhập mới lấy được nội dung qua API. Ảnh bìa có dạng `assets/images/tên-file`. Dữ liệu nằm trong `storage/content.json`, hãy sao lưu cùng thư mục `assets`.

## Admin V2 – đợt 1

Yêu cầu Node.js từ 22.13.0 (khuyến nghị Node 24 LTS). Trang admin có bộ đếm nội dung, tìm kiếm bộ đề, chọn Part 1–7, lọc câu, sửa câu mà không đổi ID, nhân bản đề thành bản nháp, xem trước đáp án, thư viện học liệu và tải file trực tiếp. Part 2 nhận 3 phương án; câu Part 2 cũ có 4 phương án vẫn được hỗ trợ. Để nhập nhóm câu, bật giữ lại học liệu rồi lưu và thêm câu tiếp theo. Đây là tái sử dụng đường dẫn, chưa phải mô hình nhóm câu riêng. Sao lưu JSON chỉ gồm nội dung, không gồm SQLite tài khoản hoặc file media; sao chép storage và assets khi server đã dừng để sao lưu toàn bộ. Dữ liệu JSON hiện tại được giữ nguyên, chưa chuyển sang SQLite. Chạy `npm test` để kiểm tra API trên thư mục tạm, không dùng dữ liệu thật.

## Admin V2 – đợt 2: Exam Builder

Chọn Tổng quan / Exam Builder / Ngân hàng câu hỏi / Nhập hàng loạt / Nhóm câu hỏi / Thư viện / Từ vựng / Sao lưu bằng sidebar. Tạo đề Part, Full Test (200 câu theo cơ cấu chuẩn) hoặc Mini Test (chọn số câu mỗi Part). Đề mới lưu nháp khi chưa có audio; trước khi xuất bản kiểm tra số câu, phương án, file nghe, ảnh Part 1, đoạn đọc và số câu theo nhóm. Với đề mới phải ẩn đề trước khi sửa câu hoặc nhóm. Đề tự do cũ giữ hành vi tương thích.

Nhóm Part 3/4/6/7: tạo nhóm trong menu Nhóm câu hỏi, nhập học liệu một lần; chọn nhóm khi thêm câu. Có thể tải audio vào nhóm sau. Khi xuất bản, hệ thống ghép học liệu nhóm vào câu hỏi cho học viên. Chọn Nhập hàng loạt để tải mẫu CSV mở trong Excel (không phải file .xlsx), kiểm tra JSON trước khi nhập. Full Test/Mini Test đã xuất bản hiện trong Thi thử. Điểm hiện vẫn là tỷ lệ đúng, chưa quy đổi 990. Chưa chuyển SQLite nội dung, chưa có OCR PDF/Word, quản trị bài giảng/học viên hoặc báo cáo; không cần audio thật để kiểm tra khung.

## Admin V2.1 – bố cục và quản lý tài khoản

Admin sử dụng hai cột: sidebar chính và khu vực làm việc. Bộ đề nằm trong danh sách riêng, tạo đề bằng hộp thoại; mở đề để quản lý câu hỏi, nhóm/audio, nhập hàng loạt. Biểu mẫu câu hỏi chỉ mở khi bấm Thêm câu hoặc Sửa. Mục Tài khoản học viên lấy dữ liệu SQLite thật, hỗ trợ tìm email, lọc trạng thái, phân trang, tạo tài khoản, xem tiến độ và lịch sử, khóa/mở khóa và kết thúc phiên đăng nhập. Không trả mật khẩu, salt hay token qua API quản trị. Migration thêm cột locked khi khởi động, không xóa tài khoản. Sao lưu storage trước khi chạy bản mới. Port mặc định vẫn 3002.


### Vocabulary V2 (draft review)
- Keep port 3002 and back up `storage/` before pulling. Use Admin > Từ vựng > Nhập kho Master (JSON). Select the separately supplied `TOEIC_Master_3000_V2.json`; preview and confirm, then inspect the draft collection. Publish only when you accept the data quality and have permission to use the material. No copyrighted source PDF or private learner data is committed here.
- Import is additive, duplicate spellings are skipped inside Master, existing collections and their progress IDs remain unchanged. Importing again is safe; additions to a published master require unpublishing first. Other collections can contain matching words; V2 prioritizes Master in its combined display.
- Vocabulary V2: search, level/topic/Part filters, 25-item pages, 20-word sessions, flashcard, multiple choice, listen-and-choose, dictation, matching, example-based fill in the blank, local browser speech synthesis (UK/US, available voices vary). SRS grades schedule 10 minutes, 1 day, then 1/3/7/14/30 days. Progress uses existing account state. Draft IPA, topic/level suggestions and missing examples must be reviewed. Word-form mode includes 35 authored Part 5 prompts linked to matching published terms; the bank can be expanded later.
- Run `npm test` for shared rule tests. Admin import and browser voice availability should be tested locally before merging this branch.

Vocabulary UI refresh: Admin > Từ vựng > Xem thử giao diện học viên opens `index.html?preview=vocab#vocab` with the existing admin cookie. Preview is isolated from learner progress and can inspect a draft master. Learners must sign in separately and can only see published collections. A dedicated authenticated `/api/vocab/library` distinguishes unauthenticated, loading, failed and empty states. Use the same hostname (`localhost:3002`) for both pages.

Vocabulary learner UI now exposes only Tổng quan and Từ của tôi. Selecting a level, Part or topic opens its lesson group; old/sample collections remain in storage but are hidden from the vocabulary learner UI. Dedicated two-column matching, full-width dictation, choice feedback and browser history navigation are included. Auth success replaces the login history entry. Browser refresh retains the selected group when history state is available; an in-progress vocabulary session is held in memory, not recovered after a full page reload. No content migration is required.

### Vocabulary lexical correction package (V3)
In Admin > Từ vựng, select the supplied `TOEIC_Master_3000_V3.json` and click Xem trước & cập nhật. Its revision package changes only existing Master entries whose original fields still match. Reviewed, missing or manually modified rows are skipped. Preview and apply must match; a backup of content.json is saved under storage before writing. No IDs, learner SQLite state, collection publishing status, or other content are changed. Repeating the same update is safe. This is a targeted lexical correction, not a dictionary-certified review of all 3000 entries; missing examples and machine-generated IPA still need further work.

### Reading Center V1
Open `http://localhost:3002/reading.html` (or Luyện tập → Đọc). Login with a learner account. On first start, a separate `storage/reading.sqlite` is initialized with one original TOEIC-style 100-question starter (not official ETS / not imported from the course). Exam is 75 minutes; server snapshots, answer redaction, grading, history and recent wrong/unanswered question review are separate from old practice stats. Each Part 5 item or Part 6/7 document group is an atomic bank unit. Existing content.json, Vocabulary, Listening, and users.sqlite are not migrated or overwritten. Copy all of storage with server stopped to back up.

Admin → Ngân hàng Reading (`reading-admin.html`) supports paginated filters, draft creation/editing, grouped JSON import with preview and duplicate checks, status changes, and named tests from selected published groups or random selection. Course/ETS materials require authorized local import and content review. Published groups must return to draft before edit; referencing tests become unavailable until republished. Existing attempts remain snapshots. Reading history and error notebook are separate from old dashboard stats.
