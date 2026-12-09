/** Small rules behind the article demos, kept apart so they can be tested. */

/** Raft: a leader needs more than half of ALL servers, alive or not. Returns the new leader or -1. */
export function electLeader(alive: boolean[], from = 0): number {
  const living = alive.filter(Boolean).length;
  if (living * 2 <= alive.length) return -1;
  for (let i = 1; i <= alive.length; i++) {
    const next = (from + i) % alive.length;
    if (alive[next]) return next;
  }
  return -1;
}

/** Grow-only counter: each phone keeps one slot per phone; merging keeps the bigger number. */
export type Counter = [number, number];
export const merge = (a: Counter, b: Counter): Counter => [Math.max(a[0], b[0]), Math.max(a[1], b[1])];
export const total = (c: Counter) => c[0] + c[1];
