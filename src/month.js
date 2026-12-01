// Tháng gõ ở dòng lệnh, dạng YYYY-MM ("2026-11").

// Đọc tháng. Đúng dạng thì trả { year, month, key }; sai dạng thì trả null.
function parseMonth(text) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(text).trim());
  if (!m) return null;
  const month = Number(m[2]);
  if (month < 1 || month > 12) return null;
  return { year: Number(m[1]), month, key: `${m[1]}-${m[2]}` };
}

// Tháng để in: "11/2026".
function monthLabel(month) {
  return `${String(month.month).padStart(2, '0')}/${month.year}`;
}

module.exports = { parseMonth, monthLabel };
