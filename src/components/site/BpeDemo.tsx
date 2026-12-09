"use client";

import { useState } from "react";
import { CORPUS, afterMerges, bestPair } from "@/lib/bpe";
import s from "./demo.module.scss";

const MAX = 6;

/** Watch a tokenizer learn: glue the most common neighbours, again and again. */
export function BpeDemo() {
  const [step, setStep] = useState(0);
  const words = afterMerges(step);
  const next = step < MAX ? bestPair(words) : null;
  const learned = Array.from({ length: step }, (_, i) => bestPair(afterMerges(i))?.pair.join("") ?? "");

  return (
    <figure className={s.demo}>
      <p className={s.title}>Four words, and how often each one appears</p>
      <div className={s.words}>
        {words.map(([tokens], w) => (
          <div key={CORPUS[w][0]} className={s.word}>
            <span className={s.times}>{CORPUS[w][1]}×</span>
            {tokens.map((t, i) => {
              const hot = next && ((t === next.pair[0] && tokens[i + 1] === next.pair[1]) || (t === next.pair[1] && tokens[i - 1] === next.pair[0]));
              // biome-ignore lint/suspicious/noArrayIndexKey: a tile is its position
              return <span key={`${i}-${t}`} className={`${s.tile} ${t.length > 1 ? s.glued : ""} ${hot ? s.hot : ""}`}>{t}</span>;
            })}
          </div>
        ))}
      </div>
      <p className={s.says} aria-live="polite">
        {next ? <>Most common neighbours: <b>{next.pair[0]}</b> + <b>{next.pair[1]}</b>, seen {next.count} times.</> : <>Done. The tokenizer learned {MAX} new pieces.</>}
      </p>
      <p className={s.note}>New pieces so far: {learned.join(", ") || "none yet"}</p>
      <div className={s.controls}>
        <button type="button" onClick={() => setStep(step + 1)} disabled={!next}>Glue them</button>
        <button type="button" onClick={() => setStep(0)} disabled={step === 0}>Start over</button>
      </div>
    </figure>
  );
}
