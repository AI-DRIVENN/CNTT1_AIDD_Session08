Spec: docs/specs/task-search-filter.md

# Plan: tìm kiếm và lọc danh sách việc (`GET /tasks`)

Tài liệu tham chiếu: [task-search-filter.md](../specs/task-search-filter.md). Tuân thủ `AGENTS.md`: không sửa `data/`, `scripts/`, `tools/task-board/`, `package.json`, test có sẵn; không cài gói npm; không tự commit (dừng để Nam đọc diff rồi tự commit).

### Task 1: Thêm hàm chuẩn hóa chuỗi tìm kiếm trong `src/utils/text.js`

**Files:**
- Create: `src/utils/text.js`

**Interfaces:**
- Consumes: `cleanTitle` từ `src/utils/input.js` (có sẵn)
- Produces: `normalizeSearchText(text)` trả chuỗi chữ thường, bỏ dấu tiếng Việt, đổi `đ`/`Đ` thành `d`, thu gọn khoảng trắng thừa ở đầu, cuối và giữa; đầu vào rỗng hoặc chỉ có khoảng trắng trả `""`

**Các bước:**
1. Tạo `src/utils/text.js`, require `cleanTitle` từ `./input`.
2. Viết `normalizeSearchText(text)`: gọi `cleanTitle(text)`, nếu kết quả là `null` thì trả `""`; sau đó đổi `đ`/`Đ` thành `d`, gọi `.normalize('NFD').replace(/[\u0300-\u036f]/g, '')`, chuyển chữ thường bằng `.toLowerCase()`.
3. Export `{ normalizeSearchText }`.

Run: `node -e "const {normalizeSearchText}=require('./src/utils/text'); console.log(JSON.stringify([normalizeSearchText('  ĐĂNG   Nhập '), normalizeSearchText('Đặt phòng'), normalizeSearchText('   ')]))"`
Expected: `["dang nhap","dat phong",""]`

### Task 2: Kiểm tra tham số truy vấn lạ và lọc `assignee_id` trong `handleListTasks`

**Files:**
- Modify: `src/routes/tasks.js`

**Interfaces:**
- Consumes: `parseId`, `parseFlag` từ `src/utils/input.js` (có sẵn); `sendJson`, `sendError` từ `src/utils/http.js` (có sẵn)
- Produces: `handleListTasks` chỉ cho phép `q`, `done`, `assignee_id`, `due_from`, `due_to` (tham số khác trả 400 `INVALID_QUERY`); lọc `assignee_id` dùng `parseId` (rỗng hoặc sai dạng trả 400 `INVALID_QUERY`; số nguyên dương không có trong nhóm trả `[]`); giữ nguyên lọc `done`

**Các bước:**
1. Trong `src/routes/tasks.js`, khai báo hằng `ALLOWED_LIST_QUERY = new Set(['q', 'done', 'assignee_id', 'due_from', 'due_to'])`.
2. Đầu hàm `handleListTasks`, lặp `for (const key of query.keys())`; nếu `!ALLOWED_LIST_QUERY.has(key)` thì trả `sendError(res, 400, 'INVALID_QUERY', ...)`.
3. Nếu `query.has('assignee_id')`: dùng `parseId(query.get('assignee_id'))`; nếu `null` (gồm cả `assignee_id=` và `assignee_id=abc`) thì trả `sendError(res, 400, 'INVALID_QUERY', ...)`; ngược lại lọc `t.assignee_id === assigneeId`.

Run: `node scripts/try-request.js GET "/tasks?assignee_id=3" && node scripts/try-request.js GET "/tasks?assignee_id=3&done=false" && node scripts/try-request.js GET "/tasks?assignee_id=9" && node scripts/try-request.js GET "/tasks?assignee_id=abc" && node scripts/try-request.js GET "/tasks?assignee_id=" && node scripts/try-request.js GET "/tasks?assignee=3"`
Expected: tiêu chí 8: HTTP 200, việc #1, #5; tiêu chí 9: HTTP 200, việc #5; tiêu chí 13: HTTP 200, `[]`; tiêu chí 14: HTTP 400, mã `INVALID_QUERY`; tiêu chí 17: HTTP 400, mã `INVALID_QUERY`; tiêu chí 18: HTTP 400, mã `INVALID_QUERY`

