const test = require('node:test');
const assert = require('node:assert');
const { parseMonth, monthLabel } = require('../src/month');

test('parseMonth đọc tháng đúng dạng', () => {
  assert.deepStrictEqual(parseMonth('2026-11'), { year: 2026, month: 11, key: '2026-11' });
});

test('parseMonth trả null khi sai dạng', () => {
  for (const s of ['2026-13', '2026-00', '11/2026', '2026-1', '', 'abc']) assert.strictEqual(parseMonth(s), null, s);
});

test('monthLabel in tháng dạng MM/YYYY', () => {
  assert.strictEqual(monthLabel(parseMonth('2026-09')), '09/2026');
});
