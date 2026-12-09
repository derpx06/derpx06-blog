/** Byte-pair encoding on a four-word corpus, one merge at a time (the article demo). */
export const CORPUS: [string, number][] = [["low", 5], ["lower", 2], ["newest", 6], ["widest", 3]];

export type Merge = { pair: [string, string]; count: number };

export function bestPair(words: [string[], number][]): Merge | null {
  const counts = new Map<string, Merge>();
  for (const [tokens, n] of words) {
    for (let i = 0; i + 1 < tokens.length; i++) {
      const key = `${tokens[i]} ${tokens[i + 1]}`;
      const entry = counts.get(key) ?? { pair: [tokens[i], tokens[i + 1]], count: 0 };
      entry.count += n;
      counts.set(key, entry);
    }
  }
  let best: Merge | null = null;
  for (const entry of counts.values()) if (!best || entry.count > best.count) best = entry; // ties: first seen
  return best;
}

export function mergePair(tokens: string[], [a, b]: [string, string]): string[] {
  const out: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === a && tokens[i + 1] === b) {
      out.push(a + b);
      i++;
    } else out.push(tokens[i]);
  }
  return out;
}

export function afterMerges(n: number): [string[], number][] {
  let words: [string[], number][] = CORPUS.map(([w, c]) => [w.split(""), c]);
  for (let i = 0; i < n; i++) {
    const best = bestPair(words);
    if (!best) break;
    words = words.map(([t, c]) => [mergePair(t, best.pair), c]);
  }
  return words;
}
