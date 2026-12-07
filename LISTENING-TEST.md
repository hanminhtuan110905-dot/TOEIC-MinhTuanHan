# Listening Intern · 905 câu

Bản chạy nội bộ của nhánh `test/listening-202`. Nguồn là bộ Intern đã chốt trên Drive. Part 2 có 545 câu trong 8 bài theo dạng và 3 bộ. Part 3 có 219 câu trong 6 test. Part 4 có 141 câu trong 5 test. Part 1 chưa có bài.

## Chạy trong VS Code

Dùng Node.js 22.13 trở lên. Mở Terminal PowerShell ở thư mục repo.

```powershell
git fetch origin
git switch test/listening-202
git pull --ff-only origin test/listening-202
```

Giải nén gói media Intern vào thư mục repo. Sau khi giải nén, thư mục `.intern-listening-media` nằm cạnh `server.js`. Nếu dùng [sáu ZIP nguồn trên Drive](https://drive.google.com/drive/folders/1_G7UFyKIvZpe9uAKGx9JvFD9ej7g76G3), giải nén mỗi ZIP riêng rồi sao chép toàn bộ file từ sáu thư mục `media` vào một thư mục `.intern-listening-media` cạnh `server.js`.

```powershell
$env:ADMIN_PASSWORD = 'MatKhauAdminRiengTu'
npm start
```

Mở http://localhost:3002, đăng nhập tài khoản học viên và vào **Luyện tập → Nghe → Intern**. Máy chủ kiểm tra đủ tệp khi khởi động và kiểm tra SHA-256 của từng tệp khi phát hoặc hiển thị.