### Task 3: Thêm lọc khoảng hạn `due_from` và `due_to` trong `handleListTasks`

**Files:**
- Modify: `src/routes/tasks.js`

**Interfaces:**
- Consumes: `isValidDate` từ `src/utils/date.js` (có sẵn); `handleListTasks` từ Task 2
- Produces: `handleListTasks` hỗ trợ `due_from` và `due_to` (tính cả hai đầu, bỏ việc có `due_date === null`; rỗng, sai dạng, ngày không có thật, hoặc `due_from > due_to` trả 400 `INVALID_QUERY`)

**Các bước:**
1. Trong `handleListTasks`, đọc `dueFrom = query.has('due_from') ? query.get('due_from') : null` và `dueTo = query.has('due_to') ? query.get('due_to') : null`.
2. Nếu `dueFrom !== null && !isValidDate(dueFrom)` thì trả `sendError(res, 400, 'INVALID_QUERY', ...)`. Tương tự với `dueTo`.
3. Nếu cả hai đều có và `dueFrom > dueTo` thì trả `sendError(res, 400, 'INVALID_QUERY', ...)`.
4. Nếu có `dueFrom`, lọc `t.due_date !== null && t.due_date >= dueFrom`. Nếu có `dueTo`, lọc `t.due_date !== null && t.due_date <= dueTo`.

Run: `node scripts/try-request.js GET "/tasks?due_from=2026-12-10&due_to=2026-12-14" && node scripts/try-request.js GET "/tasks?due_to=2026-12-31" && node scripts/try-request.js GET "/tasks?due_from=2026-02-30" && node scripts/try-request.js GET "/tasks?due_from=2026-12-14&due_to=2026-12-10"`
Expected: tiêu chí 11: HTTP 200, việc #2, #3, #5; tiêu chí 12: HTTP 200, việc #1, #2, #3, #5, #6; tiêu chí 15: HTTP 400, mã `INVALID_QUERY`; tiêu chí 16: HTTP 400, mã `INVALID_QUERY`

### Task 4: Thêm tìm kiếm theo `q` trong `handleListTasks`

**Files:**
- Modify: `src/routes/tasks.js`

**Interfaces:**
- Consumes: `normalizeSearchText` từ Task 1; `handleListTasks` từ Task 3
- Produces: `handleListTasks` hỗ trợ `q` (`q` rỗng là không tìm; nếu khác rỗng thì chỉ giữ việc có `normalizeSearchText(t.title).includes(keyword)`)

**Các bước:**
1. Require `normalizeSearchText` từ `../utils/text` trong `src/routes/tasks.js`.
2. Trong `handleListTasks`, nếu `query.has('q')`: tính `const keyword = normalizeSearchText(query.get('q'));`.
3. Nếu `keyword !== ''`, lọc `tasks = tasks.filter(t => normalizeSearchText(t.title).includes(keyword))`.

Run: `node scripts/try-request.js GET "/tasks?q=đăng nhập" && node scripts/try-request.js GET "/tasks?q=ĐĂNG Nhập" && node scripts/try-request.js GET "/tasks?q=dang nhap" && node scripts/try-request.js GET "/tasks?q=dat phong" && node scripts/try-request.js GET "/tasks?q=  đăng   nhập " && node scripts/try-request.js GET "/tasks?q=" && node scripts/try-request.js GET "/tasks?q=thanh toán" && node scripts/try-request.js GET "/tasks?q=bao cao&assignee_id=2&done=false"`
Expected: tiêu chí 1: HTTP 200, việc #1, #5; tiêu chí 2: HTTP 200, việc #1, #5; tiêu chí 3: HTTP 200, việc #1, #5; tiêu chí 4: HTTP 200, việc #4; tiêu chí 5: HTTP 200, việc #1, #5; tiêu chí 6: HTTP 200, việc #1, #2, #3, #4, #5, #6; tiêu chí 7: HTTP 200, `[]`; tiêu chí 10: HTTP 200, việc #3

