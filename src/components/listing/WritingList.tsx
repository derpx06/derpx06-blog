"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { AdminEdit } from "@/components/site/AdminEdit";
import { Icon } from "@/components/site/icons";
import type { Piece } from "@/lib/pieces";
import { formatShortDate } from "@/lib/pieces";
import { SaveIcon } from "./SaveIcon";
import s from "./listing.module.scss";

/** A `Piece` whose image has already been through `resolveImage` on the server. */
export type ListItem = Omit<Piece, "image"> & { image: string | null };

type Tone = "violet" | "amber" | "teal" | "blue" | "rose";
const TONES: Tone[] = ["violet", "amber", "teal", "blue", "rose"];
const TAG_TONE: Record<string, Tone> = {
  Databases: "amber", "Distributed Systems": "teal", Agents: "blue", "LLM Systems": "violet", Evaluation: "amber", Retrieval: "blue",
  Models: "violet", "AI Interpretability": "rose", Architectures: "violet", Inference: "violet", Foundations: "rose", "Fine-tuning": "teal",
  Scaling: "blue", Vision: "rose", Reasoning: "rose",
};

/** Tag -> soft/ink/dot colour vars. Unknown tags get a stable colour from their name. */
const toneVars = (t: Tone): CSSProperties => {
  const [soft, ink, dot] = t === "violet" ? ["accSoft", "accInk", "acc"] : [`${t}Soft`, `${t}Ink`, t];
  return { "--t": `var(--${soft})`, "--k": `var(--${ink})`, "--d": `var(--${dot})` } as CSSProperties;
};
const tone = (tag: string) => toneVars(TAG_TONE[tag] ?? TONES[[...tag].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length]);

const SKIP = /^(the|a|an|i|your|what|why|how|inside)$/i;
const markOf = (title: string) => (title.replace(/[^A-Za-z0-9 -]/g, "").split(/[ -]/).find((w) => w && !SKIP.test(w)) ?? title).slice(0, 2);

const matches = (it: ListItem, q: string) => !q || [it.title, it.summary, it.tag].join(" ").toLowerCase().includes(q.toLowerCase());

/** Opens the list on the topic named in `?tag=`, which is how the home page's topic chips arrive. */
function useTagFromUrl(items: ListItem[], setTag: (tag: string) => void) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: read once on arrival, not on every items change
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("tag");
    if (wanted && items.some((it) => it.tag === wanted)) setTag(wanted);
  }, []);
}

export type ListConfig = {
  eyebrow: string; // "Writing"
  unit: string; // "essays"
  title: string;
  accent: string;
  desc: string;
  search: string;
  note: string;
  tone: Tone;
  adminHref?: string;
};

const saveTarget = (it: ListItem) => ({ slug: it.slug, href: it.href, title: it.title, minutes: it.minutes });

function Cover({ it }: { it: ListItem }) {
  // biome-ignore lint/performance/noImgElement: SVG diagrams, object-fit contain
  return it.image ? <img src={it.image} alt="" loading="lazy" /> : <span className={s.initial} aria-hidden="true">{markOf(it.title)}</span>;
}

