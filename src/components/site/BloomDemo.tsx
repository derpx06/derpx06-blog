"use client";

import { useState } from "react";
import { BLOOM_BITS, bloomCheck, bloomPositions } from "@/lib/bloom";
import s from "./bloom-demo.module.scss";

const START = ["priya", "rahul"];
const CROWD = ["aisha", "vikram", "meera", "kabir"];

type Last = { word: string; kind: "added" | "no" | "yes" | "fooled"; tick: number };

/** Playable Bloom filter: add names, check names, try to fool it. */
export function BloomDemo() {
  const [added, setAdded] = useState(START);
  const [word, setWord] = useState("");
  const [last, setLast] = useState<Last | null>(null);
  const on = new Set(added.flatMap(bloomPositions));
  const looked = last ? bloomPositions(last.word) : [];
  const clean = word.trim().toLowerCase();

  const run = (kind: "add" | "check", value = clean) => {
    if (!value) return;
    const tick = (last?.tick ?? 0) + 1; // restarts the animation on every click
    if (kind === "add") {
      if (!added.includes(value)) setAdded([...added, value]);
      setLast({ word: value, kind: "added", tick });
    } else setLast({ word: value, kind: bloomCheck(added, value), tick });
  };

  /** Finds a name that was never added but whose bits are all on. */
  const fool = () => {
    for (let i = 1; i < 5000; i++) {
      const name = `guest${i}`;
      if (bloomCheck(added, name) === "fooled") {
        setWord(name);
        return run("check", name);
      }
    }
  };

  const says = !last
    ? "Type a name. Then add it, or check it."
    : last.kind === "added"
      ? `Added "${last.word}". Its 3 switches are now ON.`
      : last.kind === "no"
        ? `"${last.word}"? Definitely not here. One of its switches is still off.`
        : last.kind === "yes"
          ? `"${last.word}"? Probably yes. And it really was added.`
          : `"${last.word}"? Probably yes... but nobody added it. You fooled the filter!`;

  return (
    <figure className={s.demo}>
      <form className={s.controls} onSubmit={(e) => { e.preventDefault(); run("check"); }}>
        <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="try: priya" aria-label="A name" maxLength={20} />
        <button type="submit">Check</button>
        <button type="button" onClick={() => run("add")}>Add</button>
      </form>

      <p className={s.recipe}>
        {last ? <><b>{last.word}</b> uses switches {looked.map((p) => <i key={p}>{p + 1}</i>)}</> : <>Every name gets its own 3 switches out of {BLOOM_BITS}.</>}
      </p>

      <div className={s.bits} aria-hidden="true">
        {Array.from({ length: BLOOM_BITS }, (_, i) => {
          const hit = looked.includes(i);
          return (
            <span
              key={hit ? `${i}-${last?.tick}` : i}
              className={`${s.bit} ${on.has(i) ? s.on : ""} ${hit ? (on.has(i) ? s.hit : s.miss) : ""}`}
              style={{ "--d": `${Math.max(0, looked.indexOf(i)) * 160}ms` } as React.CSSProperties}
            >
              {on.has(i) ? "ON" : ""}
              <small>{i + 1}</small>
            </span>
          );
        })}
      </div>

      <p className={`${s.says} ${last ? s[last.kind] : ""}`} aria-live="polite">{says}</p>

      <p className={s.inside}>
        <b>Added so far ({added.length}):</b> {added.join(", ") || "nothing"}
      </p>
      <div className={s.controls}>
        <button type="button" onClick={() => { setAdded([...new Set([...added, ...CROWD])]); setLast(null); }}>Crowd it with 4 more names</button>
        <button type="button" onClick={fool} disabled={added.length < 4}>Fool it for me</button>
        <button type="button" onClick={() => { setAdded([]); setLast(null); setWord(""); }}>Empty it</button>
      </div>
      <figcaption>A real filter has millions of bits. This one has 16, so you can watch it.</figcaption>
    </figure>
  );
}
