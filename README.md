# MinhTuanHan TOEIC

Website luyện TOEIC với Listening Part 1–4, Reading Part 5–7, từ vựng và 21 bài lý thuyết. Trong mục **Luyện tập**, người học chọn kỹ năng, làm bài và xem lại kết quả. Dự án dùng JavaScript trên trình duyệt, Node.js cho API và SQLite để lưu tài khoản, tiến độ và bài Reading.

## Chạy trên máy cá nhân

Cần Node.js **22.13.0 trở lên**. Để lấy đúng phiên bản có Listening và Reading, chạy trong terminal:

```sh
git clone --branch test/listening-202 https://github.com/hanminhtuan110905-dot/TOEIC-MinhTuanHan.git
cd TOEIC-MinhTuanHan
```

Nếu đã có repo, mở terminal ở thư mục chứa `package.json`. Khởi động web:

```sh
npm start
```

Mở [trang học](http://localhost:3002). Muốn dùng [trang quản trị](http://localhost:3002/admin.html), đặt biến môi trường `ADMIN_PASSWORD` bằng mật khẩu riêng ít nhất 12 ký tự trước khi khởi động server. Có thể đổi cổng bằng biến `PORT`. Dừng server bằng Ctrl+C. Chạy bộ kiểm thử bằng `npm test`.

## Nội dung và học liệu

- **Listening** — Chọn bộ nghe rồi chọn Part và bài luyện. Các bộ có audio hoặc hình riêng cần cài gói media tương ứng trên máy chạy server. Xem [hướng dẫn gói Listening](LISTENING-NEW-BATCH.md).
- **Reading** — Chọn bộ, Test hoặc luyện theo Part. Part 6 và 7 giữ câu hỏi cùng nhóm văn bản. Sau khi nộp, người học có thể xem kết quả và lời giải. Xem [hồ sơ các bộ Reading](READING-BATCH.md).
- **Quản trị** — Tạo nội dung ở trạng thái nháp, kiểm tra câu hỏi, đáp án và học liệu trước khi xuất bản. Dùng [ngân hàng Reading](http://localhost:3002/reading-admin.html) để quản lý nhóm câu và đề đọc.

## Một lượt làm Reading được lưu như thế nào?

Ví dụ, người học bấm **Đánh dấu** ở một câu Part 5 rồi tải lại trang. Dấu cờ thuộc về lượt làm bài của người đó. Hai người cùng làm một câu có thể đánh dấu khác nhau.

1. [Giao diện Reading](js/reading-client.js) lấy mã câu và gửi trạng thái cờ mới bằng `PATCH /api/reading/attempts/<id>`. Trong Chrome DevTools, mở **Network → Fetch/XHR → Payload** để xem `questionId` và `flag`.
2. [API Reading](reading-routes.js) chuyển mã người dùng đang đăng nhập, mã lượt làm và dữ liệu vừa nhận tới `store.update`.
3. [Lớp lưu trữ Reading](reading-store.js) tìm lượt làm theo cả `id` và `user_id`. Với bài còn mở, hàm `update` cập nhật trạng thái rồi `saveAttempt` ghi vào cột `payload` của bảng `reading_attempts` trong một giao dịch SQLite.
4. Khi tải lại, trình duyệt dùng `GET` trên cùng địa chỉ. Server đọc lượt làm đã lưu và giao diện hiển thị lại cờ. Khi nộp bài, API gọi `store.finish` để lưu trạng thái và thời điểm nộp.

**Thử nhanh sau khi cài.** Đăng nhập, mở một bài luyện Part 5, đánh dấu một câu rồi tải lại. Kiểm tra cờ còn hiện, nộp bài và mở kết quả từ lịch sử. Để kiểm tra Listening, chọn thêm một bài đã cài media và phát thử audio.

## Dữ liệu và sao lưu

| Vị trí mặc định | Nội dung |
| --- | --- |
| `storage/content.json` | Nội dung do trang quản trị quản lý |
| `storage/users.sqlite` | Tài khoản và dữ liệu học tập của học viên |
| `storage/reading.sqlite` | Ngân hàng Reading và các lượt làm bài |

Có thể đặt `TOEIC_DATA_DIR` để dùng thư mục dữ liệu khác. Khi triển khai, cần đặt thư mục này trên ổ lưu bền để giữ tài khoản và tiến độ qua lần triển khai lại. Phiên học viên có hạn 7 ngày. [Cấu hình lưu dữ liệu và phiên đăng nhập](DEPLOY-LOGIN.md).

Để sao lưu bản chạy cục bộ, dừng server rồi sao chép toàn bộ thư mục `storage` cùng các thư mục chứa ảnh và audio đã cài. Giữ dữ liệu tài khoản, mật khẩu quản trị và học liệu riêng ngoài Git.
