import assert from "node:assert/strict";
import { test } from "node:test";
import { afterMerges, bestPair } from "@/lib/bpe";

test("the most common pair is merged first and words stay spelled the same", () => {
  assert.deepEqual(bestPair(afterMerges(0)), { pair: ["e", "s"], count: 9 });
  assert.deepEqual(afterMerges(2).map(([t]) => t.join("")), ["low", "lower", "newest", "widest"]);
  assert.ok(afterMerges(2)[2][0].includes("est"));
});
