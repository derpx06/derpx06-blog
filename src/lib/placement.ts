/** Pure placement maths for <KeyShuffle>. Deterministic: no Math.random. */
export const hash = (k: number) => ((k * 2654435761) >>> 0) % 360;
/** Fixed ring angle of server i; adding a server never moves the others. */
export const nodeAngle = (i: number) => hash(i + 101);

export const modPlace = (key: number, n: number) => key % n;

/** First server clockwise from the key's angle, wrapping past 360. */
export function ringPlace(key: number, n: number) {
  const a = hash(key);
  let best = -1;
  let first = 0;
  for (let i = 0; i < n; i++) {
    const angle = nodeAngle(i);
    if (angle >= a && (best < 0 || angle < nodeAngle(best))) best = i;
    if (angle < nodeAngle(first)) first = i;
  }
  return best < 0 ? first : best;
}

export type Place = (key: number, n: number) => number;

export const movedKeys = (keys: number, from: number, to: number, place: Place) =>
  Array.from({ length: keys }, (_, k) => k).filter((k) => place(k, from) !== place(k, to));
