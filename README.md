# MinhtuanHanToeic — bản giao diện trắng đỏ

Dự án HTML, CSS, JavaScript tĩnh phát triển từ TOEIC Mới mà bạn gửi. Chưa có tài khoản hay máy chủ.

## Xem thử

Mở `index.html` trực tiếp bằng Chrome. Nếu sửa code, mở nguyên thư mục bằng VS Code và dùng Live Server, hoặc chạy `python -m http.server 8000` trong thư mục dự án rồi vào `http://localhost:8000`.

## Các màn đã có

Trang chủ, hồ sơ/mục tiêu, dashboard, luyện Part 1–7, bài thử từ bộ mẫu, test đầu vào, lý thuyết, từ vựng/flashcard, sổ lỗi sai, lộ trình, thống kê, cài đặt và nhập câu hỏi. Menu `Thêm` gom các mục ít dùng; điện thoại có menu riêng.

Bản này có 16 câu mẫu, 8 từ và 21 bài lý thuyết. Bài thử dùng câu **không trùng**, chấm theo tỉ lệ đúng, không giả là đề 200 câu hay quy đổi ra điểm TOEIC. Bài chưa nộp được lưu trong trình duyệt: trở lại mục Luyện tập hoặc Dashboard để tiếp tục. Dữ liệu chỉ lưu trên máy/trình duyệt này; xóa dữ liệu trang sẽ mất tiến độ.

## Nạp nội dung thật

- Câu hỏi mẫu nằm trong `js/data.js`. Có thể thêm câu qua màn Admin; câu nhập ở đó được lưu trong trình duyệt, không ghi ngược vào file. `data/questions.json` là bản tham khảo để biên tập, không tự tải lúc chạy.
- Để thêm âm thanh, chép MP3 vào `assets/audio/` rồi thêm `audio: "assets/audio/part1-01.mp3"` vào câu tương ứng trong `js/data.js`. Khi chưa có trường này, nút Nghe dùng giọng máy đọc transcript.
- Để thêm ảnh Part 1, chép vào `assets/images/` rồi thêm `image: "assets/images/part1-01.jpg"` vào câu. Chưa có ảnh thì màn luyện hiển thị chỗ trống rõ ràng.
- Mỗi câu phải có `id` duy nhất, `part` từ 1 đến 7, `question`, `options` đúng 4 đáp án, `answer` từ 0 đến 3 và `explanation`. Tránh dùng ID trùng khi nhập JSON từ Admin.

## Cần phát triển tiếp

Cần nạp bộ đề/ảnh/audio có quyền sử dụng, tài khoản + cơ sở dữ liệu để đồng bộ giữa thiết bị, kiểm tra chất lượng câu hỏi, và chấm điểm theo quy tắc phù hợp trước khi gọi đây là hệ thống thi thử hoàn chỉnh. Shadowing, đăng nhập Google, AI, thanh toán vẫn chỉ là mục dự kiến.
