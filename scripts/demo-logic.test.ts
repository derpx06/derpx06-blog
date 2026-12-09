import assert from "node:assert/strict";
import { test } from "node:test";
import { electLeader, merge, total } from "@/lib/demo-logic";

test("a leader needs a majority of all five", () => {
  assert.equal(electLeader([false, true, true, true, false], 0), 1);
  assert.equal(electLeader([false, false, true, true, false], 0), -1);
});

test("merging counters in either order, or twice, gives the same total", () => {
  assert.deepEqual(merge([3, 0], [0, 2]), merge([0, 2], [3, 0]));
  assert.equal(total(merge(merge([3, 0], [0, 2]), [0, 2])), 5);
});
