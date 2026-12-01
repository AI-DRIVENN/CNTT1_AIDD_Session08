// Dòng lệnh của sổ quỹ: node src/app.js <lệnh> <tháng>
const { parseMonth } = require('./month');
const { loadEntries } = require('./ledger');
const { totalLine } = require('./report');

function main(args) {
  const [command, monthText] = args;
  if (command === 'total') {
    if (monthText === undefined) {
      console.error('Cách dùng: node src/app.js total <YYYY-MM>');
      return 1;
    }
    const month = parseMonth(monthText);
    if (!month) {
      console.error(`Tháng không hợp lệ: ${monthText} (cần dạng YYYY-MM, ví dụ 2026-11)`);
      return 1;
    }
    console.log(totalLine(loadEntries(), month));
    return 0;
  }
  console.error(`Lệnh không có: ${command === undefined ? '(trống)' : command}. Các lệnh: total`);
  return 1;
}

process.exitCode = main(process.argv.slice(2));
