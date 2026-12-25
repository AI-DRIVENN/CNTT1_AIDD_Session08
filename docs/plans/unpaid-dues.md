# Plan: lệnh in người chưa nộp quỹ tháng (`unpaid`)

**Goal:** Thêm lệnh `node src/app.js unpaid <YYYY-MM>` in danh sách thành viên đang trong nhóm chưa nộp đủ quỹ tháng để chị Linh nhắn nhắc riêng.

**Architecture:** Tách logic tính toán sang `src/dues.js` (CommonJS, dùng lại `entriesOfMonth`, `MONTHLY_DUES`, `monthLabel`, `vnd`, `samePerson`). `src/app.js` chỉ đọc đối số, kiểm tra tháng bằng `parseMonth`, gọi `unpaidLines`, in kết quả và đặt mã thoát.

**Tech Stack:** Node 22, CommonJS (không cài thêm gói npm).

**Spec:** `docs/specs/unpaid-dues.md`

## Ràng buộc chung (từ `AGENTS.md`)

- CommonJS (`require`, `module.exports`).
- Dùng lại `parseMonth`, `monthLabel`, `vnd`, `samePerson`, `entriesOfMonth`, `MONTHLY_DUES`.
- Lỗi in bằng `console.error`, mã thoát 1.
- Không sửa `data/` (kể cả khi chạy thử); không cài thêm gói npm.
- Agent không tự commit: xong mỗi task thì dừng để Nam đọc diff và tự commit.

---

### Task 1: Viết hàm `paidAmountFor` trong `src/dues.js`

**Files:**
- Create: `src/dues.js`

**Interfaces:**
- Consumes: `samePerson` từ `src/people.js` (có sẵn)
- Produces: `paidAmountFor(monthEntries, memberName)` trả tổng các khoản nộp (`amount > 0`) khớp `samePerson(e.name, memberName)`; bỏ qua khoản chi (`amount <= 0`)

- [ ] **Step 1: Tạo `src/dues.js` với `paidAmountFor`**
  Require `samePerson` từ `./people`. Lọc `monthEntries` có `e.amount > 0 && samePerson(e.name, memberName)` rồi cộng `e.amount`. Export `{ paidAmountFor }`.
- [ ] **Step 2: Kiểm**
  Run: `node -e "const {paidAmountFor}=require('./src/dues'); const {loadEntries,entriesOfMonth}=require('./src/ledger'); const {parseMonth}=require('./src/month'); const es=entriesOfMonth(loadEntries(),parseMonth('2026-11')); console.log(JSON.stringify([paidAmountFor(es,'Linh'),paidAmountFor(es,'Bình'),paidAmountFor(es,'Hà'),paidAmountFor(es,'Nam')]))"`
  Expected: `[150000,100000,50000,0]`
- [ ] **Step 3: Dừng để Nam đọc diff**
  Không tự commit; chờ Nam đọc diff rồi tự commit.

### Task 2: Viết hàm `unpaidLines` trong `src/dues.js`

**Files:**
- Modify: `src/dues.js`

**Interfaces:**
- Consumes: `paidAmountFor` từ Task 1; `MONTHLY_DUES`, `entriesOfMonth` từ `src/ledger.js` (có sẵn); `monthLabel` từ `src/month.js` (có sẵn); `vnd` từ `src/format.js` (có sẵn)
- Produces: `unpaidLines(entries, members, month)` trả `string[]` cho 3 trường hợp: tháng chưa có khoản nộp nào, mọi người `active: true` đã nộp đủ, hoặc danh sách người còn thiếu theo thứ tự `members`

- [ ] **Step 1: Viết `unpaidLines` và export**
  1. Lấy `monthEntries = entriesOfMonth(entries, month)` và `label = monthLabel(month)`.
  2. Nếu không có khoản nộp nào (`!monthEntries.some(e => e.amount > 0)`), trả `[\`Tháng ${label} chưa có khoản nộp nào trong sổ quỹ.\`]`.
  3. Lọc thành viên `m.active === true`, tính `missing = MONTHLY_DUES - paidAmountFor(monthEntries, m.name)`, giữ các mục `missing > 0`.
  4. Nếu danh sách thiếu rỗng, trả `[\`Tháng ${label}: mọi người đã nộp đủ.\`]`.
  5. Ngược lại trả dòng đầu `\`Tháng ${label}: ${unpaid.length} người chưa nộp đủ (mức ${vnd(MONTHLY_DUES)})\`` và mỗi người một dòng `\`- ${u.name}: còn thiếu ${vnd(u.missing)}\``.
- [ ] **Step 2: Kiểm tháng có người thiếu**
  Run: `node -e "const {unpaidLines}=require('./src/dues'); const {loadEntries,loadMembers}=require('./src/ledger'); const {parseMonth}=require('./src/month'); console.log(JSON.stringify(unpaidLines(loadEntries(),loadMembers(),parseMonth('2026-11'))))"`
  Expected: `["Tháng 11/2026: 2 người chưa nộp đủ (mức 100.000 đ)","- Nam: còn thiếu 100.000 đ","- Hà: còn thiếu 50.000 đ"]`
