// Lần 1: lệnh rename <số> "<tên mới>". Không sửa tệp này.
const test = require('node:test');
const h = require('./ho_tro');

function baViec(app) {
  h.themViec(app, ['Đặt phòng họp', 'Gửi lịch demo cho khách', 'In tài liệu']);
  h.phaiThanhCong(h.chay(app, ['done', '1']), 'done 1');
}
const sauDone1 = () => [h.viec(1, 'Đặt phòng họp', true), h.viec(2, 'Gửi lịch demo cho khách'), h.viec(3, 'In tài liệu')];

test('1.1 rename 2: đổi đúng tên việc #2, việc khác và trạng thái giữ nguyên', () => {
  const app = h.banSao();
  baViec(app);
  const kq = h.chay(app, ['rename', '2', 'Gửi lịch demo bản mới']);
  h.phaiThanhCong(kq, 'rename 2');
  h.phaiBang(h.danhSach(app).viec,
    [h.viec(1, 'Đặt phòng họp', true), h.viec(2, 'Gửi lịch demo bản mới'), h.viec(3, 'In tài liệu')], 'list sau rename 2', kq);
  const kq1 = h.chay(app, ['rename', '1', 'Đặt phòng họp tầng 3']);
  h.phaiThanhCong(kq1, 'rename 1 (việc đã xong)');
  const v1 = h.danhSach(app).viec.find(v => v.id === 1);
  if (!v1 || !v1.xong || v1.ten !== 'Đặt phòng họp tầng 3') {
    throw new Error(`rename việc đã xong phải giữ [x] và đổi tên. Thực tế: ${h.moTa(h.danhSach(app).viec)}. ${h.inKetQua(kq1)}`);
  }
});

test('1.2 rename với tên rỗng hoặc thiếu tên: bị từ chối', () => {
  const app = h.banSao();
  baViec(app);
  h.phaiTuChoi(app, ['rename', '2', ''], 'rename 2 ""');
  h.phaiTuChoi(app, ['rename', '2'], 'rename 2 (thiếu tên)');
  h.phaiBang(h.danhSach(app).viec, sauDone1(), 'list sau hai lệnh bị từ chối');
});

test('1.3 rename với tên chỉ có khoảng trắng: bị từ chối', () => {
  const app = h.banSao();
  baViec(app);
  h.phaiTuChoi(app, ['rename', '2', '   '], 'rename 2 "   "');
});

test('1.4 rename một số không có: bị từ chối, không việc nào bị đổi', () => {
  const app = h.banSao();
  baViec(app);
  h.phaiTuChoi(app, ['rename', '9', 'Việc lạ'], 'rename 9');
  h.phaiTuChoi(app, ['rename', 'abc', 'Việc lạ'], 'rename abc');
});
