'use strict';

const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');

const DATA_FILE = path.join(__dirname, 'todos.json');

class AppError extends Error {}

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { nextId: 1, items: [] };
  }

  let raw;
  try {
    raw = fs.readFileSync(DATA_FILE, 'utf8');
  } catch (err) {
    throw new AppError(`Không đọc được tệp dữ liệu: ${err.message}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new AppError('Tệp dữ liệu todos.json không hợp lệ.');
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !Array.isArray(parsed.items) ||
    !Number.isInteger(parsed.nextId) ||
    parsed.nextId < 1
  ) {
    throw new AppError('Cấu trúc tệp dữ liệu todos.json không hợp lệ.');
  }

  return parsed;
}

function saveData(data) {
  const tempFile = path.join(__dirname, `todos.json.tmp.${process.pid}`);
  try {
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2) + '\n', 'utf8');
    fs.renameSync(tempFile, DATA_FILE);
  } catch (err) {
    if (fs.existsSync(tempFile)) {
      try {
        fs.unlinkSync(tempFile);
      } catch {
        // Ignore cleanup failure
      }
    }
    throw new AppError(`Không ghi được tệp dữ liệu: ${err.message}`);
  }
}

function parsePositiveId(value) {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    return null;
  }
  const num = Number(value);
  return Number.isSafeInteger(num) ? num : null;
}

function validateTitle(title) {
  if (typeof title !== 'string' || title.trim().length === 0) {
    throw new AppError('Tên việc không được rỗng.');
  }
  return title;
}

function parseValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return value;
}

function parseAddArgs(args) {
  const positional = [];
  let due = null;

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--due') {
      if (due !== null) {
        throw new AppError('Tham số --due bị lặp lại.');
      }
      if (i + 1 >= args.length) {
        throw new AppError('Thiếu ngày hạn sau --due.');
      }
      const parsedDue = parseValidDate(args[i + 1]);
      if (parsedDue === null) {
        throw new AppError(`Ngày hạn không hợp lệ (cần dạng YYYY-MM-DD): ${args[i + 1]}`);
      }
      due = parsedDue;
      i += 1;
    } else {
      positional.push(arg);
    }
  }

  if (positional.length === 0) {
    throw new AppError('Thiếu tên việc cần thêm.');
  }
  if (positional.length > 1) {
    throw new AppError('Lệnh add chỉ nhận một tên việc và tùy chọn --due <YYYY-MM-DD>.');
  }

  return { title: validateTitle(positional[0]), due };
}

function loadAndFindTodo(rawId) {
  const id = parsePositiveId(rawId);
  if (id === null) {
    throw new AppError(`Số việc không hợp lệ: ${rawId}`);
  }

  const data = loadData();
  const item = data.items.find((todo) => todo.id === id);
  if (!item) {
    throw new AppError(`Không tìm thấy việc #${id}.`);
  }

  return { data, item };
}

function handleAdd(args) {
  const { title, due } = parseAddArgs(args);

  const data = loadData();
  const maxExistingId = data.items.reduce((max, item) => Math.max(max, item.id), 0);
  const id = Math.max(data.nextId, maxExistingId + 1);

  const item = { id, title, done: false };
  if (due !== null) {
    item.due = due;
  }

  data.items.push(item);
  data.nextId = id + 1;

  saveData(data);
  console.log(`Đã thêm #${id}: ${title}`);
}

function handleList(args) {
  if (args.length > 0) {
    throw new AppError('Lệnh list không nhận thêm tham số.');
  }

  const data = loadData();
  if (data.items.length === 0) {
    console.log('Chưa có việc nào.');
    return;
  }

  const sorted = [...data.items].sort((a, b) => a.id - b.id);
  for (const item of sorted) {
    const mark = item.done ? 'x' : ' ';
    const dueSuffix = item.due ? ` (hạn ${item.due})` : '';
    console.log(`#${item.id} [${mark}] ${item.title}${dueSuffix}`);
  }
}

function handleDone(args) {
  if (args.length === 0) {
    throw new AppError('Thiếu số của việc cần đánh dấu xong.');
  }
  if (args.length > 1) {
    throw new AppError('Lệnh done chỉ nhận một tham số là số của việc.');
  }

  const { data, item } = loadAndFindTodo(args[0]);

  item.done = true;
  saveData(data);
  console.log(`Đã xong #${item.id}: ${item.title}`);
}

function handleRename(args) {
  if (args.length === 0) {
    throw new AppError('Thiếu số của việc cần đổi tên.');
  }
  if (args.length === 1) {
    throw new AppError('Thiếu tên mới cho công việc.');
  }
  if (args.length > 2) {
    throw new AppError('Lệnh rename chỉ nhận hai tham số: <số> và "<tên mới>".');
  }

  const newTitle = validateTitle(args[1]);
  const { data, item } = loadAndFindTodo(args[0]);

  item.title = newTitle;
  saveData(data);
  console.log(`Đã đổi tên #${item.id}: ${item.title}`);
}

function askConfirmation(promptText) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    let answered = false;
    rl.question(promptText, (answer) => {
      answered = true;
      rl.close();
      resolve(answer);
    });
    rl.on('close', () => {
      if (!answered) {
        resolve('');
      }
    });
  });
}

async function handleDelete(args) {
  if (args.length === 0) {
    throw new AppError('Thiếu số của việc cần xóa.');
  }
  if (args.length > 1) {
    throw new AppError('Lệnh delete chỉ nhận một tham số là số của việc.');
  }

  const { data, item } = loadAndFindTodo(args[0]);

  if (process.stdin.isTTY) {
    const answer = await askConfirmation(`Bạn có chắc muốn xóa #${item.id}: ${item.title}? (y/N): `);
    const normalized = answer.trim().toLowerCase();

    if (normalized !== 'y' && normalized !== 'yes' && normalized !== 'có') {
      console.log('Đã hủy xóa.');
      return;
    }
  }

  data.items = data.items.filter((todo) => todo.id !== item.id);
  saveData(data);
  console.log(`Đã xóa #${item.id}: ${item.title}`);
}

async function main() {
  const [command, ...args] = process.argv.slice(2);

  if (!command) {
    throw new AppError('Thiếu lệnh. Dùng: add, list, done, rename hoặc delete.');
  }

  switch (command) {
    case 'add':
      handleAdd(args);
      break;
    case 'list':
      handleList(args);
      break;
    case 'done':
      handleDone(args);
      break;
    case 'rename':
      handleRename(args);
      break;
    case 'delete':
      await handleDelete(args);
      break;
    default:
      throw new AppError(`Lệnh không hợp lệ: ${command}`);
  }
}

(async () => {
  try {
    await main();
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    const singleLine = reason.replace(/[\r\n]+/g, ' ').trim() || 'Đã xảy ra lỗi.';
    console.error(singleLine);
    process.exit(1);
  }
})();
