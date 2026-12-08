// Hàm dùng chung cho bộ test của lab. Không sửa tệp này.
// Mỗi test chạy app trên một bản sao tạm của thư mục app, nên dữ liệu thật của bạn không bị đụng tới.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const APP_DIR = path.resolve(process.env.TODO_APP_DIR || process.cwd());
const BO_QUA = new Set(['.git', 'node_modules', 'todos.json']);
const THU_MUC_TAM = [];
process.on('exit', () => {
  for (const d of THU_MUC_TAM) fs.rmSync(d, { recursive: true, force: true });
});
const DONG_VIEC =/^#(\d+) \[( |x)\] (.*?)(?: \(hạn (\d{4}-\d{2}-\d{2})\))?\s*$/;

function chepThuMuc(nguon, dich) {
  fs.mkdirSync(dich, { recursive: true });
  for (const ten of fs.readdirSync(nguon)) {
    if (BO_QUA.has(ten)) continue;
    const a = path.join(nguon, ten);
    const b = path.join(dich, ten);
    if (fs.statSync(a).isDirectory()) chepThuMuc(a, b);
    else fs.copyFileSync(a, b);
  }
}

// Tạo bản sao tạm của app. Trả về đường dẫn thư mục app trong bản sao.
function banSao() {
  if (!fs.existsSync(path.join(APP_DIR, 'todo.js'))) {
    throw new Error(`Không thấy todo.js trong ${APP_DIR}. Chạy lệnh test từ thư mục app (ví dụ todo-vibe).`);
  }
  const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'todo-kt-'));
  THU_MUC_TAM.push(goc);
  const app = path.join(goc, 'app');
  chepThuMuc(APP_DIR, app);
  return app;
}

function trichLenh(args) {
  return 'node todo.js ' + args.map(a => (a === '' || /\s/.test(a) ? `"${a}"` : a)).join(' ');
}

// Chạy một lệnh của app. tuyChon.cwd: thư mục đứng khi chạy; tuyChon.tz: múi giờ.
function chay(app, args, tuyChon = {}) {
  const env = { ...process.env };
  if (tuyChon.tz) env.TZ = tuyChon.tz;
  const kq = spawnSync(process.execPath, [path.join(app, 'todo.js'), ...args], {
    cwd: tuyChon.cwd || app,
    encoding: 'utf8',
    timeout: 10000,
    env,
  });
  return {
    lenh: trichLenh(args),
    ma: kq.status,
    ra: (kq.stdout || '').trim(),
    loi: (kq.stderr || '').trim(),
  };
}

// Đọc danh sách việc qua lệnh list. Chỉ lấy các dòng đúng mẫu của HOP_DONG.md.
function danhSach(app, tuyChon = {}) {
  const kq = chay(app, ['list'], tuyChon);
  const viec = [];
  for (const dong of kq.ra.split(/\r?\n/)) {
    const m = DONG_VIEC.exec(dong.trim());
    if (m) viec.push({ id: Number(m[1]), xong: m[2] === 'x', ten: m[3], han: m[4] || null });
  }
  return { kq, viec };
}

function moTa(viec) {
  if (viec.length === 0) return '(không có dòng việc nào)';
  return viec.map(v => `#${v.id} [${v.xong ? 'x' : ' '}] ${v.ten}${v.han ? ` (hạn ${v.han})` : ''}`).join(' | ');
}

function inKetQua(kq) {
  const phan = [`$ ${kq.lenh}`, `mã thoát ${kq.ma}`];
  if (kq.ra) phan.push(`in ra: ${kq.ra.split(/\r?\n/).slice(0, 4).join(' / ')}`);
  if (kq.loi) {
    const dong = kq.loi.split(/\r?\n/).map(d => d.trim()).filter(Boolean);
    const dongLoi = dong.find(d => /^[A-Za-z]*Error\b/.test(d));
    phan.push(`lỗi: ${dongLoi || dong.slice(0, 2).join(' / ')}`);
  }
  return phan.join('; ');
}

// Thêm lần lượt các việc, trả về danh sách sau khi thêm. Dừng nếu lệnh add báo lỗi.
function themViec(app, cacTen) {
  for (const ten of cacTen) {
    const kq = chay(app, ['add', ten]);
    if (kq.ma !== 0) throw new Error(`Không thêm được việc. ${inKetQua(kq)}`);
  }
  return danhSach(app).viec;
}

function phaiThanhCong(kq, viecLam) {
  if (kq.ma !== 0) throw new Error(`${viecLam}: lệnh phải chạy được (mã thoát 0). ${inKetQua(kq)}`);
}

// Lệnh sai phải bị từ chối: mã thoát khác 0 và danh sách giữ nguyên.
function phaiTuChoi(app, args, viecLam, tuyChon = {}) {
  const truoc = danhSach(app, tuyChon).viec;
  const kq = chay(app, args, tuyChon);
  const sau = danhSach(app, tuyChon).viec;
  const loi = [];
  if (kq.ma === 0) loi.push('mã thoát 0, mong đợi khác 0');
  if (moTa(truoc) !== moTa(sau)) loi.push(`danh sách đổi: trước ${moTa(truoc)}; sau ${moTa(sau)}`);
  if (loi.length) throw new Error(`${viecLam}: ${loi.join('; ')}. ${inKetQua(kq)}`);
}

function phaiBang(thucTe, mongDoi, viecLam, kq) {
  if (moTa(thucTe) !== moTa(mongDoi)) {
    throw new Error(`${viecLam}: mong đợi ${moTa(mongDoi)}; thực tế ${moTa(thucTe)}.${kq ? ' ' + inKetQua(kq) : ''}`);
  }
}

const viec = (id, ten, xong = false, han = null) => ({ id, xong, ten, han });

module.exports = { APP_DIR, banSao, chay, danhSach, themViec, phaiThanhCong, phaiTuChoi, phaiBang, inKetQua, moTa, viec };
