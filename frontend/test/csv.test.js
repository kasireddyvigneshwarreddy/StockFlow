import test from "node:test";
import assert from "node:assert/strict";
import { escapeCsvValue, serializeCsv } from "../src/utils/csv.js";

test("quotes CSV values and escapes embedded quotes", () => {
  assert.equal(escapeCsvValue('Cable, "Pro"'), '"Cable, ""Pro"""');
});

test("preserves commas and line breaks inside a CSV cell", () => {
  assert.equal(
    serializeCsv(["name"], [{ name: "First line, second line\nthird line" }]),
    '"name"\\r\\n"First line, second line\nthird line"'
  );
});

test("neutralizes spreadsheet formulas in untrusted text", () => {
  assert.equal(escapeCsvValue("=HYPERLINK(\"https://example.com\")"), '"\'=HYPERLINK(""https://example.com"")"');
  assert.equal(escapeCsvValue("  @SUM(A1:A2)"), '"\'  @SUM(A1:A2)"');
  assert.equal(escapeCsvValue("\t+1+1"), '"\'\t+1+1"');
});

test("does not rewrite numeric values", () => {
  assert.equal(escapeCsvValue(-12), '"-12"');
  assert.equal(escapeCsvValue(0), '"0"');
});

test("converts missing values to empty cells", () => {
  assert.equal(escapeCsvValue(null), '""');
  assert.equal(serializeCsv(["name"], [{}]), '"name"\\r\\n""');
});

test("rejects invalid serializer arguments", () => {
  assert.throws(() => serializeCsv([], []), TypeError);
  assert.throws(() => serializeCsv(["name"], null), TypeError);
});
