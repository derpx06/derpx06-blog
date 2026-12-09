/** The tiny Bloom filter behind the article demo: 16 bits, 3 different positions per word. */
export const BLOOM_BITS = 16;

export function bloomPositions(word: string): number[] {
  const text = word.trim().toLowerCase();
  const taken: number[] = [];
  for (let seed = 0; taken.length < 3; seed++) {
    let h = 2166136261 ^ (seed * 374761393); // FNV-1a, one seed per position
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    const p = ((h ^ (h >>> 15)) >>> 0) % BLOOM_BITS;
    if (!taken.includes(p)) taken.push(p);
  }
  return taken;
}

export function bloomCheck(added: string[], word: string): "no" | "yes" | "fooled" {
  const on = new Set(added.flatMap(bloomPositions));
  if (!bloomPositions(word).every((p) => on.has(p))) return "no";
  return added.includes(word.trim().toLowerCase()) ? "yes" : "fooled";
}
