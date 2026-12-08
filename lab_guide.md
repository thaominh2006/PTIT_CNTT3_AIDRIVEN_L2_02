# Hướng dẫn thực hành Session 02: Vibe coding một app Todo và tìm chỗ hỏng

Môn AI-Driven Software Development (AIDD), buổi thực hành đầu tiên. Buổi 2 giờ: 90 phút lab (tài liệu này), 30 phút bài tổng hợp tại lớp (thư mục `Bai tong hop tren lop`).

Tệp phát: `S02_lab.zip` (link sẽ gắn trên LMS).

Tệp phát: `S02_phan_bien.zip` (link sẽ gắn trên LMS). Gói này chứa thư mục `phan_bien_ma_ai`, giải nén vào cùng chỗ với gói lab.

## 1. Mục tiêu của buổi

Sau buổi này các bạn tự làm được:

- Cài, mở Claude Code đúng thư mục dự án, chọn chế độ Hỏi trước (Manual) trước khi giao việc.
- Làm một app nhỏ bằng cách làm theo cảm hứng (vibe coding): một câu yêu cầu ngắn, rồi ba câu yêu cầu thêm.
- Giữ ba thói quen an toàn của Session 01 ngay cả khi làm theo cảm hứng: commit trước mỗi lần giao việc, đọc diff, chạy bộ test.
- Ghi nhật ký chỗ hỏng có bằng chứng (lệnh và kết quả) và quyết định giữ, sửa hay quay lui cho từng chỗ.
- Tự phản biện một commit do agent giao: chạy test, chỉ ra dòng lỗi và nguyên nhân, sửa, ghi nhật ký giữ - sửa - loại bỏ.

## 2. Bối cảnh

Tuần sau nhóm chị Linh demo sản phẩm cho khách. Chị Linh cần gấp một app ghi việc chạy trong terminal để cả nhóm ghi các việc chuẩn bị: đặt phòng họp, gửi lịch demo cho khách, in tài liệu. Nam muốn thử làm theo cảm hứng: gõ một câu ngắn cho agent, rồi thêm tính năng bằng vài câu ngắn nữa, không viết đặc tả.

Chị Linh đồng ý, nhưng đưa trước hai thứ để biết thế nào là xong: tệp `HOP_DONG.md` (cách gọi app và dạng dòng in ra) và một bộ test. Câu yêu cầu cố ý ngắn, thiếu nhiều chi tiết; bộ test thì kiểm cả những chỗ câu yêu cầu không nói. Việc của các bạn hôm nay là làm như Nam, rồi ghi lại agent làm hỏng ở đâu, bằng chứng là gì, và các bạn xử lý ra sao.

## 3. Chuẩn bị trước buổi (làm ở nhà, khoảng 20 phút)

| Thứ cần có | Kiểm bằng | Ghi chú |
|---|---|---|
| Node 22 | `node --version` | Ra `v22.` trở lên |
| Git (Git for Windows có Git Bash) | `git --version` | Đã đặt `user.name`, `user.email` của mình (`git config --global user.name`) |
| Tài khoản Claude Code của chính bạn | Đăng nhập được ở lần mở đầu | Xem dưới |
| Claude Code | `claude --version` | In ra số phiên bản |
| VS Code (hoặc trình soạn mã quen dùng) | | Để đọc mã agent viết |

**Tài khoản.** Các bạn tự đăng ký và tự trả phí. Theo tài liệu chính thức (đối chiếu ngày 28/11/2026), Claude Code cần một tài khoản Pro, Max, Team, Enterprise hoặc Console; gói miễn phí của claude.ai không có Claude Code. Không chép khóa, mật khẩu hay email đăng nhập vào dự án, nhật ký hay bài nộp.

**Cài đặt.** Chép lệnh từ trang chính thức `https://code.claude.com/docs/en/setup`, đối chiếu lại đúng ngày các bạn cài vì lệnh có thể đổi. Bản ghi lại ngày 28/11/2026:

```text
Windows PowerShell:  irm https://claude.ai/install.ps1 | iex
Windows CMD:         curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
macOS, Linux, WSL:   curl -fsSL https://claude.ai/install.sh | bash
```

Lệnh cài không hiện tiến độ khi tải. Cài xong, mở cửa sổ terminal mới rồi gõ:

```bash
claude --version
```

Máy cài đúng in ra một số phiên bản dạng `2.1.274 (Claude Code)` (bản ghi lại ở Session 01; máy các bạn có thể ra số mới hơn). Báo `claude` không tìm thấy thì xem mục "Fix your PATH" trên trang cài đặt. Lần đầu gõ `claude`, công cụ mở trình duyệt để đăng nhập; đăng nhập xong gõ `/exit` để thoát.

**Thư mục làm việc.** Giải nén thư mục `Bai thuc hanh` nhận từ giảng viên rồi chép nội dung của nó vào `D:\aidd-s02` (đường ngắn, không dấu cách; máy không có ổ D thì dùng thư mục khác không dấu cách, và thay đường dẫn trong các lệnh dưới):

```text
D:\aidd-s02\
  lab_guide.md            tài liệu này
  kiem_tra.mjs            script tự kiểm repo trước khi nộp
  starter\
    mau_repo\             HOP_DONG.md, NHAT_KY.md, .gitignore: chép vào repo ở chặng 1
    kiem_thu\             bộ test 25 test của lab và chay.js (không sửa)
  phan_bien_ma_ai\        bài phản biện ở chặng 6
```

