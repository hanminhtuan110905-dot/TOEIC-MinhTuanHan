# Reading Part 5–7 · đợt kiểm định

Lô trong `data/reading-batch/` được đọc như kho chỉ đọc theo fingerprint; khởi động không ghi câu vào SQLite hiện có. ID và bài làm cũ được giữ nguyên; các lượt làm mới vẫn lưu theo cơ chế hiện có. `READING-HOLD.json` chứa phần còn chờ và nguồn thiếu. Chưa coi toàn bộ phạm vi nguồn là đã hoàn tất.

| Bộ | Test | Part 5 đạt | Part 6 đạt | Part 7 đạt | Sửa để đạt | HOLD / chưa kiểm | Trùng đã loại |
|---|---|---:|---:|---:|---:|---:|---:|
| Xanh Cam | Test 01 | 30 | 16 | 54 | 0 | 0 | 0 |
| Intern | Theo dạng / Test 01 | 251 | 16 | 187 | 251 | 11 P5; 80 P6; 13 P7 HOLD | 0 |
| Economy Vol 1 | Test 01 | 40 | 12 | 48 | 0 | 0 | 0 |
| Question Ocean | Part 5 | 328 | 0 | 0 | 0 | 0 | 1 |
| Tự luyện | Part 5 | 1000 | 0 | 0 | 0 | 0 | 0 |

Xanh Cam Test 01 có đúng 100 câu 101–200, 30/16/54; Part 7 giữ 29 câu đoạn đơn, 10 câu đoạn kép, 15 câu đoạn ba. Economy Vol 1 Test 01 giữ 40/12/48, chỉ luyện từng Part. Intern Part 7 có 187 câu tự giải đã đối chiếu theo cả 56 nhóm nguyên vẹn (142 theo dạng, 45 Test 01).

Tổng lô dữ liệu: 1982 câu; trong đó 1 câu Question Ocean trùng đề Starter có sẵn nên 1981 câu mới trong kho thử đã seed. Không tính 100 Starter cũ thành câu mới.

## Chưa nhập

Intern Part 6 còn 80 câu chưa tự giải và kiểm từng nhóm. Economy Vol 1 Test 02–10, Economy Vol 4, ABC và Tomato có nguồn nhưng chưa đủ kiểm chéo từng câu/nhóm và lời giải; chúng không được tính vào bảng đạt. Economy Vol 2/3 ở thư mục cung cấp chỉ có LC. Vol 5 thư mục con trả 404. Xem `READING-HOLD.json` để biết file và lý do.

## Kiểm thử

`node --test` dùng SQLite thử riêng: Xanh Cam 100/100 theo key; đổi câu 101, 131, 147 được 97/100 (29/30, 15/16, 53/54), xem lại giữ số gốc; một bài Intern Part 6 và Part 7 chỉ hiện lời giải sau khi chọn; khởi tạo hai lần không nhân đôi và giữ ID đề Starter, lịch sử. Kiểm thử Chromium chưa thực hiện được vì môi trường thiếu browser binary và CDN tải Chromium trả HTTP 403.
