// Đọc sổ quỹ và danh sách thành viên trong data/ (chỉ đọc, không ghi).
const fs = require('fs');
const path = require('path');

// Mức quỹ mỗi người mỗi tháng.
const MONTHLY_DUES = 100000;
const DATA_DIR = path.join(__dirname, '..', 'data');

// Mỗi khoản: { date: "2026-11-03", name, amount, note }. amount dương là nộp quỹ, âm là chi.
function loadEntries() {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'ledger.json'), 'utf8'));
}

// Mỗi thành viên: { name, active }. active: false là đã rời nhóm.
function loadMembers() {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'members.json'), 'utf8'));
}

// Các khoản của một tháng (month do parseMonth trả về).
function entriesOfMonth(entries, month) {
  return entries.filter((e) => e.date.startsWith(`${month.key}-`));
}

module.exports = { MONTHLY_DUES, loadEntries, loadMembers, entriesOfMonth };
