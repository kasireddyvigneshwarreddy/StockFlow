const test = require('node:test');
const assert = require('node:assert/strict');
const { isNonEmptyString, isValidEmail } = require('../src/utils/validators');

test('non-empty string validation trims whitespace and enforces length', () => {
  assert.equal(isNonEmptyString(' StockFlow '), true);
  assert.equal(isNonEmptyString('   '), false);
  assert.equal(isNonEmptyString('StockFlow', 5), false);
  assert.equal(isNonEmptyString(42), false);
});

test('email validation accepts normal addresses and rejects malformed values', () => {
  assert.equal(isValidEmail('person@example.com'), true);
  assert.equal(isValidEmail(' person@example.co.in '), true);
  assert.equal(isValidEmail('person@localhost'), false);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail(null), false);
});
