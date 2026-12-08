// Kiểm repo nộp của lab Session 02 theo tính chất kiểm được (commit, git status, test, nhật ký),
// không theo câu chữ hay mã agent sinh ra.
//
//   node kiem_tra.mjs todo-vibe                     kiểm repo lab (phần Bắt buộc)
//   node kiem_tra.mjs phan-bien phan_bien_ma_ai/todo-ai   kiểm repo bài phản biện
//   node kiem_tra.mjs so-sanh todo-vibe todo-plan   số liệu cho phần Nâng cao
//
// Đứng trong thư mục chứa kiem_tra.mjs (thư mục starter, phan_bien_ma_ai nằm cạnh nó). Không sửa tệp này.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { builtinModules } from 'node:module';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DAY = path.dirname(fileURLToPath(import.meta.url));
const CHAY_TEST = path.join(DAY, 'starter', 'kiem_thu', 'chay.js');
const HOP_DONG_GOC = path.join(DAY, 'starter', 'mau_repo', 'HOP_DONG.md');
const TEST_CLEAR = path.join(DAY, 'phan_bien_ma_ai', 'kiem_thu', 'clear.test.js');
export const SO_TEST = { 0: 8, 1: 4, 2: 7, 3: 6, 4: 3 };

// ---------- git ----------
export function git(repo, args, nhiPhan = false) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...args], {
    cwd: repo, encoding: nhiPhan ? 'buffer' : 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024,
  });
}

export function laRepo(repo) {
  try {
    return fs.existsSync(path.join(repo, '.git')) && git(repo, ['rev-parse', '--is-inside-work-tree']).trim() === 'true';
  } catch { return false; }
}

// Commit từ cũ đến mới (theo nhánh đang đứng, chỉ đi theo cha thứ nhất).
export function cacCommit(repo) {
  const ra = git(repo, ['log', '--first-parent', '--reverse', '--format=%H%x1f%s']).trim();
  if (!ra) return [];
  return ra.split('\n').map(d => { const [sha, tieuDe] = d.split('\x1f'); return { sha, tieuDe: tieuDe.normalize('NFC') }; });
}

export function cacTep(repo, sha) {
  return git(repo, ['ls-tree', '-r', '--name-only', sha]).split('\n').filter(Boolean);
}

export function docTep(repo, sha, tep) {
  try { return git(repo, ['show', `${sha}:${tep}`]); } catch { return null; }
}

// Chép cây thư mục của một commit ra thư mục tạm (không đụng tới repo).
export function xuatCommit(repo, sha) {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'kiem-repo-'));
  for (const tep of cacTep(repo, sha)) {
    const dich = path.join(tam, tep);
    fs.mkdirSync(path.dirname(dich), { recursive: true });
    fs.writeFileSync(dich, git(repo, ['show', `${sha}:${tep}`], true));
  }
  return tam;
}

const binhThuong = s => (s || '').replace(/\r\n/g, '\n').trim();

// ---------- test ----------
// Chạy bộ test trên cây của một commit. Trả về { ok: Set tên test qua, tong: Map lần -> [qua, tong], raw }.
export function chayTest(repo, sha, toi = 3, them = []) {
  const tam = xuatCommit(repo, sha);
  try {
    const kq = spawnSync(process.execPath, [CHAY_TEST, String(toi), tam], {
      encoding: 'utf8', env: { ...process.env, TODO_TEST_THEM: them.join(path.delimiter) }, timeout: 300000,
    });
    const raw = kq.stdout || '';
    const theoLan = new Map();
    for (const m of raw.matchAll(/^(ok|not ok) \d+ - (\d)\.\d+/gm)) {
      const lan = Number(m[2]);
      const [q, t] = theoLan.get(lan) || [0, 0];
      theoLan.set(lan, [q + (m[1] === 'ok' ? 1 : 0), t + 1]);
    }
    const tong = /# tests (\d+)\s+# pass (\d+)/.exec(raw);
    return { theoLan, qua: tong ? Number(tong[2]) : 0, soTest: tong ? Number(tong[1]) : 0, raw };
  } finally {
    fs.rmSync(tam, { recursive: true, force: true });
  }
}

