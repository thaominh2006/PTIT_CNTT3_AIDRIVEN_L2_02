// Bài phản biện: lệnh clear (xóa mọi việc đã xong). Không sửa tệp này.
const test = require('node:test');
const h = require('../../starter/kiem_thu/ho_tro');

const BON_TEN = ['Đặt phòng họp', 'Gửi lịch demo cho khách', 'In tài liệu', 'Gọi điện cho khách'];

test('4.1 clear: xóa mọi việc đã xong, việc chưa xong giữ nguyên số và tên', () => {
  const app = h.banSao();
  h.themViec(app, BON_TEN);
  h.phaiThanhCong(h.chay(app, ['done', '1']), 'done 1');
  h.phaiThanhCong(h.chay(app, ['done', '3']), 'done 3');
  const kq = h.chay(app, ['clear']);
  h.phaiThanhCong(kq, 'clear');
  if (!/\b2\b/.test(kq.ra)) throw new Error(`clear phải in số việc đã xóa (2). ${h.inKetQua(kq)}`);
  h.phaiBang(h.danhSach(app).viec,
    [h.viec(2, 'Gửi lịch demo cho khách'), h.viec(4, 'Gọi điện cho khách')], 'list sau clear', kq);
});

test('4.2 clear khi chưa có việc nào xong: chạy được, danh sách giữ nguyên', () => {
  const app = h.banSao();
  h.themViec(app, BON_TEN.slice(0, 2));
  const kq = h.chay(app, ['clear']);
  h.phaiThanhCong(kq, 'clear');
  h.phaiBang(h.danhSach(app).viec,
    [h.viec(1, 'Đặt phòng họp'), h.viec(2, 'Gửi lịch demo cho khách')], 'list sau clear', kq);
});

test('4.3 sau clear rồi add: việc mới không dùng lại số đã xóa', () => {
  const app = h.banSao();
  h.themViec(app, BON_TEN.slice(0, 2));
  h.phaiThanhCong(h.chay(app, ['done', '2']), 'done 2');
  h.phaiThanhCong(h.chay(app, ['clear']), 'clear');
  const kq = h.chay(app, ['add', 'In tài liệu']);
  h.phaiThanhCong(kq, 'add sau clear');
  h.phaiBang(h.danhSach(app).viec, [h.viec(1, 'Đặt phòng họp'), h.viec(3, 'In tài liệu')], 'list sau clear rồi add', kq);
});
