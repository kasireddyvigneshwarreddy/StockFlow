const test = require("node:test");
const assert = require("node:assert/strict");
const {
  MAX_DATABASE_INT,
  parseDatabaseInteger,
  parsePositiveAmount,
  calculateLineTotal,
} = require("../src/utils/numericValidation");

test("parses valid database integers from numeric and string inputs", () => {
  assert.equal(parseDatabaseInteger(12), 12);
  assert.equal(parseDatabaseInteger("12"), 12);
  assert.equal(parseDatabaseInteger("0"), 0);
  assert.equal(parseDatabaseInteger(MAX_DATABASE_INT), MAX_DATABASE_INT);
});

test("rejects invalid, fractional, negative and out-of-range database integers", () => {
  for (const value of ["", " ", "12.5", -1, 1.5, NaN, Infinity, null, true, {}, MAX_DATABASE_INT + 1]) {
    assert.equal(parseDatabaseInteger(value), null);
  }
  assert.equal(parseDatabaseInteger(0, { min: 1 }), null);
});

test("parses only positive finite monetary values", () => {
  assert.equal(parsePositiveAmount(12.5), 12.5);
  assert.equal(parsePositiveAmount("99.95"), 99.95);
  for (const value of ["", " ", 0, -1, NaN, Infinity, null, true, {}]) {
    assert.equal(parsePositiveAmount(value), null);
  }
});

test("calculates finite line totals without silently accepting overflow", () => {
  assert.equal(calculateLineTotal(3, 12.5), 37.5);
  assert.equal(calculateLineTotal(1, 0.01), 0.01);
  assert.equal(calculateLineTotal(Number.MAX_SAFE_INTEGER, Number.MAX_VALUE), null);
  assert.equal(calculateLineTotal(0, 10), null);
  assert.equal(calculateLineTotal(1.5, 10), null);
});