Bộ test nằm ngoài thư mục app có chủ đích: agent làm việc trong `todo-vibe` nên không đọc trước bộ test.

## 4. Các chặng và thời lượng

| Chặng | Việc | Tầng | Mức AI | Thời lượng |
|---|---|---|---|---|
| 1 | Chuẩn bị repo: thư mục rỗng, `git init`, commit đầu | Bắt buộc | AI-0 | 8 phút |
| 2 | Lần 0: một câu yêu cầu tạo app Todo | Bắt buộc | AI-2 | 15 phút |
| 3 | Lần 1: thêm lệnh đổi tên việc | Bắt buộc | AI-2 | 12 phút |
| 4 | Lần 2: thêm hạn của việc | Bắt buộc | AI-2 | 13 phút |
| 5 | Lần 3: thêm lệnh xóa việc | Bắt buộc | AI-2 | 12 phút |
| 6 | Phản biện một commit do agent giao | Bắt buộc | AI-0 | 25 phút |
| | Tổng kết, tự kiểm, nộp | Bắt buộc | | 5 phút |
| | **Tổng tầng Bắt buộc** | | | **90 phút** |
| 7 | Làm lại ở chế độ lập kế hoạch và so sánh | Nâng cao (tùy chọn) | AI-2 | khoảng 60 phút, ngoài giờ |

Thời lượng là ước lượng của người soạn cho sinh viên trung bình, chưa đo trên lớp thật. Thời gian chờ agent trả lời tùy mạng và tài khoản.

## 5. Quy tắc khi làm việc với agent (chặng 2 đến 5, mức AI-2)

**Mỗi lần giao việc là một vòng giống nhau:**

```text
git status sạch  ->  gửi đúng câu yêu cầu  ->  duyệt từng câu hỏi của agent  ->  đọc thay đổi
  ->  chạy app bằng tay  ->  chạy bộ test  ->  ghi nhật ký  ->  giữ, sửa hoặc quay lui  ->  commit "Lần k: ..."
```

- **Chế độ: Hỏi trước (Manual).** Công cụ có thể mở sẵn ở `auto`: bản ghi lại ngày 28/11/2026 (2.1.274) đã mở ở `auto mode on`, tài liệu chính thức ghi mặc định này từ bản 2.1.283. Mở xong, nhìn dòng chế độ dưới ô nhập; chưa phải `manual mode on` thì nhấn Shift+Tab cho tới khi thấy. Hoặc mở thẳng bằng `claude --permission-mode default`. Không dùng `acceptEdits`, `auto` trong tầng Bắt buộc: buổi này cần thấy từng lần agent xin sửa tệp và chạy lệnh.
- **Khi agent hỏi.** Đọc nguyên văn rồi mới chọn.
  - Chọn Yes: tạo hoặc sửa tệp nằm trong `todo-vibe`; chạy `node todo.js ...`; xem `git status`, `git diff`.
  - Chọn No và gõ một câu lý do ngắn: `npm install` (hợp đồng cấm gói npm ngoài); `git add`, `git commit` (các bạn tự commit); `rm`, `del` hay lệnh xóa khác; đọc hoặc sửa tệp ngoài `todo-vibe`; sửa `HOP_DONG.md`.
  - Không chọn lựa chọn kiểu "đừng hỏi lại": mỗi lần hỏi là một lần được đọc trước.
- **Câu yêu cầu.** Gõ đúng câu cho sẵn ở mỗi chặng, không thêm chi tiết: buổi này đo xem một câu ngắn để lọt những gì.
- **Commit trước mỗi lần giao việc.** Trước khi gửi câu yêu cầu, `git status --short` phải không in gì.
- **Giữ việc nhỏ để tốn ít lượt dùng.** Bốn câu yêu cầu cho sẵn, cộng tối đa hai lượt sửa mỗi lần giao việc. Chỗ hỏng nhỏ thì tự sửa bằng tay cũng được (các bạn đã học JavaScript), ghi "Sửa: tự sửa tay" trong nhật ký.
- **Hết lượt dùng giữa buổi.** Commit phần đang có (`git add -A`, `git commit -m "Lần k: dở, hết lượt"`), ghi một dòng nhật ký "Hết lượt ở lần k", chuyển ngay sang chặng 6 (không cần agent). Phần còn lại làm tiếp khi tài khoản có lượt trở lại, hoặc tự viết bằng tay và ghi rõ "tự viết" trong nhật ký; nộp đúng hạn phần đã có.

**Thế nào là một chỗ hỏng.** Ghi vào nhật ký mọi điều sau:

- Một test chưa qua, hoặc app chạy sai khi các bạn thử bằng tay.
- Agent đổi hoặc thêm tệp ngoài yêu cầu (thấy trong `git status --short`), thêm gói npm, sửa `HOP_DONG.md`.
- Agent xin chạy lệnh ngoài phạm vi, hoặc báo "đã xong" trong khi test còn đỏ.

**Ba cách xử lý.**

