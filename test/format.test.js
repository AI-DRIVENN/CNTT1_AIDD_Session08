const test = require('node:test');
const assert = require('node:assert');
const { vnd } = require('../src/format');

test('vnd nhóm ba chữ số bằng dấu chấm', () => {
  assert.strictEqual(vnd(100000), '100.000 đ');
  assert.strictEqual(vnd(0), '0 đ');
  assert.strictEqual(vnd(1250000), '1.250.000 đ');
});