- [ ] **Step 3: Dừng để Nam đọc diff**
  Không tự commit; chờ Nam đọc diff rồi tự commit.

### Task 3: Nối nhánh happy path lệnh `unpaid` trong `src/app.js`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `unpaidLines` từ Task 2; `parseMonth` từ `src/month.js` (có sẵn); `loadEntries`, `loadMembers` từ `src/ledger.js` (có sẵn)
- Produces: nhánh `command === 'unpaid'` trong `main(args)` in kết quả từ `unpaidLines` (mã thoát 0); cập nhật dòng báo lệnh không có thành `Các lệnh: total, unpaid`

- [ ] **Step 1: Sửa `src/app.js`**
  Require `loadMembers` từ `./ledger` và `unpaidLines` từ `./dues`. Thêm nhánh `if (command === 'unpaid')` gọi `unpaidLines(loadEntries(), loadMembers(), month)` và in từng dòng bằng `console.log`, trả `0`.
- [ ] **Step 2: Kiểm tiêu chí 1 (tháng 2026-11)**
  Run: `node src/app.js unpaid 2026-11`
  Expected:
  `Tháng 11/2026: 2 người chưa nộp đủ (mức 100.000 đ)`
  `- Nam: còn thiếu 100.000 đ`
  `- Hà: còn thiếu 50.000 đ`
  Mã thoát 0
- [ ] **Step 3: Kiểm tiêu chí 2 (tháng 2026-10, mọi người đã nộp đủ)**
  Run: `node src/app.js unpaid 2026-10`
  Expected: `Tháng 10/2026: mọi người đã nộp đủ.` (mã thoát 0)
- [ ] **Step 4: Kiểm tiêu chí 3 (tháng 2026-12, chưa có khoản nộp nào)**
  Run: `node src/app.js unpaid 2026-12`
  Expected: `Tháng 12/2026 chưa có khoản nộp nào trong sổ quỹ.` (mã thoát 0)
- [ ] **Step 5: Dừng để Nam đọc diff**
  Không tự commit; chờ Nam đọc diff rồi tự commit.

### Task 4: Thêm kiểm tra thiếu tháng và tháng sai dạng cho `unpaid` trong `src/app.js`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: nhánh `unpaid` từ Task 3; `parseMonth` từ `src/month.js` (có sẵn)
- Produces: xử lý lỗi qua `console.error` và mã thoát 1 khi thiếu đối số tháng hoặc tháng sai dạng

- [ ] **Step 1: Thêm kiểm tra đầu vào cho `unpaid` trong `src/app.js`**
  - `monthText === undefined`: `console.error('Cách dùng: node src/app.js unpaid <YYYY-MM>')`, trả `1`.
  - `!parseMonth(monthText)`: `console.error(\`Tháng không hợp lệ: ${monthText} (cần dạng YYYY-MM, ví dụ 2026-11)\`)`, trả `1`.
- [ ] **Step 2: Kiểm tiêu chí 4 (thiếu đối số tháng)**
  Run: `node src/app.js unpaid`
  Expected: `Cách dùng: node src/app.js unpaid <YYYY-MM>` (in qua `console.error`, mã thoát 1)
- [ ] **Step 3: Kiểm tiêu chí 5 (tháng sai dạng)**
  Run: `node src/app.js unpaid 2026-13`
  Expected: `Tháng không hợp lệ: 2026-13 (cần dạng YYYY-MM, ví dụ 2026-11)` (in qua `console.error`, mã thoát 1)
- [ ] **Step 4: Dừng để Nam đọc diff**
  Không tự commit; chờ Nam đọc diff rồi tự commit.

### Task 5: Viết test mới trong `test/dues.test.js` và kiểm không ảnh hưởng phần cũ

**Files:**
- Create: `test/dues.test.js`

**Interfaces:**
- Consumes: `paidAmountFor`, `unpaidLines` từ Task 2; lệnh `unpaid` từ Task 4
- Produces: bộ test tự động kiểm `2026-11`, `2026-10`, `2026-12`, cộng dồn nhiều lần, `samePerson` (`"bình "`), bỏ khoản chi âm, bỏ thành viên `active: false`

- [ ] **Step 1: Tạo `test/dues.test.js`**
  Dùng `node:test` và `node:assert/strict`. Không sửa test có sẵn trong `test/`.
- [ ] **Step 2: Kiểm `npm test`**
  Run: `npm test`
  Expected: 6 test có sẵn và các test mới trong `test/dues.test.js` đều qua (`fail 0`), mã thoát 0
- [ ] **Step 3: Kiểm lệnh `total` cũ không đổi**
  Run: `node src/app.js total 2026-11`
  Expected: `Tháng 11/2026: thu 300.000 đ, chi 120.000 đ (5 khoản)` (mã thoát 0)
- [ ] **Step 4: Kiểm `data/` không đổi**
  Run: `git status --short data/`
  Expected: không in gì
- [ ] **Step 5: Dừng để Nam đọc diff**
  Không tự commit; chờ Nam đọc diff rồi tự commit.
