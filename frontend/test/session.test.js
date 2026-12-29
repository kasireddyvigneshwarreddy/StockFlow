import test from "node:test";
import assert from "node:assert/strict";
import { expireSessionIfActive } from "../src/utils/session.js";

function createStorage() {
  const values = new Map([["stockflow-token", "current-session-token"]]);
  return {
    values,
    removeItem(key) {
      values.delete(key);
    },
  };
}

test("stale session checks cannot remove a newer login token", () => {
  const storage = createStorage();
  let expired = false;

  const result = expireSessionIfActive(false, storage, () => {
    expired = true;
  });

  assert.equal(result, false);
  assert.equal(storage.values.get("stockflow-token"), "current-session-token");
  assert.equal(expired, false);
});

test("active session failures clear the token and notify the app", () => {
  const storage = createStorage();
  let expired = false;

  const result = expireSessionIfActive(true, storage, () => {
    expired = true;
  });

  assert.equal(result, true);
  assert.equal(storage.values.has("stockflow-token"), false);
  assert.equal(expired, true);
});
