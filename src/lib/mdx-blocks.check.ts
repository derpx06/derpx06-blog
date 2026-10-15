// Run from the repo root: npx tsx src/lib/mdx-blocks.check.ts
import assert from "node:assert";
import fs from "node:fs";
import { splitBlocks } from "./mdx-blocks";
const t = (src: string) => splitBlocks(src).map((b) => src.slice(b.start, b.end));
assert.deepEqual(t("a\nb\n\n## H\n\n- x\n- y"), ["a\nb", "## H", "- x\n- y"]);
assert.deepEqual(t('<Card a="x>y" s={{ a: 1 }}>\n  <Text>hi</Text>\n\n  more\n</Card>\n\npara'), ['<Card a="x>y" s={{ a: 1 }}>\n  <Text>hi</Text>\n\n  more\n</Card>', "para"]);
assert.deepEqual(t("<Line />\n\n```js\nconst a = <b>;\n\nx\n```\n\n$$\nx\n\ny\n$$"), ["<Line />", "```js\nconst a = <b>;\n\nx\n```", "$$\nx\n\ny\n$$"]);
for (const f of ["src/app/blog/posts/kv-cache-from-first-principles.mdx", "src/app/explainers/posts/deepseek-r1.mdx", "src/app/explainers/posts/jepa-architecture.mdx", "src/app/explainers/posts/attention-is-all-you-need.mdx"]) {
  const src = fs.readFileSync(f, "utf8").replace(/^---[\s\S]*?\n---\n/, "");
  const blocks = splitBlocks(src);
  // every JSX block must be balanced: same number of opening and closing capitalized tags
  for (const b of blocks) {
    const s = src.slice(b.start, b.end);
    if (!s.trimStart().startsWith("<")) continue;
    const name = /^<([A-Za-z][\w.]*)/.exec(s.trimStart())![1];
    assert.ok(s.trimEnd().endsWith("/>") || s.trimEnd().endsWith(`</${name}>`), `${f} block at ${b.start} does not close <${name}>: ...${s.slice(-80)}`);
  }
  console.log(f.split("/").pop(), blocks.length, "blocks ok");
}
console.log("all ok");