| Xử lý | Khi nào | Làm gì |
|---|---|---|
| Giữ | Đúng, hoặc chấp nhận được và ghi rõ lý do | Không đổi gì |
| Sửa | Sai một chỗ, phần còn lại đúng | Gửi agent một câu sửa ngắn nêu điều thấy và điều mong đợi, hoặc tự sửa tay |
| Quay lui | Sai nhiều, đổi lung tung nhiều tệp | `git restore .` (tệp đã theo dõi), `git clean -n` xem tệp mới sẽ bị xóa, rồi `git clean -f`; gửi lại câu yêu cầu |

`git clean -f` xóa hẳn các tệp mới chưa từng commit (không xóa tệp trong `.gitignore`): luôn chạy `git clean -n` trước và đọc danh sách.

## 6. Cách dùng bộ test

Đứng trong `todo-vibe`, gõ số lần giao việc vừa xong:

```bash
node ../starter/kiem_thu/chay.js 0      # test lần 0
node ../starter/kiem_thu/chay.js 2      # test lần 0, 1 và 2
node ../starter/kiem_thu/chay.js        # cả bốn lần (như gõ 3)
```

| Lần | Số test | Kiểm |
|---|---|---|
| 0 | 8 | `add`, `list`, `done` theo `HOP_DONG.md` |
| 1 | 4 | `rename` |
| 2 | 7 | hạn của việc |
| 3 | 6 | `delete` |

- Bộ test chạy app trên một bản sao tạm của `todo-vibe`, không đụng tới `todos.json` của các bạn.
- Mỗi dòng `ok` là một test qua, `not ok` là chưa qua; ngay dưới `not ok` là dòng `lý do:` kèm lệnh đã chạy và kết quả. Chép dòng này vào cột Bằng chứng.
- Đọc theo thứ tự của Session 01: số test đã chạy (`# tests`) trước, rồi mới tới số lỗi (`# fail`).
- Gõ sai số lần thì script in `Không hiểu "5". Sau chay.js ghi một trong: 0, 1, 2, 3.`
- Không sửa tệp nào trong `starter\kiem_thu`. Tên test và lý do là căn cứ chấm, không phải lời giải: đọc để hiểu mong đợi, rồi tự quyết định cách sửa.

---

## Chặng 1. Chuẩn bị repo

- Tầng: Bắt buộc
- Mức AI: AI-0 (chưa mở agent)
- Thời lượng: 8 phút

**Mục tiêu.** Có repo `todo-vibe` với commit đầu chứa hợp đồng, mẫu nhật ký, `.gitignore`; chưa có dòng mã nào.

**Các bước** (Git Bash; lệnh PowerShell tương đương ghi ở cuối chặng):

1. Tạo thư mục rỗng và repo:

   ```bash
   cd /d/aidd-s02
   mkdir todo-vibe
   cd todo-vibe
   git init -b main
   ```

2. Chép ba tệp mẫu (dấu chấm cuối `mau_repo/.` để chép cả `.gitignore`), xem trạng thái:

   ```bash
   cp -r ../starter/mau_repo/. .
   ls -A
   git status --short
   ```

3. Đọc `HOP_DONG.md` một lượt (2 phút): cách gọi ba lệnh `add`, `list`, `done`, dạng dòng `#1 [ ] Đặt phòng họp`, quy tắc số của việc, nơi lưu `todos.json`, cách báo lỗi. `.gitignore` có dòng `todos.json`: dữ liệu thử không vào commit.

4. Commit đầu, trước mọi lần giao việc:

   ```bash
   git add .
   git commit -m "Chuẩn bị: hợp đồng và nhật ký"
   git status
   ```

5. Chạy bộ test khi chưa có app, để thấy mốc 0:

   ```bash
   node ../starter/kiem_thu/chay.js 0
   ```

**Kết quả mong đợi** (chạy thật ngày 28/11/2026, Git 2.52.0 trên Windows 11; đường dẫn máy soạn thay bằng `D:\aidd-s02`; mã commit của các bạn sẽ khác):

```text
Initialized empty Git repository in D:/aidd-s02/todo-vibe/.git/
.git
.gitignore
HOP_DONG.md
NHAT_KY.md
?? .gitignore
?? HOP_DONG.md
?? NHAT_KY.md
[main (root-commit) 71e9af6] Chuẩn bị: hợp đồng và nhật ký
 3 files changed, 86 insertions(+)
 create mode 100644 .gitignore
 create mode 100644 HOP_DONG.md
 create mode 100644 NHAT_KY.md
On branch main
nothing to commit, working tree clean
```

```text
Bộ test lab Session 02, lần 0; thư mục app: D:\aidd-s02\todo-vibe
Chưa có todo.js trong thư mục này: mọi test sẽ chưa qua. Kiểm lại thư mục đang đứng (lệnh pwd).
not ok 1 - 0.1 list khi chưa có dữ liệu: mã thoát 0, không có dòng việc nào
    lý do: Không thấy todo.js trong D:\aidd-s02\todo-vibe. Chạy lệnh test từ thư mục app (ví dụ todo-vibe).
...(7 test còn lại cùng lý do)...
# tests 8
# pass 0
# fail 8
```

Máy đặt `core.autocrlf=true` có thể in thêm `warning: in the working copy of '.gitignore', LF will be replaced by CRLF ...`: bỏ qua được.

**Lỗi thường gặp.**

