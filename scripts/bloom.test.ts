import assert from "node:assert/strict";
import { test } from "node:test";
import { BLOOM_BITS, bloomCheck, bloomPositions } from "@/lib/bloom";

test("an added word is never reported missing", () => {
  const added = ["maya", "arjun", "zoe", "kai"];
  for (const word of added) assert.equal(bloomCheck(added, word), "yes");
  assert.equal(bloomCheck([], "maya"), "no");
});

test("positions are stable and inside the row", () => {
  assert.deepEqual(bloomPositions(" Maya "), bloomPositions("maya"));
  assert.ok(bloomPositions("anything").every((p) => p >= 0 && p < BLOOM_BITS));
});

test("a crowded filter can be fooled, which the demo relies on", () => {
  const added = Array.from({ length: 7 }, (_, i) => `user${i}`);
  assert.ok(Array.from({ length: 500 }, (_, i) => bloomCheck(added, `stranger${i}`)).includes("fooled"));
});
