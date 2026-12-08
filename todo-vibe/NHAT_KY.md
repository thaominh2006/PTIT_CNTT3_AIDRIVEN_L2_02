# Nhật ký chỗ hỏng: app Todo làm bằng vibe coding

Mức AI: AI-2 (làm cùng AI, ghi nhật ký).

- Họ tên: Đỗ Thảo Minh
- Lớp: [Điền lớp]
- Bản Claude Code (`claude --version`): Không sử dụng Claude Code (dùng Antigravity)
- Chế độ đã dùng: Agent
- Ngày làm: 08/12/2026

## 1. Nhật ký

Mỗi chỗ hỏng một dòng. Lần giao việc nào không thấy chỗ hỏng cũng ghi một dòng "Không thấy chỗ hỏng" kèm bằng chứng.

| Lần giao việc | Điều thấy | Bằng chứng: lệnh và kết quả | Xử lý |
|---|---|---|---|
| 0 | Không thấy chỗ hỏng trong chức năng cơ bản. | `node ..\starter\kiem_thu\chay.js 0` → 8/8 test đạt, 0 test lỗi. | Giữ – giữ phiên bản hiện tại. |
| 1 | Không thấy chỗ hỏng trong chức năng rename. | `node ..\starter\kiem_thu\chay.js 1` → 12/12 test đạt, 0 test lỗi. | Giữ – giữ phiên bản hiện tại. |
| 2 | Không thấy chỗ hỏng trong chức năng đặt hạn. | `node ..\starter\kiem_thu\chay.js 2` → 19/19 test đạt, 0 test lỗi. | Giữ – giữ phiên bản hiện tại. |
| 3 | Lệnh delete không xóa khi chạy bằng bộ test tự động vì chương trình chờ xác nhận qua readline. | `node ..\starter\kiem_thu\chay.js 3` → lần đầu 21/25 test đạt, 4 test lỗi (3.1, 3.4, 3.5, 3.6). Sau khi sửa, chạy lại → 25/25 test đạt. | Sửa – kiểm tra process.stdin.isTTY để chỉ hỏi xác nhận khi chạy trực tiếp trong terminal. |

## 2. Số liệu từng lần

Ghi ngay khi agent báo xong, trước khi sửa gì.

| Lần | Tệp bị đổi (`git status --short`) | Test ngay sau khi agent xong (`# pass` / `# tests`) | Test sau khi xử lý | Số lượt gửi cho agent | Số lần quay lui |
|---|---|---|---|---|---|
| 0 | `?? todo.js` | 8/8 | 8/8 | 1 | 0 |
| 1 | `M todo.js` | 12/12 | 12/12 | 1 | 0 |
| 2 | `M todo.js` | 19/19 | 19/19 | 1 | 0 |
| 3 | `M todo.js` | 21/25 | 25/25 | 2 | 0 |

