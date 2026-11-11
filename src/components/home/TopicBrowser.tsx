"use client";

import Link from "next/link";
import { useState } from "react";
import s from "@/app/home.module.scss";

export type BrowseItem = { href: string; title: string; kind: string; tag: string; date: string };

/** Tag chips filter a compact list of pieces. */
export function TopicBrowser({ items, tags }: { items: BrowseItem[]; tags: { tag: string; count: number }[] }) {
  const [topic, setTopic] = useState("All");
  const shown = (topic === "All" ? items : items.filter((i) => i.tag === topic)).slice(0, 8);
  return (
    <div className={s.browse}>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would bring browser chrome to a chip row */}
      <div role="group" aria-label="Filter by topic" className={s.chips}>
        {[{ tag: "All", count: items.length }, ...tags].map((c) => (
          <button key={c.tag} type="button" className={s.chip} aria-pressed={topic === c.tag} onClick={() => setTopic(c.tag)}>
            {c.tag}<span className={s.chipN}>{c.count}</span>
          </button>
        ))}
      </div>
      <ul className={s.rows}>
        {shown.map((p) => (
          <li key={p.href}>
            <Link href={p.href} className={s.row}>
              <span className={s.rowTitle}>{p.title}</span>
              <span className={s.rowMeta}>{p.tag} · {p.kind} · {p.date}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
