import assert from "node:assert/strict";
import test from "node:test";

import { modPlace, movedKeys, ringPlace } from "@/lib/placement";

test("mod placement moves most keys when a server is added", () => {
  assert.equal(movedKeys(12, 3, 4, modPlace).length, 9);
});

test("ring placement only moves keys onto the new server", () => {
  for (const [from, to] of [[3, 4], [4, 5], [2, 6]]) {
    for (const k of movedKeys(200, from, to, ringPlace)) {
      assert.ok(ringPlace(k, to) >= from, `key ${k} moved between old servers`);
    }
  }
});

test("ring placement is deterministic and in range", () => {
  for (let k = 0; k < 100; k++) {
    assert.equal(ringPlace(k, 5), ringPlace(k, 5));
    assert.ok(ringPlace(k, 5) < 5);
  }
});