export function ListPage({ items, cfg }: { items: ListItem[]; cfg: ListConfig }) {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("All");
  const input = useRef<HTMLInputElement>(null);
  useTagFromUrl(items, setTag);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !["INPUT", "TEXTAREA"].includes(el?.tagName ?? "") && !el?.isContentEditable) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const it of items) if (it.tag) m.set(it.tag, (m.get(it.tag) ?? 0) + 1);
    return [...m];
  }, [items]);
  const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const chips: [string, number][] = [["All", items.length], ...counts];

  const query = q.trim();
  const shown = items.filter((it) => (tag === "All" || it.tag === tag) && matches(it, query));
  const [feat, ...rest] = shown;
  const recent = items.slice(0, 3);
  const reset = () => { setQ(""); setTag("All"); };

  return (
    <div className={`wrap ${s.page}`} style={toneVars(cfg.tone)}>
      <header className={s.head} style={{ "--g": cfg.tone === "violet" ? "var(--accMark)" : "var(--amberSoft)" } as CSSProperties}>
        <div className={s.glow} aria-hidden="true" />
        <div className={s.copy}>
          <span className={s.badge}><i />{cfg.eyebrow} · {items.length} {cfg.unit}</span>
          <h1 className={s.h1}>{cfg.title} <span>{cfg.accent}</span></h1>
          <p className={s.desc}>{cfg.desc}</p>
          <label className={s.search}>
            <Icon name="search" size={17} />
            <span className="srOnly">{cfg.search}</span>
            <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={cfg.search} />
            {q ? (
              <button type="button" className={s.clear} aria-label="Clear search" onClick={() => setQ("")}><Icon name="x" size={14} /></button>
            ) : (
              <kbd>/</kbd>
            )}
          </label>
          <div className={s.stats}>
            {top.map(([t, n]) => (
              <span key={t} style={tone(t)}><i />{t}<small>{n}</small></span>
            ))}
          </div>
        </div>
        {recent.length > 0 && (
          <section className={s.device} aria-label="Recently added">
            <div className={s.deviceTint} aria-hidden="true" />
            <div className={s.deviceBody}>
              <div className={s.notch} aria-hidden="true"><i /></div>
              <div className={s.deviceHead}><b>Recently added</b><span>{items.length} {cfg.unit}</span></div>
              {recent.map((it) => (
                <Link key={it.slug} href={it.href} className={s.recent} style={tone(it.tag)}>
                  <span className={s.mark} aria-hidden="true">{markOf(it.title)}</span>
                  <span className={s.recentText}><b>{it.title}</b><span>{[it.tag, formatShortDate(it.publishedAt)].filter(Boolean).join(" · ")}</span></span>
                </Link>
              ))}
            </div>
            <div className={s.note} aria-hidden="true"><b>How I write these</b><span>{cfg.note}</span></div>
          </section>
        )}
      </header>
      <div className={s.rule} />

      <fieldset className={s.chips} aria-label="Filter by topic">
        {chips.map(([k, n]) => (
          <button key={k} type="button" className={s.chip} aria-pressed={tag === k} onClick={() => setTag(k)}>{k}<small>{n}</small></button>
        ))}
        {cfg.adminHref && <span className={s.admin}><AdminEdit href={cfg.adminHref} variant="mini" /></span>}
      </fieldset>

      <p className="srOnly" aria-live="polite">{shown.length} of {items.length} {cfg.unit}</p>

      {feat && (
        <article className={s.feat} style={tone(feat.tag)}>
          <div className={s.featMedia}>
            {feat.image ? (
              // biome-ignore lint/performance/noImgElement: SVG diagrams, object-fit contain
              <img src={feat.image} alt="" loading="lazy" />
            ) : (
              <span className={s.featMark}><span className={s.initial} aria-hidden="true">{markOf(feat.title)}</span><span>{feat.tag}</span></span>
            )}
            <span className={s.latest}>LATEST</span>
            <span className={s.save}><SaveIcon piece={saveTarget(feat)} /></span>
          </div>
          <div className={s.featBody}>
            <span className={s.tag}>{feat.tag}</span>
            <Link href={feat.href} className={s.featTitle}>{feat.title}</Link>
            <span className={s.summary}>{feat.summary}</span>
            <span className={s.featFoot}>
              <span className={s.featBtn}>Read the notes →</span>
              <span className={s.date}>{formatShortDate(feat.publishedAt)} · {feat.minutes} min</span>
            </span>
          </div>
        </article>
      )}

      {shown.length === 0 && (
        <div className={s.empty}>
          <b>Nothing matches &ldquo;{query || tag}&rdquo;</b>
          <span>Try a shorter word, or clear the filters to see everything again.</span>
          <button type="button" onClick={reset}>Clear search</button>
        </div>
      )}

      <div className={s.grid}>
        {rest.map((it) => (
          <article key={it.slug} className={s.cardItem} style={tone(it.tag)}>
            <div className={s.media}>
              <Cover it={it} />
              <span className={s.save}><SaveIcon piece={saveTarget(it)} /></span>
            </div>
            <div className={s.cardBody}>
              <span className={s.tag}>{it.tag}</span>
              <Link href={it.href} className={s.title}>{it.title}</Link>
              <p className={s.summary}>{it.summary}</p>
              <span className={s.cardFoot}><span>{formatShortDate(it.publishedAt)}</span><b>Read →</b></span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function WritingList({ items, adminHref }: { items: ListItem[]; adminHref?: string }) {
  return (
    <ListPage
      items={items}
      cfg={{
        eyebrow: "Writing",
        unit: "essays",
        title: "Essays on what I",
        accent: "got wrong.",
        desc: "Essays on things I've been figuring out — distributed systems, databases, infrastructure. Each one starts from something I got wrong.",
        search: "Search essays",
        note: "Start from a mistake I made, then work out why it happened.",
        tone: "amber",
        adminHref,
      }}
    />
  );
}