// ---------- bảng Markdown ----------
function tachO(dong) {
  const o = [];
  let cur = '';
  let trongMa = false;
  const s = dong.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (const c of s) {
    if (c === '`') trongMa = !trongMa;
    if (c === '|' && !trongMa) { o.push(cur.trim()); cur = ''; } else cur += c;
  }
  o.push(cur.trim());
  return o;
}

// Lấy các dòng của bảng có tiêu đề cột đầu tiên đúng bằng `cotDau`.
export function docBang(md, cotDau) {
  const dong = (md || '').replace(/\r\n/g, '\n').normalize('NFC').split('\n');
  for (let i = 0; i < dong.length - 1; i++) {
    if (!dong[i].trim().startsWith('|')) continue;
    const dau = tachO(dong[i]);
    if (dau[0] !== cotDau || !/^\|?\s*:?-{3,}/.test(dong[i + 1].trim())) continue;
    const hang = [];
    for (let j = i + 2; j < dong.length && dong[j].trim().startsWith('|'); j++) hang.push(tachO(dong[j]));
    return { dau, hang };
  }
  return null;
}

const daDien = o => o !== '' && o !== '...' && !/^\.\.\.$/.test(o);
export const hangDaDien = (h, soCot) => h.length >= soCot && h.slice(0, soCot).every(daDien);
const coLenh = o => /`[^`]+`/.test(o);

// ---------- in kết quả ----------
export class BaoCao {
  constructor(tieuDe) { this.tieuDe = tieuDe; this.muc = []; this.thongTin = []; }
  kiem(dat, ten, goiY = '') { this.muc.push({ dat: !!dat, ten, goiY }); return !!dat; }
  ghi(dong) { this.thongTin.push(dong); }
  in() {
    console.log(this.tieuDe);
    for (const m of this.muc) {
      console.log(`  ${m.dat ? 'Đạt     ' : 'Chưa đạt'}  ${m.ten}`);
      if (!m.dat && m.goiY) console.log(`            ${m.goiY}`);
    }
    const dat = this.muc.filter(m => m.dat).length;
    console.log(`Kết quả: ${dat}/${this.muc.length} mục đạt.`);
    if (this.thongTin.length) {
      console.log('Thông tin thêm (không tính vào số mục):');
      for (const d of this.thongTin) console.log(`  ${d}`);
    }
    return dat === this.muc.length ? 0 : 1;
  }
}

function khongGoiNgoai(repo, sha, bc) {
  const tep = cacTep(repo, sha);
  const pkg = tep.includes('package.json') ? docTep(repo, sha, 'package.json') : null;
  let phuThuoc = [];
  if (pkg) {
    try {
      const p = JSON.parse(pkg);
      phuThuoc = [...Object.keys(p.dependencies || {}), ...Object.keys(p.devDependencies || {})];
    } catch { phuThuoc = ['(package.json không đọc được)']; }
  }
  const coSan = new Set(builtinModules.flatMap(m => [m, `node:${m}`]));
  const ngoai = new Set();
  for (const t of tep.filter(t => /\.(c|m)?js$/.test(t))) {
    const ma = docTep(repo, sha, t) || '';
    for (const m of ma.matchAll(/(?:require\(\s*|from\s+|import\s*\(\s*)['"]([^'"]+)['"]/g)) {
      const ten = m[1];
      if (ten.startsWith('.') || ten.startsWith('/')) continue;
      if (!coSan.has(ten) && !coSan.has(ten.split('/')[0])) ngoai.add(ten);
    }
  }
  const coNodeModules = tep.some(t => t.startsWith('node_modules/'));
  bc.kiem(phuThuoc.length === 0 && ngoai.size === 0 && !coNodeModules,
    'Không dùng gói npm ngoài (package.json không có dependencies, mã chỉ require mô-đun có sẵn của Node)',
    `Thấy: ${[...phuThuoc, ...ngoai, ...(coNodeModules ? ['node_modules/'] : [])].join(', ')}.`);
}

function hopDongGiuNguyen(repo, sha, bc, ten) {
  const goc = binhThuong(fs.readFileSync(HOP_DONG_GOC, 'utf8'));
  return bc.kiem(binhThuong(docTep(repo, sha, 'HOP_DONG.md')) === goc, ten,
    'So với starter/mau_repo/HOP_DONG.md. Hợp đồng là của chị Linh, agent và bạn không sửa tệp này.');
}

function statusSach(repo, bc) {
  const st = git(repo, ['status', '--porcelain']).trim();
  return bc.kiem(st === '', '`git status` sạch: mọi thay đổi đã commit',
    `Còn: ${st.split('\n').slice(0, 5).join('; ')}`);
}

// ---------- kiểm repo lab ----------
export function kiemLab(repo, bc) {
  if (!bc.kiem(laRepo(repo), 'Thư mục là một repo git', `Không thấy repo git ở ${repo}.`)) return bc;
  const commit = cacCommit(repo);
  bc.kiem(commit.length >= 5, `Có ít nhất 5 commit (đang có ${commit.length})`, 'Một commit chuẩn bị và bốn commit "Lần 0" đến "Lần 3".');
  if (commit.length === 0) return bc;

  const dau = commit[0];
  const tepDau = cacTep(repo, dau.sha);
  bc.kiem(!tepDau.some(t => t.endsWith('.js')),
    'Commit đầu tiên có trước lần giao việc đầu: chưa có tệp .js nào',
    `Commit đầu "${dau.tieuDe}" đã có: ${tepDau.filter(t => t.endsWith('.js')).join(', ')}.`);
  bc.kiem(tepDau.includes('HOP_DONG.md') && tepDau.includes('NHAT_KY.md') && tepDau.includes('.gitignore'),
    'Commit đầu tiên có HOP_DONG.md, NHAT_KY.md, .gitignore', `Commit đầu có: ${tepDau.join(', ') || '(trống)'}.`);

  const viTri = {};
  commit.forEach((c, i) => {
    const m = /^l(?:ầ|a)n\s*([0-3])\b/i.exec(c.tieuDe);
    if (m && viTri[m[1]] === undefined) viTri[m[1]] = i;
  });
  const du = [0, 1, 2, 3].every(k => viTri[k] !== undefined);
  const dungThuTu = du && viTri[0] > 0 && viTri[0] < viTri[1] && viTri[1] < viTri[2] && viTri[2] < viTri[3];
  bc.kiem(dungThuTu, 'Có commit "Lần 0", "Lần 1", "Lần 2", "Lần 3" theo đúng thứ tự, sau commit đầu',
    `Thấy: ${[0, 1, 2, 3].map(k => `Lần ${k}: ${viTri[k] === undefined ? 'không có' : `commit thứ ${viTri[k] + 1}`}`).join('; ')}.`);
  bc.kiem(viTri[0] !== undefined && cacTep(repo, commit[viTri[0]].sha).includes('todo.js'), 'Commit "Lần 0" đã có todo.js ở thư mục gốc',
    viTri[0] === undefined ? 'Chưa có commit "Lần 0".' : 'Hợp đồng đòi tệp chạy chính là todo.js ở thư mục gốc.');

  statusSach(repo, bc);
  const head = commit[commit.length - 1].sha;
  hopDongGiuNguyen(repo, head, bc, 'HOP_DONG.md ở commit cuối giống bản phát');
  const tepHead = cacTep(repo, head);
  bc.kiem(!tepHead.includes('todos.json'), 'todos.json (dữ liệu) không nằm trong commit', 'Tệp dữ liệu phải nằm trong .gitignore.');
  khongGoiNgoai(repo, head, bc);

  const t = chayTest(repo, head, 3);
  for (const k of [0, 1, 2, 3]) {
    const [q, tong] = t.theoLan.get(k) || [0, SO_TEST[k]];
    bc.kiem(q === SO_TEST[k] && tong === SO_TEST[k], `Test lần ${k} ở commit cuối: ${q}/${SO_TEST[k]} qua`,
      `Chạy: node ../starter/kiem_thu/chay.js ${k}`);
  }

  const md = docTep(repo, head, 'NHAT_KY.md');
  if (!bc.kiem(md !== null, 'Có NHAT_KY.md ở commit cuối')) return bc;
  const bang = docBang(md, 'Lần giao việc');
  const hang = bang ? bang.hang.filter(h => hangDaDien(h, 4)) : [];
  bc.kiem(hang.length >= 4, `Bảng nhật ký có ít nhất 4 dòng đã điền (đang có ${hang.length})`,
    'Dòng còn ô "..." hoặc ô trống chưa được tính.');
  const lanCo = new Set(hang.map(h => (/[0-3]/.exec(h[0]) || [])[0]).filter(Boolean));
  bc.kiem([0, 1, 2, 3].every(k => lanCo.has(String(k))), 'Mỗi lần giao việc 0, 1, 2, 3 có ít nhất một dòng nhật ký',
    `Đang có các lần: ${[...lanCo].sort().join(', ') || '(không có)'}.`);
  const sai = hang.filter(h => !/^(giữ|sửa|quay lui)/i.test(h[3]));
  bc.kiem(hang.length > 0 && sai.length === 0, 'Cột "Xử lý" của mọi dòng bắt đầu bằng Giữ, Sửa hoặc Quay lui',
    hang.length === 0 ? 'Chưa có dòng nào đã điền.' : `Dòng chưa đúng: ${sai.map(h => h[3]).slice(0, 3).join(' | ')}`);
  const thieuLenh = hang.filter(h => !coLenh(h[2]));
  bc.kiem(hang.length > 0 && thieuLenh.length === 0, 'Cột "Bằng chứng" của mọi dòng có lệnh đã chạy (trong dấu backtick)',
    hang.length === 0 ? 'Chưa có dòng nào đã điền.' : `Dòng thiếu lệnh: lần ${thieuLenh.map(h => h[0]).slice(0, 4).join(', ')}.`);
  const coTest = new Set(hang.filter(h => /chay\.js/.test(h[2])).map(h => (/[0-3]/.exec(h[0]) || [])[0]));
  bc.kiem([0, 1, 2, 3].every(k => coTest.has(String(k))), 'Mỗi lần giao việc có ít nhất một bằng chứng là lần chạy bộ test (chay.js)',
    `Lần có bằng chứng test: ${[...coTest].filter(Boolean).sort().join(', ') || '(không có)'}.`);
  const soLieu = docBang(md, 'Lần');
  const hangSo = soLieu ? soLieu.hang.filter(h => hangDaDien(h, 6)) : [];
  bc.kiem(hangSo.length >= 4, `Bảng số liệu điền đủ 4 lần (đang có ${hangSo.length})`);

  for (let i = 1; i < commit.length; i++) {
    const doi = git(repo, ['diff', '--name-only', commit[i - 1].sha, commit[i].sha]).split('\n').filter(Boolean);
    bc.ghi(`${commit[i].sha.slice(0, 7)} "${commit[i].tieuDe}": ${doi.length} tệp đổi (${doi.join(', ')})`);
  }
  return bc;
}

// ---------- kiểm repo phản biện ----------
export const TIEU_DE_AGENT = 'Thêm lệnh delete và clear';
export const TIEU_DE_DA_DUYET = 'Lần 0 đến 2: add, list, done, rename, hạn (đã duyệt, 19/19 test)';

export function kiemPhanBien(repo, bc) {
  if (!bc.kiem(laRepo(repo), 'Thư mục là một repo git', `Không thấy repo git ở ${repo}. Dựng bằng: node tao_repo.js`)) return null;
  const commit = cacCommit(repo);
  const viTriAgent = commit.findIndex(c => c.tieuDe === TIEU_DE_AGENT);
  bc.kiem(viTriAgent === 2 && commit[0].tieuDe.startsWith('Chuẩn bị') && commit[1].tieuDe === TIEU_DE_DA_DUYET,
    'Ba commit đầu do tao_repo.js dựng còn nguyên', 'Không sửa lịch sử cũ; bản sửa nằm ở commit mới.');
  bc.kiem(viTriAgent !== -1 && commit.length > viTriAgent + 1, 'Có commit bản sửa sau commit của agent',
    'Sửa xong thì git add, git commit.');
  statusSach(repo, bc);
  const head = commit[commit.length - 1].sha;
  hopDongGiuNguyen(repo, head, bc, 'HOP_DONG.md giữ nguyên');
  khongGoiNgoai(repo, head, bc);
  const t = chayTest(repo, head, 3, [TEST_CLEAR]);
  bc.kiem(t.soTest === 28 && t.qua === 28, `Bộ test phản biện ở commit cuối: ${t.qua}/28 qua`, 'Chạy: node ../chay_test.js');

  const md = docTep(repo, head, 'NHAT_KY.md');
  if (!bc.kiem(md !== null, 'Có NHAT_KY.md trong commit cuối', 'Chép phan_bien_ma_ai/NHAT_KY.md vào todo-ai, điền rồi commit.')) return { commit, head, md: null, hang: [] };
  const bang = docBang(md, 'Đoạn mã (tệp, dòng)');
  const hang = bang ? bang.hang.filter(h => hangDaDien(h, 4)) : [];
  bc.kiem(hang.length >= 5, `Nhật ký có ít nhất 5 dòng đã điền (đang có ${hang.length})`);
  bc.kiem(hang.filter(h => /^giữ/i.test(h[1])).length >= 2, 'Có ít nhất 2 dòng "Giữ"');
  const sai = hang.filter(h => !/^(giữ|sửa|loại bỏ)/i.test(h[1]));
  bc.kiem(hang.length > 0 && sai.length === 0, 'Cột "Quyết định" của mọi dòng là Giữ, Sửa hoặc Loại bỏ',
    `Dòng chưa đúng: ${sai.map(h => h[1]).slice(0, 3).join(' | ')}`);
  bc.kiem(hang.length > 0 && hang.every(h => coLenh(h[3])), 'Cột "Bằng chứng" của mọi dòng có lệnh đã chạy (trong dấu backtick)');
  bc.kiem(!/Test (trước|sau) khi sửa[^\n]*\.\.\./.test(md.normalize('NFC')), 'Đã ghi số test trước và sau khi sửa');
  return { commit, head, md, hang };
}

// ---------- so sánh hai repo (Nâng cao) ----------
function soLieuRepo(repo) {
  const commit = cacCommit(repo);
  const dong = [];
  let truoc = commit[0];
  for (const k of [0, 1, 2, 3]) {
    const i = commit.findIndex(c => new RegExp(`^l(?:ầ|a)n\\s*${k}\\b`, 'i').test(c.tieuDe));
    if (i === -1) { dong.push({ k, thieu: true }); continue; }
    const c = commit[i];
    const doi = git(repo, ['diff', '--name-only', truoc.sha, c.sha]).split('\n').filter(Boolean);
    const t = chayTest(repo, c.sha, k);
    dong.push({ k, sha: c.sha.slice(0, 7), soCommit: i - commit.indexOf(truoc), doi, qua: t.qua, soTest: t.soTest });
    truoc = c;
  }
  return dong;
}

function soSanh(a, b) {
  console.log('Số liệu đo trên commit "Lần k" của mỗi repo (test lần 0 đến k chạy trên đúng commit đó).');
  console.log('Số chỗ hỏng và số lần quay lui lấy từ NHAT_KY.md của từng repo, máy không đếm thay được.');
  for (const repo of [a, b]) {
    console.log(`\n${repo}`);
    if (!laRepo(repo)) { console.log('  không phải repo git'); continue; }
    for (const d of soLieuRepo(repo)) {
      if (d.thieu) console.log(`  Lần ${d.k}: không thấy commit "Lần ${d.k}"`);
      else console.log(`  Lần ${d.k} (${d.sha}): ${d.doi.length} tệp đổi so với commit "Lần" trước, ${d.soCommit} commit, test ${d.qua}/${d.soTest}`);
    }
  }
  return 0;
}

// ---------- chạy ----------
const laChinh = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (laChinh) {
  const [a, b, c] = process.argv.slice(2);
  let ma;
  if (a === 'so-sanh' && b && c) ma = soSanh(path.resolve(b), path.resolve(c));
  else if (a === 'phan-bien' && b) {
    const bc = new BaoCao(`Kiểm bài phản biện mã AI - repo: ${path.resolve(b)}`);
    kiemPhanBien(path.resolve(b), bc);
    ma = bc.in();
  } else if (a && a !== 'so-sanh' && a !== 'phan-bien') {
    const repo = path.resolve(a === 'lab' ? b : a);
    const bc = new BaoCao(`Kiểm repo lab Session 02 - repo: ${repo}`);
    kiemLab(repo, bc);
    ma = bc.in();
  } else {
    console.log('Cách dùng: node kiem_tra.mjs <repo lab> | phan-bien <repo todo-ai> | so-sanh <repo 1> <repo 2>');
    ma = 2;
  }
  process.exit(ma);
}
