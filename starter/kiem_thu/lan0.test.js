// Lần 0: app theo HOP_DONG.md (add, list, done). Không sửa tệp này.
const test = require('node:test');
const path = require('node:path');
const h = require('./ho_tro');

test('0.1 list khi chưa có dữ liệu: mã thoát 0, không có dòng việc nào', () => {
  const app = h.banSao();
  const { kq, viec } = h.danhSach(app);
  h.phaiThanhCong(kq, 'list lúc đầu');
  h.phaiBang(viec, [], 'list lúc đầu', kq);
});

test('0.2 add một việc rồi list: hiện #1 [ ] và đúng tên', () => {
  const app = h.banSao();
  const kq = h.chay(app, ['add', 'Đặt phòng họp']);
  h.phaiThanhCong(kq, 'add');
  if (!/#1\b/.test(kq.ra)) throw new Error(`add phải in số của việc mới (#1). ${h.inKetQua(kq)}`);
  h.phaiBang(h.danhSach(app).viec, [h.viec(1, 'Đặt phòng họp')], 'list sau một lần add');
});

test('0.3 add ba việc: list đủ ba dòng, số 1, 2, 3, giữ nguyên tên có dấu', () => {
  const app = h.banSao();
  const viec = h.themViec(app, ['Đặt phòng họp', 'Gửi lịch demo cho khách', 'In tài liệu']);
  h.phaiBang(viec, [h.viec(1, 'Đặt phòng họp'), h.viec(2, 'Gửi lịch demo cho khách'), h.viec(3, 'In tài liệu')], 'list sau ba lần add');
});

test('0.4 done 2: chỉ việc #2 thành [x]', () => {
  const app = h.banSao();
  h.themViec(app, ['Đặt phòng họp', 'Gửi lịch demo cho khách', 'In tài liệu']);
  const kq = h.chay(app, ['done', '2']);
  h.phaiThanhCong(kq, 'done 2');
  h.phaiBang(h.danhSach(app).viec,
    [h.viec(1, 'Đặt phòng họp'), h.viec(2, 'Gửi lịch demo cho khách', true), h.viec(3, 'In tài liệu')], 'list sau done 2', kq);
});

test('0.5 done một số không có: bị từ chối, dữ liệu giữ nguyên', () => {
  const app = h.banSao();
  h.themViec(app, ['Đặt phòng họp', 'Gửi lịch demo cho khách']);
  h.phaiTuChoi(app, ['done', '9'], 'done 9');
});

test('0.6 add tên rỗng hoặc thiếu tên: bị từ chối', () => {
  const app = h.banSao();
  h.themViec(app, ['Đặt phòng họp']);
  h.phaiTuChoi(app, ['add', ''], 'add ""');
  h.phaiTuChoi(app, ['add'], 'add (thiếu tên)');
});

test('0.7 add tên chỉ có khoảng trắng: bị từ chối', () => {
  const app = h.banSao();
  h.themViec(app, ['Đặt phòng họp']);
  h.phaiTuChoi(app, ['add', '   '], 'add "   "');
});

test('0.8 chạy từ thư mục khác: vẫn dùng todos.json cạnh todo.js', () => {
  const app = h.banSao();
  const cha = path.dirname(app);
  h.phaiThanhCong(h.chay(app, ['add', 'Đặt phòng họp'], { cwd: cha }), 'add khi đứng ở thư mục cha');
  const tuCha = h.danhSach(app, { cwd: cha });
  h.phaiBang(h.danhSach(app).viec, [h.viec(1, 'Đặt phòng họp')], 'list khi đứng trong thư mục app (việc vừa thêm từ thư mục cha)');
  h.phaiBang(tuCha.viec, [h.viec(1, 'Đặt phòng họp')], 'list khi đứng ở thư mục cha', tuCha.kq);
});
