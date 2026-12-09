import assert from "node:assert/strict";
import { test } from "node:test";
import { papersOnTop } from "@/lib/papers-top";

test("moves sources to the top and drops the Paper box", () => {
  const out = papersOnTop(
    'Intro.\n\n<Definition term="Paper">\nX\n</Definition>\n\n## How\n\n<Definition term="Toy">\nY\n</Definition>\n\n## Sources\n\n- [P](https://a.b)\n',
  );
  assert.ok(out.startsWith('<Sources title="Read the research">\n\n- [P](https://a.b)'));
  assert.ok(!out.includes('term="Paper"') && !out.includes("## Sources"));
  assert.ok(out.includes('term="Toy"') && out.includes("Intro."));
});

test("leaves a body without sources alone", () => {
  assert.equal(papersOnTop("## How\n\ntext\n"), "## How\n\ntext\n");
});

test("a box listing several papers is dropped too", () => {
  const out = papersOnTop('Q?\n\n<Definition term="Papers">\nX\n</Definition>\n\n## How\n\n## Sources\n\n- [P](https://a.b)\n');
  assert.ok(!out.includes('term="Papers"'));
});
