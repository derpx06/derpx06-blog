"use client";

import Link from "next/link";
import { useState } from "react";
import s from "@/app/home.module.scss";
import { markOf, type Tone } from "./tone";

export type BrowseItem = { href: string; title: string; kind: string; tag: string; tone: Tone; date: string };

/** "Browse by what you're stuck on": tag chips filter a compact list of pieces. */
export function TopicBrowser({ items, tags }: { items: BrowseItem[]; tags: { tag: string; tone: Tone; count: number }[] }) {
  const [topic, setTopic] = useState("All");
  const shown = (topic === "All" ? items : items.filter((i) => i.tag === topic)).slice(0, 8);
  return (
    <>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would bring browser chrome to a chip row */}
      <div role="group" aria-label="Filter by topic" className={s.chips}>
        {[{ tag: "All", tone: null, count: items.length }, ...tags].map((c) => (
          <button key={c.tag} type="button" className={s.chip} aria-pressed={topic === c.tag} data-tone={c.tone ?? "ink"} onClick={() => setTopic(c.tag)}>
            <span className={s.dot} />{c.tag}<span className={s.chipN}>{c.count}</span>
          </button>
        ))}
      </div>
      <div className={s.browseGrid}>
        {shown.map((p) => (
          <Link key={p.href} href={p.href} className={s.browseItem} data-tone={p.tone}>
            <span className={s.browseMark}>{markOf(p.title)}</span>
            <span className={s.browseText}>
              <span className={s.browseTitle}>{p.title}</span>
              <span className={s.browseMeta}>{p.kind} · {p.date}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
