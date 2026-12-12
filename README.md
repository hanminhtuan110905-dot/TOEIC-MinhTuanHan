# MinhTuanHan TOEIC

Website luyện TOEIC với Listening Part 1–4, Reading Part 5–7, từ vựng và 21 bài lý thuyết. Trong mục **Luyện tập**, người học chọn kỹ năng, làm bài và xem lại kết quả. Dự án dùng JavaScript trên trình duyệt, Node.js cho API và SQLite để lưu tài khoản, tiến độ và bài Reading.

## Chạy trên máy cá nhân

Cần Node.js **22.13.0 trở lên**. Tại thư mục dự án, chạy:

```sh
npm start
```

Mở [trang học](http://localhost:3002). Muốn dùng [trang quản trị](http://localhost:3002/admin.html), đặt biến môi trường `ADMIN_PASSWORD` bằng mật khẩu riêng ít nhất 12 ký tự trước khi khởi động server. Có thể đổi cổng bằng biến `PORT`. Dừng server bằng Ctrl+C. Chạy bộ kiểm thử bằng `npm test`.

## Nội dung và học liệu

- **Listening** — Chọn bộ nghe rồi chọn Part và bài luyện. Các bộ có audio hoặc hình riêng cần cài gói media tương ứng trên máy chạy server. Xem [hướng dẫn gói Listening](LISTENING-NEW-BATCH.md).
- **Reading** — Chọn bộ, Test hoặc luyện theo Part. Part 6 và 7 giữ câu hỏi cùng nhóm văn bản. Sau khi nộp, người học có thể xem kết quả và lời giải. Xem [hồ sơ các bộ Reading](READING-BATCH.md).
- **Quản trị** — Tạo nội dung ở trạng thái nháp, kiểm tra câu hỏi, đáp án và học liệu trước khi xuất bản. Dùng [ngân hàng Reading](http://localhost:3002/reading-admin.html) để quản lý nhóm câu và đề đọc.

## Dữ liệu và sao lưu

| Vị trí mặc định | Nội dung |
| --- | --- |
| `storage/content.json` | Nội dung do trang quản trị quản lý |
| `storage/users.sqlite` | Tài khoản và dữ liệu học tập của học viên |
| `storage/reading.sqlite` | Ngân hàng Reading và các lượt làm bài |

Để sao lưu bản chạy cục bộ, dừng server rồi sao chép toàn bộ thư mục `storage` cùng các thư mục chứa ảnh và audio đã cài. Giữ dữ liệu tài khoản, mật khẩu quản trị và học liệu riêng ngoài Git.
