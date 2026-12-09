"use client";

import { useState } from "react";
import { type Counter, merge, total } from "@/lib/demo-logic";
import { Pixel } from "./Pixel";
import s from "./demo.module.scss";

const PHONES = ["Your phone", "Friend's phone"];

/** Two phones count likes while offline, then sync without losing or doubling any. */
export function CrdtDemo() {
  const [state, setState] = useState<Counter[]>([[0, 0], [0, 0]]);
  const [synced, setSynced] = useState(0);

  const like = (i: number) => {
    setSynced(0);
    setState(state.map((c, j) => (j === i ? ([c[0] + (i === 0 ? 1 : 0), c[1] + (i === 1 ? 1 : 0)] as Counter) : c)));
  };
  const sync = () => {
    const both = merge(state[0], state[1]);
    setState([both, both]);
    setSynced(synced + 1);
  };

  const says = synced > 1
    ? "Synced again, and nothing changed. Syncing twice is harmless."
    : synced === 1
      ? `Both phones now say ${total(state[0])}. No like was lost or counted twice.`
      : "Tap likes on both phones. They are offline, so they disagree.";

  return (
    <figure className={s.demo}>
      <div className={s.phones}>
        {PHONES.map((name, i) => (
          <div key={name} className={s.phone}>
            <Pixel name={i === 0 ? "laptop" : "robot"} size={34} tone={i === 0 ? "amber" : "teal"} />
            <b className={s.count} key={total(state[i])}>{total(state[i])}</b>
            <span>{name}</span>
            <small>mine {state[i][i]} · theirs {state[i][1 - i]}</small>
            <button type="button" onClick={() => like(i)}>♥ Like</button>
          </div>
        ))}
      </div>
      <p className={s.says} aria-live="polite">{says}</p>
      <div className={s.controls}>
        <button type="button" onClick={sync}>Sync the phones</button>
        <button type="button" onClick={() => { setState([[0, 0], [0, 0]]); setSynced(0); }}>Start over</button>
      </div>
    </figure>
  );
}
