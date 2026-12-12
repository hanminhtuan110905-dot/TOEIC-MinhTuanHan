# Listening đợt mở rộng trên `test/listening-202`

Giữ nguyên 905 câu Intern và 987 câu Economy Vol 1. Dữ liệu mới nằm trong `../data/listening/new-batch.json`; media nằm ngoài Git trong `.listening-batch-media`. Không nhập lại các fixture cũ hoặc xóa `storage`.

| Bộ | Part 1 | Part 2 | Part 3 | Part 4 | Chơi được |
|---|---:|---:|---:|---:|---:|
| Intern cũ | 0 | 545 | 219 | 141 | 905 |
| Economy Vol 1 cũ | 100 | 290 | 300 | 297 | 987 |
| Economy Vol 2 | 99 | 294 | 255 | 261 | 909 |
| Economy Vol 4 | 100 | 298 | 300 | 300 | 998 |
| Economy Vol 5 | 93 | 299 | 297 | 297 | 986 |
| Tomato | 155 | 455 | 0 | 0 | 610 |
| Xanh Cam | 23 | 100 | 156 | 120 | 399 |
| **Tổng** | **570** | **2.281** | **1.527** | **1.416** | **5.794** |

Tomato có 5 câu Part 1 và 5 câu Part 2 dạng luyện bổ sung, giữ bài riêng khỏi Test 01.

Economy Vol 2 Test 10 còn câu 57, 60, 64, 67, 68 ở Part 3 và câu 77–78 ở Part 4 nhưng các nhóm gốc không đủ ba câu; bỏ cả sáu nhóm, không ghép nhóm hay bù câu. Test 04 Vol 2 lấy 30 câu gói bổ sung. Vol 5 Test 05 và Test 08 lấy lần lượt 91 và 90 câu gói bổ sung. 12 ảnh Part 1 ở Vol 2 Test 04 và Vol 5 Test 08 là ảnh AI thay thế, không phải ảnh chụp đề gốc; metadata nguồn đi cùng từng câu. Nguồn đáp án, kể cả ghi chú suy luận AI, được giữ tại `sourceNotes` và hiển thị sau trả lời.

ABC (152 câu) chưa nhập. Nguồn gồm 13 câu điền từ, 11 câu Part 1 có hai lựa chọn, 14 câu Part 1 có ba lựa chọn và nhiều nhóm Part 3–4 chỉ một hoặc hai câu. Luồng TOEIC hiện tại yêu cầu Part 1 bốn lựa chọn và Part 3–4 ba câu/đoạn. Cần thiết kế riêng và kiểm lại ABC trước khi mở bài; không ép thành câu TOEIC khác.

## Cài media mới trên Windows

Tải đủ 16 file `LISTENING_NEW_MEDIA_WINDOWS_PART_01.zip` đến `_16.zip` vào Downloads. Tổng tải 1.221.064.715 byte (khoảng 1,22 GB). Không dùng nút tải cả thư mục của Drive, vì Drive có thể tạo thêm ZIP bọc ngoài và đổi tên file. Mở Terminal **PowerShell** ở thư mục dự án chứa `package.json`, chạy **một lệnh**:

```powershell
$z = @(Get-ChildItem "$env:USERPROFILE\Downloads\LISTENING_NEW_MEDIA_WINDOWS_PART_*.zip" | Sort-Object Name); if ($z.Count -ne 16) { throw "Cần đủ 16 file ZIP, đang có $($z.Count)" }; $z | ForEach-Object { Expand-Archive -LiteralPath $_.FullName -DestinationPath . -Force }
```

Lệnh kiểm đủ 16 phần trước khi giải nén và tạo `.listening-batch-media` ở cùng cấp `package.json`, không chạm `.intern-listening-media` hoặc `.economy-vol1-media`. Media sau giải nén là 1.220.272.819 byte (khoảng 1,22 GB). Cần khoảng 2,45 GB trống trong lúc giữ cả ZIP và media. Chạy `npm start` lại sau khi cài, kiểm một bài ở mỗi bộ. Nếu đã kiểm nghe/ảnh xong, có thể xóa 16 ZIP trong Downloads để giải phóng chỗ; giữ thư mục media đã giải nén.

Nếu thiếu một file, server đánh dấu riêng bài chứa file đó là chưa sẵn sàng. Copy đủ media rồi khởi động lại server; các bài khác vẫn chạy.
