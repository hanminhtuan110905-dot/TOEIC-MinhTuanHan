# Reading Part 5–7 · đợt kiểm định

Lô trong `data/reading-batch/` được đọc như kho chỉ đọc theo fingerprint; khởi động không ghi câu vào SQLite hiện có. ID và bài làm cũ được giữ nguyên; các lượt làm mới vẫn lưu theo cơ chế hiện có. `../docs/READING-HOLD.json` chứa phần còn chờ và nguồn thiếu. Chưa coi toàn bộ phạm vi nguồn là đã hoàn tất.

| Bộ | Test | Part 5 đạt | Part 6 đạt | Part 7 đạt | Sửa để đạt | HOLD / chưa kiểm | Trùng đã loại |
|---|---|---:|---:|---:|---:|---:|---:|
| Xanh Cam | Test 01 | 30 | 16 | 54 | 0 | 0 | 0 |
| Intern | Theo dạng / Test 01–05 / Test tổng hợp | 258 | 96 | 187 | 258 | 3 P5; 13 P7 HOLD | 1 |
| Economy Vol 1 | Test 01 | 40 | 12 | 48 | 0 | 0 | 0 |
| Question Ocean | Part 5 | 328 | 0 | 0 | 0 | 0 | 0 |
| Tự luyện | Part 5 | 1000 | 0 | 0 | 0 | 0 | 0 |

Xanh Cam Test 01 có đúng 100 câu 101–200, 30/16/54; Part 7 giữ 29 câu đoạn đơn, 10 câu đoạn kép, 15 câu đoạn ba. Economy Vol 1 Test 01 giữ 40/12/48, chỉ luyện từng Part. Intern Part 6 nay đủ 96 câu qua 24 nhóm; Part 7 có 187 câu qua 56 nhóm nguyên vẹn (142 theo dạng, 45 Test 01).

Tổng lô dữ liệu chơi được: 2069 câu. Starter cũ 100 câu bị ẩn khỏi luyện và đề ngẫu nhiên; bản ghi SQLite và bài làm cũ được giữ nguyên. Một câu Intern Part 5 trùng nội dung giữa hai mục đã loại.

## Chưa nhập

Intern giữ HOLD 3 câu Part 5 có lựa chọn gốc trùng hoặc nội dung mâu thuẫn, và 13 câu Part 7 thuộc ba nhóm có lỗi đề hoặc không đủ căn cứ; không cắt lẻ nhóm. Economy Vol 1 Test 02–10, Economy Vol 4, ABC và Tomato chưa đủ kiểm chéo từng câu/nhóm và lời giải; chúng không được tính vào bảng đạt. Economy Vol 2/3 ở thư mục cung cấp chỉ có LC. Vol 5 thư mục con trả 404. Xem `../docs/READING-HOLD.json` để biết file và lý do.

## Kiểm thử

`node --test` dùng SQLite thử riêng: Xanh Cam 100/100 theo key; đổi câu 101, 131, 147 được 97/100 (29/30, 15/16, 53/54), xem lại giữ số gốc; bài Intern Part 6 và Part 7 chỉ hiện lời giải sau khi chọn; khởi tạo hai lần không nhân đôi. Starter bị ẩn nhưng bản ghi và bài làm cũ vẫn lưu. Kiểm thử Chromium chưa thực hiện được vì môi trường thiếu browser binary và CDN tải Chromium trả HTTP 403.
