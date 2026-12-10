const test = require('node:test');
const assert = require('node:assert/strict');
const { parsePagination } = require('../src/utils/pagination');

test('uses safe defaults when query values are missing', () => {
  assert.deepEqual(parsePagination({}), { page: 1, limit: 100, skip: 0 });
});

test('accepts positive integer page and limit values', () => {
  assert.deepEqual(parsePagination({ page: '3', limit: '25' }), { page: 3, limit: 25, skip: 50 });
});

test('rejects invalid and fractional values', () => {
  assert.deepEqual(parsePagination({ page: '-2', limit: '2.5' }), { page: 1, limit: 100, skip: 0 });
});

test('caps the requested limit', () => {
  assert.deepEqual(parsePagination({ page: '2', limit: '500' }, { maxLimit: 50 }), { page: 2, limit: 50, skip: 50 });
});
