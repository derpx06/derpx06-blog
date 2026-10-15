/** Splits MDX source into top-level blocks (paragraph, heading, list, fence, $$ math, JSX element) as [start, end) offsets. */
export type Block = { start: number; end: number };

const VOID = new Set(["br", "hr", "img", "input", "meta", "link", "source", "wbr", "col", "area"]);

/** Index of the `>` closing the tag that opens at `pos`, skipping quoted strings and {expressions}. */
function tagEnd(src: string, pos: number): number {
  let quote = "", depth = 0;
  for (let i = pos + 1; i < src.length; i++) {
    const c = src[i];
    if (quote) { if (c === quote) quote = ""; continue; }
    if (c === '"' || c === "'" || (c === "`" && depth > 0)) quote = c;
    else if (c === "{") depth++;
    else if (c === "}") depth--;
    else if (c === ">" && depth <= 0) return i;
  }
  return src.length - 1;
}

/** End offset (exclusive) of the JSX element starting at `pos`. */
function jsxEnd(src: string, pos: number): number {
  let depth = 0, i = pos;
  while (i < src.length) {
    if (src.startsWith("```", i) && (i === 0 || src[i - 1] === "\n" || /^[ \t]*$/.test(src.slice(src.lastIndexOf("\n", i - 1) + 1, i)))) {
      const close = src.indexOf("```", i + 3);
      i = close < 0 ? src.length : close + 3;
      continue;
    }
    const m = src[i] === "<" ? /^<(\/?)([A-Za-z][\w.]*)?/.exec(src.slice(i, i + 64)) : null;
    if (m && (m[2] || src[i + 1] === ">" || src.startsWith("</>", i))) {
      const end = tagEnd(src, i);
      const closing = m[1] === "/";
      const selfClosing = src[end - 1] === "/" || (!!m[2] && VOID.has(m[2].toLowerCase()));
      if (closing) depth--;
      else if (!selfClosing) depth++;
      i = end + 1;
      if (depth <= 0) return i;
      continue;
    }
    i++;
  }
  return src.length;
}

const lineEnd = (src: string, i: number) => { const n = src.indexOf("\n", i); return n < 0 ? src.length : n; };

export function splitBlocks(src: string): Block[] {
  const out: Block[] = [];
  let i = 0;
  while (i < src.length) {
    while (i < src.length && /\s/.test(src[i])) i++;
    if (i >= src.length) break;
    const start = src.lastIndexOf("\n", i - 1) + 1;
    let end: number;
    const fence = /^(```|~~~)/.exec(src.slice(i, i + 3));
    if (fence) {
      const close = src.indexOf("\n" + fence[1], lineEnd(src, i));
      end = close < 0 ? src.length : lineEnd(src, close + 1);
    } else if (src.startsWith("$$", i)) {
      const close = src.indexOf("$$", i + 2);
      end = close < 0 ? src.length : lineEnd(src, close);
    } else if (/^<[A-Za-z>]/.test(src.slice(i, i + 2))) {
      end = lineEnd(src, jsxEnd(src, i) - 1);
    } else {
      const blank = /\n[ \t]*\n/g;
      blank.lastIndex = i;
      const m = blank.exec(src);
      end = m ? m.index : src.length;
    }
    out.push({ start, end });
    i = Math.max(end, i + 1);
  }
  return out;
}
