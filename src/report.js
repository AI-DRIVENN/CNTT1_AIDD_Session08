// Lệnh total: tổng thu, tổng chi của một tháng.
const { entriesOfMonth } = require('./ledger');
const { monthLabel } = require('./month');
const { vnd } = require('./format');

function monthTotal(entries, month) {
  const list = entriesOfMonth(entries, month);
  let income = 0;
  let expense = 0;
  for (const e of list) {
    if (e.amount >= 0) income += e.amount;
    else expense -= e.amount;
  }
  return { income, expense, count: list.length };
}

function totalLine(entries, month) {
  const { income, expense, count } = monthTotal(entries, month);
  return `Tháng ${monthLabel(month)}: thu ${vnd(income)}, chi ${vnd(expense)} (${count} khoản)`;
}

module.exports = { monthTotal, totalLine };
