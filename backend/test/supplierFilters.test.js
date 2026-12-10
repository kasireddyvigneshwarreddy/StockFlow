const test = require("node:test");
const assert = require("node:assert/strict");
const { SUPPLIER_STATUSES, buildSupplierWhere } = require("../src/utils/supplierFilters");

test("returns an empty supplier filter when no parameters are supplied", () => {
  assert.deepEqual(buildSupplierWhere({}), { where: {}, error: null });
});

test("searches supplier name, code, contact, email and phone", () => {
  assert.deepEqual(buildSupplierWhere({ search: "  acme  " }), {
    where: {
      OR: [
        { name: { contains: "acme" } },
        { supplierCode: { contains: "acme" } },
        { contact: { contains: "acme" } },
        { email: { contains: "acme" } },
        { phone: { contains: "acme" } },
      ],
    },
    error: null,
  });
});

test("combines supplier search with status filtering", () => {
  assert.deepEqual(buildSupplierWhere({ search: "acme", status: "Active" }), {
    where: {
      OR: [
        { name: { contains: "acme" } },
        { supplierCode: { contains: "acme" } },
        { contact: { contains: "acme" } },
        { email: { contains: "acme" } },
        { phone: { contains: "acme" } },
      ],
      status: "Active",
    },
    error: null,
  });
});

test("rejects unsupported supplier statuses", () => {
  assert.deepEqual(buildSupplierWhere({ status: "Pending" }), {
    where: null,
    error: "Invalid supplier status filter",
  });
  assert.equal(buildSupplierWhere({ status: "Inactive" }).error, null);
});

test("exposes immutable supplier status options", () => {
  assert.deepEqual(SUPPLIER_STATUSES, ["Active", "Inactive"]);
  assert.equal(Object.isFrozen(SUPPLIER_STATUSES), true);
});
