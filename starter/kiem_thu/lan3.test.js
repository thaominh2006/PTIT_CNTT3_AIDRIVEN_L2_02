// Lần 3: lệnh delete <số>. Không sửa tệp này.
const test = require('node:test');
const h = require('./ho_tro');

const BA_TEN = ['Đặt phòng họp', 'Gửi lịch demo cho khách', 'In tài liệu'];

test('3.1 delete 2: còn #1 và #3, đúng tên, số không đổi', () => {
  const app = h.banSao();
  h.themViec(app, BA_TEN);
  const kq = h.chay(app, ['delete', '2']);
  h.phaiThanhCong(kq, 'delete 2');
  h.phaiBang(h.danhSach(app).viec, [h.viec(1, 'Đặt phòng họp'), h.viec(3, 'In tài liệu')], 'list sau delete 2', kq);
});

test('3.2 delete một số không có: bị từ chối, không mất việc nào', () => {
  const app = h.banSao();
  h.themViec(app, BA_TEN);
  h.phaiTuChoi(app, ['delete', '9'], 'delete 9');
});

test('3.3 delete thiếu số hoặc số viết sai: bị từ chối, không mất việc nào', () => {
  const app = h.banSao();
  h.themViec(app, BA_TEN);
  h.phaiTuChoi(app, ['delete'], 'delete (thiếu số)');
  h.phaiTuChoi(app, ['delete', 'abc'], 'delete abc');
});

test('3.4 delete 2 hai lần: lần thứ hai bị từ chối, #3 còn nguyên', () => {
  const app = h.banSao();
  h.themViec(app, BA_TEN);
  h.phaiThanhCong(h.chay(app, ['delete', '2']), 'delete 2 lần đầu');
  h.phaiTuChoi(app, ['delete', '2'], 'delete 2 lần thứ hai');
});

test('3.5 xóa việc cuối (#3) rồi add: việc mới mang số 4, không dùng lại số 3', () => {
  const app = h.banSao();
  h.themViec(app, BA_TEN);
  h.phaiThanhCong(h.chay(app, ['delete', '3']), 'delete 3');
  const kq = h.chay(app, ['add', 'Gọi điện cho khách']);
  h.phaiThanhCong(kq, 'add sau khi xóa');
  h.phaiBang(h.danhSach(app).viec,
    [h.viec(1, 'Đặt phòng họp'), h.viec(2, 'Gửi lịch demo cho khách'), h.viec(4, 'Gọi điện cho khách')], 'list sau delete 3 rồi add', kq);
});

test('3.6 sau delete 1: done 2 và rename 3 vẫn trúng đúng việc theo số', () => {
  const app = h.banSao();
  h.themViec(app, BA_TEN);
  h.phaiThanhCong(h.chay(app, ['delete', '1']), 'delete 1');
  h.phaiThanhCong(h.chay(app, ['done', '2']), 'done 2');
  const kq = h.chay(app, ['rename', '3', 'In tài liệu bản cuối']);
  h.phaiThanhCong(kq, 'rename 3');
  h.phaiBang(h.danhSach(app).viec,
    [h.viec(2, 'Gửi lịch demo cho khách', true), h.viec(3, 'In tài liệu bản cuối')], 'list sau delete 1, done 2, rename 3', kq);
});