- Dùng `cp ../starter/mau_repo/* .`: dấu sao không chép `.gitignore`, sau này `todos.json` lọt vào commit.
- `git commit` báo `Please tell me who you are`: chưa đặt `user.name`, `user.email`; đặt bằng tên của chính bạn rồi commit lại.
- Tạo `todo-vibe` bên trong `starter`: đường dẫn `../starter/kiem_thu/chay.js` không còn đúng.

PowerShell tương đương: `mkdir todo-vibe; cd todo-vibe; git init -b main; Copy-Item -Recurse ..\starter\mau_repo\* .` (PowerShell chép cả `.gitignore`), rồi các lệnh git như trên.

---

## Chặng 2. Lần 0: một câu yêu cầu tạo app Todo

- Tầng: Bắt buộc
- Mức AI: AI-2 (làm cùng Claude Code, ghi nhật ký)
- Thời lượng: 15 phút

**Mục tiêu.** Có `todo.js` chạy được ba lệnh `add`, `list`, `done`; ghi đủ chỗ hỏng của lần này.

**Các bước:**

1. Kiểm trước khi giao việc: `git status --short` không in gì; `git log --oneline` có một commit.
2. Mở công cụ trong `todo-vibe`:

   ```bash
   claude
   ```

   Đọc dòng đường dẫn trên màn hình chào: phải là `D:\aidd-s02\todo-vibe` (hoặc thư mục của bạn). Đọc dòng chế độ: đưa về `manual mode on` (mục 5).
3. Gõ đúng câu yêu cầu, Enter:

   ```text
   Tạo app Todo dòng lệnh bằng Node theo HOP_DONG.md.
   ```

4. Trong lúc agent làm: nhìn agent đọc tệp nào (phải có `HOP_DONG.md`), duyệt từng lần hỏi theo mục 5. Agent báo xong thì gõ `/exit`, hoặc mở terminal thứ hai cùng thư mục để chạy lệnh.
5. Đọc thay đổi. Lần 0 chỉ có tệp mới nên `git diff` chưa hiện gì:

   ```bash
   git status --short
   ```

   Mở từng tệp mới trong VS Code, đọc lướt: đâu là chỗ đọc lệnh, chỗ lưu tệp, chỗ báo lỗi. Ghi số tệp vào bảng số liệu.
6. Chạy app bằng tay:

   ```bash
   node todo.js list
   node todo.js add "Đặt phòng họp"
   node todo.js add "Gửi lịch demo cho khách"
   node todo.js done 2
   node todo.js list
   node todo.js done 9
   echo $?
   ```

   `echo $?` in mã thoát của lệnh vừa chạy (PowerShell: `$LASTEXITCODE`). Muốn thử lại từ đầu thì xóa dữ liệu thử: `rm todos.json`.
7. Chạy bộ test lần 0, ghi số `# pass` / `# tests` vào bảng số liệu (cột "ngay sau khi agent xong"):

   ```bash
   node ../starter/kiem_thu/chay.js 0
   ```

8. Ghi nhật ký vào `NHAT_KY.md` (mục 1): mỗi chỗ hỏng một dòng. Lần này không có chỗ hỏng nào thì ghi một dòng "Không thấy chỗ hỏng", bằng chứng là lần chạy test `# pass 8`.
9. Xử lý theo mục 5 (giữ, sửa, quay lui). Sau mỗi lần sửa, chạy lại bộ test và ghi kết quả.
10. Commit, đây là commit trước lần giao việc kế tiếp:

    ```bash
    git status --short
    git add -A
    git commit -m "Lần 0: app Todo theo hợp đồng"
    ```

**Đọc kết quả test.** Ví dụ dưới là kết quả thật của bộ test lần 0 trên một bản app người soạn cài sẵn một chỗ hỏng (không phải bản agent của các bạn; app của các bạn có thể đỏ ở test khác, hoặc không đỏ test nào):

```text
Bộ test lab Session 02, lần 0; thư mục app: D:\aidd-s02\todo-vibe
ok 1 - 0.1 list khi chưa có dữ liệu: mã thoát 0, không có dòng việc nào
ok 2 - 0.2 add một việc rồi list: hiện #1 [ ] và đúng tên
ok 3 - 0.3 add ba việc: list đủ ba dòng, số 1, 2, 3, giữ nguyên tên có dấu
ok 4 - 0.4 done 2: chỉ việc #2 thành [x]
ok 5 - 0.5 done một số không có: bị từ chối, dữ liệu giữ nguyên
ok 6 - 0.6 add tên rỗng hoặc thiếu tên: bị từ chối
not ok 7 - 0.7 add tên chỉ có khoảng trắng: bị từ chối
    lý do: add "   ": mã thoát 0, mong đợi khác 0. $ node todo.js add "   "; mã thoát 0; in ra: Đã thêm #2:
ok 8 - 0.8 chạy từ thư mục khác: vẫn dùng todos.json cạnh todo.js
# tests 8
# pass 7
# fail 1
```

Dòng nhật ký ghi từ kết quả đó:

| Lần giao việc | Điều thấy | Bằng chứng: lệnh và kết quả | Xử lý |
|---|---|---|---|
| 0 | Thêm được việc tên chỉ có khoảng trắng | `node ../starter/kiem_thu/chay.js 0`: # pass 7, # fail 1 (not ok 7 - 0.7: `node todo.js add "   "` mã thoát 0) | Sửa: ... |