### Task 5: Cập nhật hợp đồng `GET /tasks` trong `docs/api.md`

**Files:**
- Modify: `docs/api.md`

**Interfaces:**
- Consumes: các tham số `q`, `done`, `assignee_id`, `due_from`, `due_to` của `handleListTasks` từ Task 4
- Produces: dòng `GET /tasks` trong bảng API ghi rõ đủ 5 tham số lọc/tìm kiếm, quy tắc ô tìm rỗng/tham số lạ, lỗi 400 `INVALID_QUERY`

**Các bước:**
1. Mở `docs/api.md`, cập nhật cột "Trả về" của dòng `GET /tasks` để nêu các tham số tùy chọn `q`, `done`, `assignee_id`, `due_from`, `due_to`.
2. Giữ nguyên cột "Lỗi": 400 `INVALID_QUERY` (không thêm mã lỗi mới).

Run: `node -e "const fs=require('node:fs'); const l=fs.readFileSync('docs/api.md','utf8').split(/\r?\n/).find(x=>x.startsWith('| GET | \`/tasks\`')); console.log(l);"`
Expected: dòng `| GET | \`/tasks\` |` có đủ `q`, `done`, `assignee_id`, `due_from`, `due_to` và `INVALID_QUERY`

### Task 6: Viết test mới cho tìm kiếm và lọc trong `test/tasks-search-filter.test.js`

**Files:**
- Create: `test/tasks-search-filter.test.js`

**Interfaces:**
- Consumes: `startApp` từ `test/test-helpers.js` (có sẵn); `handleListTasks` từ Task 4
- Produces: tệp test mới `test/tasks-search-filter.test.js` kiểm các tiêu chí 1 đến 19 bằng `node:test`, không sửa `test/tasks.test.js` hay `test/reports.test.js`

**Các bước:**
1. Tạo `test/tasks-search-filter.test.js`, dùng `test` từ `node:test`, `assert` từ `node:assert/strict`, `startApp` từ `./test-helpers`.
2. Viết các test case cho tìm theo `q` (một phần tên, hoa thường, không dấu, `đ`→`d`, khoảng trắng thừa, `q=`, không có kết quả), lọc theo `assignee_id` (hợp lệ, không tồn tại, rỗng, sai dạng), `done`, `due_from`/`due_to` (cả hai đầu, một đầu, ngày không có thật, khoảng ngược), kết hợp nhiều bộ lọc, và tham số lạ.
3. Dọn server sau mỗi test theo mẫu `test/tasks.test.js`.

Run: `node --test test/tasks-search-filter.test.js`
Expected: `fail 0` và tất cả test trong `test/tasks-search-filter.test.js` qua

### Task 7: Chạy kiểm tra tổng thể và dừng để Nam đọc diff

**Files:**
- Không sửa thêm tệp mã hay dữ liệu; chỉ chạy kiểm tra tổng thể

**Interfaces:**
- Consumes: toàn bộ thay đổi từ Task 1 đến Task 6
- Produces: kết quả kiểm tên, test cũ + mới và xác nhận `data/` nguyên vẹn; dừng để Nam đọc diff (không commit)

**Các bước:**
1. Chạy thử `GET /tasks` và `GET /tasks?done=maybe` để kiểm không ảnh hưởng hành vi cũ (tiêu chí 19).
2. Chạy `npm run check` và `git status --short data/`.
3. Báo cáo kết quả kiểm và dừng lại để Nam đọc diff và tự commit theo `AGENTS.md`.

Run: `node scripts/try-request.js GET /tasks && node scripts/try-request.js GET "/tasks?done=maybe" && npm run check && git status --short data/`
Expected: tiêu chí 19: `GET /tasks` HTTP 200 đủ sáu việc #1, #2, #3, #4, #5, #6; `GET /tasks?done=maybe` HTTP 400 mã `INVALID_QUERY`; `Kiểm tên: 0 lỗi.` và test qua hết (`fail 0`); `git status --short data/` không in gì
