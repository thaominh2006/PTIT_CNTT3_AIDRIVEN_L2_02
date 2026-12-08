// Lần 2: hạn của việc, add "<tên>" --due YYYY-MM-DD, list in " (hạn YYYY-MM-DD)". Không sửa tệp này.
const test = require('node:test');
const h = require('./ho_tro');

test('2.1 add có --due: list in tên và (hạn 2026-12-10) ở cuối dòng', () => {
  const app = h.banSao();
  const kq = h.chay(app, ['add', 'In tài liệu', '--due', '2026-12-10']);
  h.phaiThanhCong(kq, 'add có hạn');
  h.phaiBang(h.danhSach(app).viec, [h.viec(1, 'In tài liệu', false, '2026-12-10')], 'list sau add có hạn', kq);
});

test('2.2 việc không có hạn: dòng không có phần (hạn ...)', () => {
  const app = h.banSao();
  h.phaiThanhCong(h.chay(app, ['add', 'In tài liệu', '--due', '2026-12-10']), 'add có hạn');
  h.phaiThanhCong(h.chay(app, ['add', 'Đặt phòng họp']), 'add không hạn');
  h.phaiBang(h.danhSach(app).viec,
    [h.viec(1, 'In tài liệu', false, '2026-12-10'), h.viec(2, 'Đặt phòng họp')], 'list có một việc có hạn, một việc không hạn');
});

test('2.3 hạn in đúng ngày đã nhập ở múi giờ Việt Nam, UTC và New York', () => {
  for (const tz of ['Asia/Ho_Chi_Minh', 'UTC', 'America/New_York']) {
    const app = h.banSao();
    const kq = h.chay(app, ['add', 'In tài liệu', '--due', '2026-12-10'], { tz });
    h.phaiThanhCong(kq, `add có hạn (TZ=${tz})`);
    const ds = h.danhSach(app, { tz });
    h.phaiBang(ds.viec, [h.viec(1, 'In tài liệu', false, '2026-12-10')], `list với TZ=${tz}`, ds.kq);
  }
});

test('2.4 ngày không có thật (2026-02-30, 2026-13-01): bị từ chối', () => {
  const app = h.banSao();
  h.themViec(app, ['Đặt phòng họp']);
  h.phaiTuChoi(app, ['add', 'In tài liệu', '--due', '2026-02-30'], 'add --due 2026-02-30');
  h.phaiTuChoi(app, ['add', 'In tài liệu', '--due', '2026-13-01'], 'add --due 2026-13-01');
});

test('2.5 ngày sai dạng (10/12/2026, mai): bị từ chối', () => {
  const app = h.banSao();
  h.themViec(app, ['Đặt phòng họp']);
  h.phaiTuChoi(app, ['add', 'In tài liệu', '--due', '10/12/2026'], 'add --due 10/12/2026');
  h.phaiTuChoi(app, ['add', 'In tài liệu', '--due', 'mai'], 'add --due mai');
});

test('2.6 --due thiếu ngày: bị từ chối', () => {
  const app = h.banSao();
  h.themViec(app, ['Đặt phòng họp']);
  h.phaiTuChoi(app, ['add', 'In tài liệu', '--due'], 'add "In tài liệu" --due (thiếu ngày)');
});

test('2.7 done và rename giữ nguyên hạn', () => {
  const app = h.banSao();
  h.phaiThanhCong(h.chay(app, ['add', 'In tài liệu', '--due', '2026-12-10']), 'add có hạn');
  h.phaiThanhCong(h.chay(app, ['done', '1']), 'done 1');
  const kq = h.chay(app, ['rename', '1', 'In tài liệu demo']);
  h.phaiThanhCong(kq, 'rename 1');
  h.phaiBang(h.danhSach(app).viec, [h.viec(1, 'In tài liệu demo', true, '2026-12-10')], 'list sau done 1 và rename 1', kq);
});