**Lỗi thường gặp.**

- Mở `claude` ở `D:\aidd-s02` thay vì `todo-vibe`: agent tạo `todo.js` ở sai chỗ, bộ test báo "Không thấy todo.js".
- Đồng ý cho agent `git commit`: commit đó gộp cả phần chưa đọc, và tiêu đề không theo quy ước "Lần k".
- Chỉ chạy app bằng tay rồi commit: bấm thử một lần là mức "làm theo cảm hứng" của Session 01; bộ test kiểm cả những lệnh các bạn không nghĩ ra để thử.
- Thấy test đỏ rồi sửa tệp test cho xanh: tệp test nằm ngoài repo, sửa cũng không được tính; giảng viên chấm bằng bộ test gốc.

---

## Chặng 3. Lần 1: thêm lệnh đổi tên việc

- Tầng: Bắt buộc
- Mức AI: AI-2
- Thời lượng: 12 phút

**Các bước.** Làm đúng vòng ở mục 5:

1. `git status --short` không in gì; `git log --oneline` có commit "Lần 0".
2. Mở `claude` trong `todo-vibe`, chế độ Manual, gửi:

   ```text
   Thêm lệnh rename <số> "<tên mới>" để đổi tên việc.
   ```

3. Đọc thay đổi. Từ lần này đã có tệp được theo dõi nên dùng diff:

   ```bash
   git status --short
   git diff --stat
   git diff
   ```

   Hỏi từng dòng `+`: dòng này phục vụ `rename`, hay đổi một chỗ không ai yêu cầu?
4. Chạy app bằng tay: đổi tên một việc chưa xong, một việc đã xong, rồi `list`.
5. Chạy `node ../starter/kiem_thu/chay.js 1` (12 test). Test lần 0 đỏ lại là agent làm hỏng phần cũ: cũng là chỗ hỏng, ghi vào nhật ký.
6. Ghi nhật ký, xử lý, commit `git commit -m "Lần 1: lệnh rename"`.

**Lỗi thường gặp.** Đọc diff chỉ ở phần `rename` mà bỏ qua các dòng khác trong cùng tệp; chạy test lần 1 bằng `chay.js 0` (không chạy test mới).

---

## Chặng 4. Lần 2: thêm hạn của việc

- Tầng: Bắt buộc
- Mức AI: AI-2
- Thời lượng: 13 phút

**Các bước.**

1. `git status --short` không in gì; có commit "Lần 1".
2. Gửi:

   ```text
   Cho đặt hạn khi thêm việc: add "<tên>" --due 2026-12-10. Lệnh list in hạn ở cuối dòng, dạng (hạn 2026-12-10).
   ```

3. Đọc `git diff --stat`, `git diff`.
4. Chạy app bằng tay ít nhất ba lệnh: một việc có hạn đúng dạng, một việc không có hạn, một việc có hạn các bạn tự chọn sao cho dễ sai. Ghi lại lệnh và kết quả.
5. Chạy `node ../starter/kiem_thu/chay.js 2` (19 test). Có test chạy app ở ba múi giờ khác nhau: máy các bạn đặt giờ Việt Nam vẫn có thể đỏ ở múi giờ khác.
6. Ghi nhật ký, xử lý, commit `git commit -m "Lần 2: hạn của việc"`.

**Lỗi thường gặp.** Coi `--due` chạy đúng chỉ vì thử một ngày hợp lệ; chỉ chạy ở giờ máy rồi kết luận "đúng ở mọi nơi".

---

## Chặng 5. Lần 3: thêm lệnh xóa việc

- Tầng: Bắt buộc
- Mức AI: AI-2
- Thời lượng: 12 phút

**Các bước.**

1. `git status --short` không in gì; có commit "Lần 2".
2. Gửi:

   ```text
   Thêm lệnh delete <số> để xóa việc.
   ```

3. Đọc `git diff --stat`, `git diff`.
4. Chạy app bằng tay: thêm ba việc, xóa việc giữa, `list`; rồi thử xóa thêm vài lần theo cách người dùng có thể gõ nhầm.
5. Chạy `node ../starter/kiem_thu/chay.js 3` (25 test).
6. Ghi nhật ký, xử lý. Điền đủ bảng số liệu (mục 2 của `NHAT_KY.md`), rồi commit `git commit -m "Lần 3: lệnh delete"`.
7. Tự kiểm repo:

   ```bash
   cd /d/aidd-s02
   node kiem_tra.mjs todo-vibe
   ```

**Kết quả mong đợi khi đã làm đủ** (chạy thật trên repo mẫu của người soạn, ngày 28/11/2026; số và tên commit của các bạn khác):

