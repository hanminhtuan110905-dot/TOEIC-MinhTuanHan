# Giữ phiên đăng nhập khi triển khai

Phiên học viên có hiệu lực 7 ngày từ lúc đăng nhập. Trình duyệt giữ cookie và máy chủ lưu phiên trong `users.sqlite`. Để giữ phiên, tài khoản và tiến độ qua lần khởi động lại hoặc triển khai lại, gắn **đĩa lưu bền** cho dịch vụ và đặt các biến môi trường sau:

| Biến | Giá trị |
| --- | --- |
| `TOEIC_DATA_DIR` | Đường dẫn thư mục có quyền ghi trên đĩa lưu bền, ví dụ `/var/data` nếu đĩa được gắn tại đó. Chứa `users.sqlite`, `reading.sqlite` và `content.json`. |
| `TOEIC_BIND_HOST` | `0.0.0.0` cho hosting có proxy chuyển tiếp yêu cầu. Khi chạy local, mặc định là `127.0.0.1`. |
| `PUBLIC_ORIGIN` | Địa chỉ HTTPS cố định của web, ví dụ `https://toeic.example.com`. |
| `NODE_ENV` | `production`. |
| `COOKIE_SECURE` | `1` khi triển khai qua HTTPS. |
| `ADMIN_PASSWORD` | Mật khẩu quản trị trong phần cấu hình bí mật của hosting. |

Dùng một máy chủ Node với thư mục dữ liệu này. Để giữ dữ liệu sẵn có khi chuyển thư mục, dừng máy chủ, sao lưu và chép **toàn bộ nội dung** thư mục `storage/` cũ vào `TOEIC_DATA_DIR` trước khi bật lại. Chỉ thay đổi đường dẫn khi đã kiểm tra các file dữ liệu nằm đúng chỗ.

Trên cùng trình duyệt và tên miền, kiểm tra bằng cách đăng nhập, khởi động lại dịch vụ, rồi tải lại trang. Trình duyệt sẽ giữ phiên còn hạn. Khi chuyển từ localhost sang tên miền mới, đăng nhập một lần trên tên miền mới.
