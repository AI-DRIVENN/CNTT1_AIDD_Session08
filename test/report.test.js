const test = require('node:test');
const assert = require('node:assert');
const { loadEntries } = require('../src/ledger');
const { parseMonth } = require('../src/month');
const { totalLine } = require('../src/report');

test('tổng thu chi tháng 11/2026 trên sổ thật', () => {
  assert.strictEqual(totalLine(loadEntries(), parseMonth('2026-11')),
    'Tháng 11/2026: thu 300.000 đ, chi 120.000 đ (5 khoản)');
});