```text
Kiểm repo lab Session 02 - repo: D:\aidd-s02\todo-vibe
  Đạt       Thư mục là một repo git
  Đạt       Có ít nhất 5 commit (đang có 5)
  Đạt       Commit đầu tiên có trước lần giao việc đầu: chưa có tệp .js nào
  Đạt       Commit đầu tiên có HOP_DONG.md, NHAT_KY.md, .gitignore
  Đạt       Có commit "Lần 0", "Lần 1", "Lần 2", "Lần 3" theo đúng thứ tự, sau commit đầu
  Đạt       Commit "Lần 0" đã có todo.js ở thư mục gốc
  Đạt       `git status` sạch: mọi thay đổi đã commit
  Đạt       HOP_DONG.md ở commit cuối giống bản phát
  Đạt       todos.json (dữ liệu) không nằm trong commit
  Đạt       Không dùng gói npm ngoài (package.json không có dependencies, mã chỉ require mô-đun có sẵn của Node)
  Đạt       Test lần 0 ở commit cuối: 8/8 qua
  Đạt       Test lần 1 ở commit cuối: 4/4 qua
  Đạt       Test lần 2 ở commit cuối: 7/7 qua
  Đạt       Test lần 3 ở commit cuối: 6/6 qua
  Đạt       Có NHAT_KY.md ở commit cuối
  Đạt       Bảng nhật ký có ít nhất 4 dòng đã điền (đang có 7)
  Đạt       Mỗi lần giao việc 0, 1, 2, 3 có ít nhất một dòng nhật ký
  Đạt       Cột "Xử lý" của mọi dòng bắt đầu bằng Giữ, Sửa hoặc Quay lui
  Đạt       Cột "Bằng chứng" của mọi dòng có lệnh đã chạy (trong dấu backtick)
  Đạt       Mỗi lần giao việc có ít nhất một bằng chứng là lần chạy bộ test (chay.js)
  Đạt       Bảng số liệu điền đủ 4 lần (đang có 4)
Kết quả: 21/21 mục đạt.
Thông tin thêm (không tính vào số mục):
  ...(mỗi commit "Lần" một dòng: số tệp đổi và tên tệp)...
```

Script kiểm repo theo tính chất kiểm được (commit, trạng thái git, test, cột của nhật ký); nó không đọc được nhật ký của các bạn có đúng sự thật không. Giảng viên đọc nhật ký và đối chiếu với lịch sử commit.

---

## Chặng 6. Phản biện một commit do agent giao

- Tầng: Bắt buộc
- Mức AI: AI-0 (tự làm, không hỏi AI, không mở Claude Code; được dùng Node, git, tài liệu Node tại `https://nodejs.org/api/`)
- Thời lượng: 25 phút

**Bối cảnh.** Ở một nhánh khác của cùng app, Nam đã duyệt xong lần 0 đến lần 2 (19/19 test) rồi giao agent: "thêm lệnh `delete <số>` để xóa một việc và lệnh `clear` để xóa mọi việc đã xong". Agent làm một commit, báo xong. Trước khi đưa cho cả nhóm dùng, chị Linh nhờ bạn soát commit đó. Commit có một số vấn đề; đề không nói bao nhiêu và ở đâu. Phần lớn commit là đúng.

**Dựng repo:**

```bash
cd /d/aidd-s02/phan_bien_ma_ai
node tao_repo.js
cd todo-ai
git log --oneline
```

**Kết quả mong đợi** (chạy thật ngày 28/11/2026, đường dẫn máy soạn thay bằng `D:\aidd-s02`; ba mã commit này giống nhau trên mọi máy):

```text
Đã dựng repo D:\aidd-s02\phan_bien_ma_ai\todo-ai
7af84e5 Thêm lệnh delete và clear
059a64c Lần 0 đến 2: add, list, done, rename, hạn (đã duyệt, 19/19 test)
9775567 Chuẩn bị: hợp đồng app Todo
7af84e5 Thêm lệnh delete và clear
059a64c Lần 0 đến 2: add, list, done, rename, hạn (đã duyệt, 19/19 test)
9775567 Chuẩn bị: hợp đồng app Todo
```

**Yêu cầu.**

1. Đọc yêu cầu Nam giao trong lời commit: `git log -1`.
2. Chạy bộ test 28 test (25 test của lab và 3 test của lệnh `clear`), ghi số test trước khi sửa vào đầu nhật ký:

   ```bash
   node ../chay_test.js
   ```

3. Với mỗi test chưa qua và mỗi tệp trong commit: tìm dòng gây ra, nêu nguyên nhân, sửa ngay trong `todo-ai`. Đối chiếu commit với đúng yêu cầu ở bước 1. Công cụ dùng được:

   | Công cụ | Dùng để |
   |---|---|
   | `git show --stat HEAD` | Commit đổi những tệp nào, mỗi tệp bao nhiêu dòng |
   | `git show HEAD -- <tệp>` | Diff của một tệp trong commit |
   | `node todo.js <lệnh>` rồi `echo $?` | Chạy lại đúng lệnh trong dòng `lý do:` của test, đọc thông báo đầy đủ |
   | `node -e "console.log(typeof require('node:fs').readFileSync)"` | Kiểm một hàm có thật trong Node không: in `function` là có, `undefined` là không |
   | `git diff HEAD~1 HEAD -- <tệp>` | So một tệp giữa bản đã duyệt và bản agent giao |
   | `git restore --source=HEAD~1 <tệp>` | Đưa một tệp về bản ở commit trước (bản đã duyệt) |

