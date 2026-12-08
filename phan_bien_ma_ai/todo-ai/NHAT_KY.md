# Nhật ký giữ - sửa - loại bỏ: commit "Thêm lệnh delete và clear"

Mức AI: AI-0 (tự làm, không hỏi AI).

- Họ tên: Đỗ Thảo Minh
- Lớp: HN-KS24-CNTT3
- Test trước khi sửa (`node ../chay_test.js`): `# tests 28`, `# pass 21`, `# fail 7`
- Test sau khi sửa (`node ../chay_test.js`): `# tests 28`, `# pass 28`, `# fail 0`

Mỗi dòng là một đoạn mã trong commit của agent mà bạn đã soát.

| Đoạn mã (tệp, dòng) | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|
| `todo.js` – dòng USAGE | Giữ | Bổ sung hướng dẫn hai lệnh `delete` và `clear`, đúng phạm vi yêu cầu. | `git show HEAD -- todo.js`: kiểm tra USAGE có hai lệnh mới. |
| `todo.js` – commands | Giữ | Ánh xạ đúng lệnh `delete`, `clear` đến hàm xử lý tương ứng. | `git show HEAD -- todo.js`: kiểm tra hai dòng ánh xạ lệnh. |
| `src/store.js` – DATA_FILE | Sửa | Đường dẫn tương đối phụ thuộc thư mục chạy lệnh, gây lỗi khi chạy app từ thư mục khác. | `node ..\chay_test.js`: test 0.8 ban đầu lỗi; sau sửa đạt. |
| `src/tasks.js` – removeTask() | Sửa | `findIndex()` trả về `-1` khi không tìm thấy ID, khiến `splice(-1, 1)` xóa nhầm việc cuối. | `node ..\chay_test.js`: test 3.2, 3.3, 3.4 ban đầu lỗi; sau sửa đạt. |
| `src/tasks.js` – clearDone() | Sửa | `fs.writeJsonSync()` không tồn tại trong thư viện `node:fs`. | `node ..\chay_test.js`: test 4.1, 4.2, 4.3 ban đầu lỗi; sau sửa đạt. |
| `src/tasks.js` – store.save(data) trong removeTask() | Giữ | Tận dụng hàm lưu dữ liệu có sẵn, bảo đảm dữ liệu được cập nhật và ID không bị đánh lại. | `node ..\chay_test.js`: test 3.5 và 3.6 đạt sau sửa. |

**Kết luận:** Đã kiểm tra các thay đổi trong commit của agent, phát hiện và sửa 3 nhóm lỗi gồm đường dẫn dữ liệu, xóa việc không hợp lệ và xóa các việc đã hoàn thành. Sau khi sửa, bộ test đạt 28/28.