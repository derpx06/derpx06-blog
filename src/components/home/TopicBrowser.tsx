"use client";

import Link from "next/link";
import { useState } from "react";
import s from "@/app/home.module.scss";
import { toneOf } from "@/lib/tone";

export type BrowseItem = { href: string; title: string; kind: string; tag: string; date: string; summary: string; image: string; minutes: number };

/** Tag chips filter a grid of piece cards. */
export function TopicBrowser({ items, tags }: { items: BrowseItem[]; tags: { tag: string; count: number }[] }) {
  const [topic, setTopic] = useState("All");
  const shown = (topic === "All" ? items : items.filter((i) => i.tag === topic)).slice(0, 9);
  return (
    <div className={s.browse}>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would bring browser chrome to a chip row */}
      <div role="group" aria-label="Filter by topic" className={s.chips}>
        {[{ tag: "All", count: items.length }, ...tags].map((c) => (
          <button key={c.tag} type="button" className={s.chip} data-tone={c.tag === "All" ? "violet" : toneOf(c.tag)} aria-pressed={topic === c.tag} onClick={() => setTopic(c.tag)}>
            {c.tag}<span className={s.chipN}>{c.count}</span>
          </button>
        ))}
      </div>
      <ul className={s.cards}>
        {shown.map((p) => (
          <li key={p.href}>
            <Link href={p.href} className={s.tCard}>
              <span className={s.tImg} data-tone={toneOf(p.tag)} style={p.image ? { backgroundImage: `url(${p.image})` } : undefined}>
                {!p.image && <b>{p.title.charAt(0)}</b>}
              </span>
              <span className={s.tBody}>
                <span className={s.tMeta}>
                  <span className={s.tTag} data-tone={toneOf(p.tag)}>{p.tag}</span>
                  <span className={s.mono}>{p.kind} · {p.minutes} min</span>
                </span>
                <span className={s.tTitle}>{p.title}</span>
                <span className={s.tSum}>{p.summary}</span>
                <span className={`${s.mono} ${s.tDate}`}>{p.date}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