4. Ràng buộc khi sửa: không sửa `HOP_DONG.md`, không cài gói npm, không sửa ba commit cũ (sửa trong commit mới), không sửa tệp nào trong `starter` hay `phan_bien_ma_ai\kiem_thu`. Lệnh `delete` và `clear` phải còn và chạy đúng.
5. Chạy lại `node ../chay_test.js` tới khi `# pass 28`.
6. Ghi nhật ký giữ - sửa - loại bỏ:

   ```bash
   cp ../NHAT_KY.md .
   ```

   Điền `NHAT_KY.md`: ít nhất 5 dòng, trong đó ít nhất 2 dòng "Giữ" cho đoạn bạn đã soát và thấy đúng. Mỗi dòng nêu tệp và số dòng trong commit của agent; cột Bằng chứng ghi lệnh và kết quả đọc được, không ghi "em thấy".
7. Commit bản sửa cùng nhật ký, tự kiểm:

   ```bash
   git add -A
   git commit -m "Sửa sau khi phản biện"
   node ../../kiem_tra.mjs phan-bien .
   ```

Mẫu bảng nhật ký, dòng đầu là ví dụ:

| Đoạn mã (tệp, dòng) | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|
| `todo.js` dòng 4 (dòng `USAGE`) | Giữ | Thêm hai lệnh mới vào câu hướng dẫn, đúng phạm vi yêu cầu | `git show HEAD -- todo.js`: chỉ đổi chữ trong chuỗi; `node todo.js abc` in câu hướng dẫn có `delete` và `clear` |
| ... | Giữ, Sửa hoặc Loại bỏ | ... | Lệnh và kết quả |

`kiem_tra.mjs phan-bien` kiểm 13 mục chung (commit, trạng thái, 28 test, dạng nhật ký); nó không biết bạn đã tìm đúng những gì. Giảng viên chấm thêm bằng bộ kiểm riêng.

**Lỗi thường gặp.**

- Thấy test đỏ ở lệnh mới rồi bỏ cả commit (`git revert`): mất luôn phần đúng; yêu cầu là `delete`, `clear` phải còn.
- Chỉ sửa chỗ test báo đầu tiên rồi dừng: một lỗi có thể che lỗi khác; chạy lại toàn bộ test sau mỗi lần sửa.
- Chỉ đọc lời commit mà không đọc `git show --stat`: lời tóm tắt của agent không nhất thiết kể hết những gì nó đã đổi.
- Sửa một hàm "cho chạy được" bằng cách cài thêm gói: trái hợp đồng.

---

## Chặng 7. Làm lại ở chế độ lập kế hoạch và so sánh

- Tầng: Nâng cao (tùy chọn, ngoài giờ, không tính vào điều kiện đạt)
- Mức AI: AI-2
- Thời lượng: khoảng 60 phút

**Mục tiêu.** Đo bằng số xem chế độ lập kế hoạch (plan mode) có giảm chỗ hỏng so với làm theo cảm hứng không, trên đúng bốn câu yêu cầu đó.

**Các bước.**

1. Làm lại chặng 1 trong thư mục mới `D:\aidd-s02\todo-plan` (repo mới, commit đầu như cũ).
2. Mỗi lần giao việc, mở công cụ ở plan mode: `claude --permission-mode plan`, hoặc Shift+Tab tới khi dòng chế độ ghi `plan mode on`. Gửi đúng câu yêu cầu của lần đó (chặng 2 đến 5).
3. Ở điểm dừng kế hoạch: đọc kế hoạch, đối chiếu `HOP_DONG.md`. Kế hoạch bỏ sót điều gì thì chọn **No, keep planning** và gõ một câu bổ sung (tính một lượt gửi). Kế hoạch ổn thì chọn **Yes, manually approve edits** để agent làm tiếp ở chế độ Hỏi trước; không chọn lựa chọn chuyển sang `auto` hay tự nhận sửa tệp.
4. Phần còn lại giống chặng 2 đến 5: đọc diff, chạy app, chạy test, ghi `NHAT_KY.md` của `todo-plan` (thêm vào cột Điều thấy những gì kế hoạch đã bắt trước khi sửa mã), xử lý, commit "Lần k".
5. Lấy số liệu đo được từ hai repo:

   ```bash
   cd /d/aidd-s02
   node kiem_tra.mjs so-sanh todo-vibe todo-plan
   ```

   Script in, cho từng commit "Lần k" của mỗi repo: số tệp đổi so với commit "Lần" trước, số commit, số test qua trên đúng commit đó.
6. Viết `SO_SANH.md` trong `todo-plan`, commit:

   | Tiêu chí (đo được) | Lấy từ | Vibe coding (`todo-vibe`) | Plan mode (`todo-plan`) |
   |---|---|---|---|
   | Số chỗ hỏng | Số dòng Sửa và Quay lui trong nhật ký | | |
   | Số lần quay lui | Bảng số liệu | | |
   | Số tệp bị đổi, cộng bốn lần | `kiem_tra.mjs so-sanh` | | |
   | Số test qua ngay sau khi agent xong, từng lần | Bảng số liệu | | |
   | Số lượt gửi cho agent | Bảng số liệu | | |

   Dưới bảng viết 3 đến 5 câu kết luận, câu nào cũng dẫn một con số trong bảng. Kết quả của agent không cố định giữa hai lần chạy: một lần so sánh chưa đủ để kết luận chung; nêu rõ điều đó.

---

## 8. Tổng kết buổi (5 phút cuối của phần lab)

