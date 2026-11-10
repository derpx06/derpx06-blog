export const TONES = ["blue", "teal", "amber", "violet", "rose"] as const;
export type Tone = (typeof TONES)[number];

/** Stable accent per tag, so a topic keeps its colour everywhere on the page. */
export function toneOf(tag: string): Tone {
  let h = 0;
  for (const ch of tag) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return TONES[h % TONES.length];
}

/** Two-letter mark from the first meaningful word of a title. */
export function markOf(title: string): string {
  const words = title.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter((w) => w && !/^(The|A|An|I|Your|What|Why|How)$/.test(w));
  return (words[0] ?? title).slice(0, 2);
}
