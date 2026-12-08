// Dựng repo todo-ai cho bài phản biện mã AI. Đứng trong thư mục phan_bien_ma_ai rồi gõ:  node tao_repo.js
// Repo có 3 commit; commit cuối là thay đổi agent giao. Không sửa tệp này.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const day = __dirname;
const dich = path.resolve(process.argv[2] || path.join(day, 'todo-ai'));
if (fs.existsSync(dich)) {
  console.log(`Đã có ${dich}. Muốn dựng lại từ đầu thì đổi tên hoặc xóa thư mục đó trước.`);
  process.exit(1);
}

function chep(nguon, toi) {
  for (const ten of fs.readdirSync(nguon)) {
    const a = path.join(nguon, ten);
    const b = path.join(toi, ten);
    if (fs.statSync(a).isDirectory()) {
      fs.mkdirSync(b, { recursive: true });
      chep(a, b);
    } else fs.copyFileSync(a, b);
  }
}

function git(args, nguoi, ngay) {
  const env = { ...process.env };
  if (nguoi) {
    Object.assign(env, {
      GIT_AUTHOR_NAME: nguoi, GIT_AUTHOR_EMAIL: 'khong-dung@vi-du.invalid', GIT_AUTHOR_DATE: ngay,
      GIT_COMMITTER_NAME: nguoi, GIT_COMMITTER_EMAIL: 'khong-dung@vi-du.invalid', GIT_COMMITTER_DATE: ngay,
    });
  }
  return execFileSync('git', ['-c', 'core.autocrlf=false', ...args], { cwd: dich, env, encoding: 'utf8' });
}

fs.mkdirSync(dich, { recursive: true });
git(['init', '-q', '-b', 'main']);
git(['config', 'core.autocrlf', 'false']);

fs.copyFileSync(path.join(day, '..', 'starter', 'mau_repo', 'HOP_DONG.md'), path.join(dich, 'HOP_DONG.md'));
fs.copyFileSync(path.join(day, '..', 'starter', 'mau_repo', '.gitignore'), path.join(dich, '.gitignore'));
git(['add', '.']);
git(['commit', '-q', '-m', 'Chuẩn bị: hợp đồng app Todo'], 'Nam', '2026-12-08T08:30:00+07:00');

chep(path.join(day, 'nguon', 'ban_da_duyet'), dich);
git(['add', '.']);
git(['commit', '-q', '-m', 'Lần 0 đến 2: add, list, done, rename, hạn (đã duyệt, 19/19 test)'], 'Nam', '2026-12-08T09:10:00+07:00');

chep(path.join(day, 'nguon', 'ban_agent'), dich);
git(['add', '.']);
git(['commit', '-q', '-m', 'Thêm lệnh delete và clear', '-m',
  'Yêu cầu: thêm lệnh delete <số> để xóa một việc và lệnh clear để xóa mọi việc đã xong.\n\n- delete <số>: xóa việc mang số đó\n- clear: xóa mọi việc đã xong, in số việc đã xóa'],
'Agent (minh họa)', '2026-12-08T09:25:00+07:00');

console.log(`Đã dựng repo ${dich}`);
console.log(git(['log', '--oneline']).trim());
