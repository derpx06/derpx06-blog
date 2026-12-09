"use client";

import { useState } from "react";
import { Pixel } from "./Pixel";
import s from "./demo.module.scss";

/** Add ten cents again and again: as a decimal number it drifts, as whole cents it does not. */
export function FloatDemo() {
  const [coins, setCoins] = useState(0);
  let dollars = 0;
  for (let i = 0; i < coins; i++) dollars += 0.1;
  const wrong = dollars !== (coins * 10) / 100;

  return (
    <figure className={s.demo}>
      <p className={s.title}>Drop 10-cent coins in. The same money, counted two ways.</p>
      <div className={s.jar} aria-hidden="true">
        {Array.from({ length: Math.min(coins, 20) }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a coin is its position
          <span key={i}><Pixel name="coin" size={26} /></span>
        ))}
      </div>
      <div className={s.meter}>
        <span className={wrong ? s.bad : ""}><b className={s.long}>{String(dollars)}</b>counted in dollars (0.1 + 0.1 + ...)</span>
        <span><b className={s.long}>{coins * 10}</b>counted in whole cents</span>
      </div>
      <p className={s.says} aria-live="polite">
        {coins === 0 ? "Press the button three times and watch the left side." : wrong ? "The left side is off by a tiny bit. The computer cannot store 0.1 exactly." : "Both agree, for now."}
      </p>
      <div className={s.controls}>
        <button type="button" onClick={() => setCoins(coins + 1)} disabled={coins >= 20}>Add a coin</button>
        <button type="button" onClick={() => setCoins(0)} disabled={coins === 0}>Empty the jar</button>
      </div>
    </figure>
  );
}
