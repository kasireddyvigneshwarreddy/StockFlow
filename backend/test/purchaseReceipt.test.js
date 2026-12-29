const test = require("node:test");
const assert = require("node:assert/strict");
const { receivePurchaseStock } = require("../src/utils/purchaseReceipt");

function createTransaction({ stock = 8, updateCount = 1, productExists = true } = {}) {
  const state = {
    product: productExists ? { id: "product-1", stock } : null,
    movements: [],
    updateCalls: [],
  };

  const tx = {
    product: {
      async findUnique() {
        return state.product && { ...state.product };
      },
      async updateMany(args) {
        state.updateCalls.push(args);
        if (!state.product || updateCount !== 1 || state.product.stock !== args.where.stock) {
          return { count: 0 };
        }
        state.product.stock += args.data.stock.increment;
        return { count: 1 };
      },
    },
    stockMovement: {
      async create(args) {
        state.movements.push(args.data);
        return args.data;
      },
    },
  };

  return { tx, state };
}

const purchase = {
  id: "purchase-1",
  purchaseCode: "PUR-ABC123",
  productId: "product-1",
  quantity: 5,
};

test("receiving a purchase increments stock and records an accurate movement", async () => {
  const { tx, state } = createTransaction({ stock: 8 });

  const updated = await receivePurchaseStock(tx, purchase);

  assert.equal(updated.stock, 13);
  assert.deepEqual(state.movements, [{
    productId: "product-1",
    type: "IN",
    quantity: 5,
    previousStock: 8,
    newStock: 13,
    reason: "Purchase PUR-ABC123",
  }]);
  assert.equal(state.updateCalls.length, 1);
  assert.deepEqual(state.updateCalls[0].where, { id: "product-1", stock: 8 });
});

test("receipt rejects a stale stock snapshot without creating a movement", async () => {
  const { tx, state } = createTransaction({ stock: 8, updateCount: 0 });

  await assert.rejects(
    receivePurchaseStock(tx, purchase),
    (error) => error.status === 409
  );

  assert.equal(state.movements.length, 0);
});

test("receipt reports a missing product", async () => {
  const { tx, state } = createTransaction({ productExists: false });

  await assert.rejects(
    receivePurchaseStock(tx, purchase),
    (error) => error.status === 404
  );

  assert.equal(state.movements.length, 0);
});

test("receipt supports large safe stock totals without losing integer precision", async () => {
  const initialStock = Number.MAX_SAFE_INTEGER - 5;
  const { tx } = createTransaction({ stock: initialStock });
  const updated = await receivePurchaseStock(tx, { ...purchase, quantity: 5 });

  assert.equal(updated.stock, Number.MAX_SAFE_INTEGER);
});
