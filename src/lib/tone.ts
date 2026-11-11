export type Tone = "violet" | "blue" | "teal" | "amber" | "rose";
const TONES: Tone[] = ["violet", "teal", "amber", "rose", "blue"];

/** A stable colour for a tag, so the same topic is the same colour on every page. */
export function toneOf(key: string): Tone {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
}
