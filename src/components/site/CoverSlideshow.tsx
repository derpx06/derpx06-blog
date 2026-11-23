"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import s from "./coverSlideshow.module.scss";

export type Slide = { href: string; title: string; meta: string; summary: string; tag: string; image: string | null; tone: string };

/** The home hero's featured piece: rotates through the latest few, pauses on hover or focus, and never moves for reduced-motion readers. */
export function CoverSlideshow({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;

  useEffect(() => {
    if (n < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((v) => (v + 1) % n), 5500);
    return () => clearInterval(id);
  }, [n, paused]);

  const cur = slides[Math.min(i, n - 1)];
  if (!cur) return null;
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover only pauses the rotation
    <div className={s.show} data-tone={cur.tone} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <Link key={cur.href} href={cur.href} className={s.slide}>
        <span className={s.img} style={cur.image ? { backgroundImage: `url(${cur.image})` } : undefined}>
          {!cur.image && <b>{cur.title.charAt(0)}</b>}
        </span>
        <span className={s.cap}>
          <span className={s.tag}>{cur.tag ? `New · ${cur.tag}` : "New"}</span>
          <span className={s.title}>{cur.title}</span>
          {cur.summary && <span className={s.sum}>{cur.summary}</span>}
          <span className={s.meta}>{cur.meta} <b>Read →</b></span>
        </span>
      </Link>
      {n > 1 && (
        <span className={s.dots} role="group" aria-label="Choose a featured piece">
          {slides.map((sl, k) => (
            <button key={sl.href} type="button" className={s.dot} aria-label={`Show: ${sl.title}`} aria-current={k === i} onClick={() => setI(k)} />
          ))}
        </span>
      )}
    </div>
  );
}