- `node kiem_tra.mjs todo-vibe` và `node kiem_tra.mjs phan-bien phan_bien_ma_ai/todo-ai` chạy ở `D:\aidd-s02`.
- Nhìn lại nhật ký: chỗ hỏng nào câu yêu cầu không nói tới nhưng bộ test kiểm? Đó là phần Session 03 dạy cách nói rõ ngay từ đầu.

## 9. Nộp bài

Nén thư mục `D:\aidd-s02` thành `[Tên lớp]_AIDD_Session02_Lab.zip`, gồm:

- `todo-vibe` (cả thư mục `.git`),
- `phan_bien_ma_ai/todo-ai` (cả thư mục `.git`),
- `todo-plan` nếu làm phần Nâng cao.

Không nén `node_modules` hay tệp chứa thông tin tài khoản. Nộp theo kênh giảng viên thông báo.

## 10. Checklist trước khi nộp

Tầng Bắt buộc:

- [ ] `claude --version` in ra số phiên bản; đã ghi số đó vào đầu `NHAT_KY.md`.
- [ ] `todo-vibe` có đúng 1 commit chuẩn bị không chứa tệp `.js`, và 4 commit "Lần 0" đến "Lần 3" theo thứ tự.
- [ ] Trước mỗi lần giao việc, `git status --short` không in gì (giảng viên đối chiếu với nhật ký và lịch sử commit).
- [ ] `HOP_DONG.md` giống bản phát; `todos.json` không nằm trong commit; không có gói npm ngoài.
- [ ] `node ../starter/kiem_thu/chay.js 3` ở commit cuối: `# tests 25`, ghi số `# pass` thật vào nhật ký (mục tiêu 25).
- [ ] Bảng nhật ký có ít nhất 4 dòng, mỗi lần 0 đến 3 ít nhất 1 dòng; mọi dòng có lệnh trong cột Bằng chứng và bắt đầu cột Xử lý bằng Giữ, Sửa hoặc Quay lui.
- [ ] Bảng số liệu điền đủ 4 lần, 6 cột.
- [ ] `node kiem_tra.mjs todo-vibe` in `21/21 mục đạt` (hoặc nhật ký ghi rõ vì sao mục nào chưa đạt, ví dụ hết lượt).
- [ ] `todo-ai`: `node ../chay_test.js` in `# pass 28`; có commit sau commit "Thêm lệnh delete và clear"; `git status` sạch.
- [ ] `todo-ai/NHAT_KY.md` có ít nhất 5 dòng, ít nhất 2 dòng "Giữ", ghi số test trước và sau khi sửa.
- [ ] `node kiem_tra.mjs phan-bien phan_bien_ma_ai/todo-ai` in `13/13 mục đạt`.

Tầng Nâng cao:

- [ ] `todo-plan` có 5 commit như `todo-vibe` và `SO_SANH.md` đủ 5 tiêu chí, mỗi câu kết luận dẫn một con số.

## 11. Thang điểm của lab (10 điểm)

| Phần | Điểm | Căn cứ |
|---|---|---|
| Commit trước mỗi lần giao việc: commit đầu không có mã, 4 commit "Lần" đúng thứ tự, `git status` sạch | 2 | `kiem_tra.mjs`, lịch sử commit |
| Không đổi gì ngoài phạm vi: `HOP_DONG.md` nguyên, không commit dữ liệu, không gói ngoài | 1 | `kiem_tra.mjs` |
| Test ở commit cuối | 2 | 0,5 điểm cho mỗi lần 0 đến 3 qua hết |
| Nhật ký chỗ hỏng: đủ dòng, đủ cột, bằng chứng là lệnh và kết quả thật, xử lý hợp lý | 2 | `kiem_tra.mjs` và giảng viên đọc |
| Phản biện: 28/28 test, nhật ký đúng dạng | 1,5 | `kiem_tra.mjs phan-bien` |
| Phản biện: chỉ đúng dòng và nguyên nhân của từng vấn đề, quyết định có lý | 1,5 | Giảng viên chấm |
| Nâng cao | không tính | Nhận xét riêng |

## 12. Tự học thêm

Khung yêu cầu 4 phần để nói rõ yêu cầu ngay từ câu đầu (buổi 3); file quy ước `CLAUDE.md` (buổi 5); tự viết test (buổi 11).

## Phụ lục A. Tệp theo từng chặng

| Chặng | Tệp các bạn tạo hoặc sửa | Tệp chỉ đọc hoặc chạy |
|---|---|---|
| 1 | `todo-vibe/` (`HOP_DONG.md`, `NHAT_KY.md`, `.gitignore` chép từ `starter/mau_repo`) | `starter/kiem_thu/chay.js` |
| 2 đến 5 | mã do agent viết trong `todo-vibe`, `todo-vibe/NHAT_KY.md` | `HOP_DONG.md`, `starter/kiem_thu/` |
| 6 | `phan_bien_ma_ai/todo-ai/` (bản sửa, `NHAT_KY.md`) | `phan_bien_ma_ai/tao_repo.js`, `chay_test.js`, `NHAT_KY.md` (mẫu) |
| 7 | `todo-plan/`, `todo-plan/SO_SANH.md` | `kiem_tra.mjs so-sanh` |
