// Chạy bộ test của lab trên app của bạn. Không sửa tệp này.
//
//   node ../starter/kiem_thu/chay.js 0     test lần 0 (app theo HOP_DONG.md)
//   node ../starter/kiem_thu/chay.js 2     test lần 0, 1 và 2
//   node ../starter/kiem_thu/chay.js       test cả bốn lần (như gõ 3)
//
// Mặc định test thư mục đang đứng. Test thư mục khác: ghi đường dẫn sau số lần,
// ví dụ  node chay.js 3 D:/aidd-s02/todo-vibe
const path = require('node:path');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const doiSo = process.argv.slice(2);
let toi = 3;
if (doiSo.length && /^[0-3]$/.test(doiSo[0])) toi = Number(doiSo.shift());
else if (doiSo.length && /^\d+$/.test(doiSo[0])) {
  console.log(`Không hiểu "${doiSo[0]}". Sau chay.js ghi một trong: 0, 1, 2, 3.`);
  process.exit(2);
}
const app = path.resolve(doiSo[0] || process.cwd());
const thuMucTest = __dirname;
const cacTep = [];
for (let i = 0; i <= toi; i++) cacTep.push(path.join(thuMucTest, `lan${i}.test.js`));
for (const them of (process.env.TODO_TEST_THEM || '').split(path.delimiter).filter(Boolean)) cacTep.push(path.resolve(them));

console.log(`Bộ test lab Session 02, lần 0${toi > 0 ? ` đến ${toi}` : ''}; thư mục app: ${app}`);
if (!fs.existsSync(path.join(app, 'todo.js'))) {
  console.log('Chưa có todo.js trong thư mục này: mọi test sẽ chưa qua. Kiểm lại thư mục đang đứng (lệnh pwd).');
}
const kq = spawnSync(process.execPath, [
  '--test', '--test-concurrency=1',
  `--test-reporter=${pathToFileURL(path.join(thuMucTest, 'bao_cao.mjs')).href}`,
  ...cacTep,
], { env: { ...process.env, TODO_APP_DIR: app }, stdio: 'inherit' });
process.exit(kq.status === null ? 1 : kq.status);
