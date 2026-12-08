# Sổ quỹ nhóm chị Linh

## Lệnh
- Chạy test: `npm test` (phải qua hết trước khi báo xong)
- Tổng thu chi một tháng: `node src/app.js total 2026-11`

## Cấu trúc thư mục
- `src/app.js`: đọc đối số dòng lệnh, gọi hàm, in kết quả, đặt mã thoát; không tính toán ở đây
- `src/month.js`: `parseMonth` (đọc `YYYY-MM`, sai dạng trả `null`), `monthLabel` (in `11/2026`)
- `src/ledger.js`: `loadEntries`, `loadMembers`, `entriesOfMonth`, mức quỹ `MONTHLY_DUES`
- `src/format.js`: `vnd` (in `100.000 đ`)
- `src/people.js`: `samePerson` (so tên bỏ khoảng trắng, không phân biệt hoa thường)
- `src/report.js`: `totalLine` cho lệnh `total`
- `data/ledger.json`: sổ quỹ thật (số dương là nộp quỹ, số âm là chi); `data/members.json`: thành viên
- `docs/specs/`, `docs/plans/`: spec và plan

## Quy ước code
- CommonJS (`require`, `module.exports`)
- Lệnh mới tính toán trong một tệp riêng ở `src/`; `src/app.js` chỉ nối lệnh
- Tháng, tiền, tên: gọi `parseMonth`, `monthLabel`, `vnd`, `samePerson` có sẵn, không viết hàm mới
- Lỗi in bằng `console.error`, mã thoát 1

## Không được làm
- Không sửa `data/` (sổ quỹ thật của nhóm), kể cả khi chạy thử
- Không cài thêm gói npm
- Agent không tự commit: xong mỗi việc thì dừng để Nam đọc diff, Nam commit
