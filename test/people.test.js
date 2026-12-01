const test = require('node:test');
const assert = require('node:assert');
const { samePerson } = require('../src/people');

test('samePerson bỏ khoảng trắng, không phân biệt hoa thường', () => {
  assert.ok(samePerson('bình ', 'Bình'));
  assert.ok(samePerson('Bình'.normalize('NFD'), 'Bình'));
  assert.ok(!samePerson('Hà', 'Ha'));
});
