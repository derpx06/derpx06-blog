"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { AdminEdit } from "@/components/site/AdminEdit";
import { Icon } from "@/components/site/icons";
import type { PixelName } from "@/components/site/Pixel";
import { Reveal } from "@/components/site/Reveal";
import { Sticker } from "@/components/site/Sticker";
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
  unit: string; // "essays"
  title: string;
  accent: string;
  desc: string;
  search: string;
  tone: Tone;
  /** [sprite, size, tilt, top, right] — stickers on the header band, right side only. */
  stickers?: [PixelName, number, number, number | string, number | string][];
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
  const chips: [string, number][] = [["All", items.length], ...counts];

  const query = q.trim();
  const shown = items.filter((it) => (tag === "All" || it.tag === tag) && matches(it, query));
  const filtered = shown.length !== items.length;
  // The lead piece is only "latest" while nothing is filtered out.
  // Unfiltered, the lead card is a slideshow of the latest few; filtered, it is just the best match.
  const slides = filtered ? shown.slice(0, 1) : shown.slice(0, 4);
  const rest = shown.slice(slides.length);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  // biome-ignore lint/correctness/useExhaustiveDependencies: restart on a new slide list
  useEffect(() => { setSlide(0); }, [count, tag, query]);
  useEffect(() => {
    if (count < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setSlide((i) => (i + 1) % count), 6000);
    return () => clearInterval(id);
  }, [count, paused]);
  const feat = slides[Math.min(slide, count - 1)];
  const reset = () => { setQ(""); setTag("All"); };

  return (
    <div style={toneVars(cfg.tone)}>
      <header className={s.head}>
        {cfg.stickers?.map(([n, size, rot, top, right], i) => (
          <Sticker key={n} name={n} size={size} rotate={rot} float={i === 0} className={`${s.stk} ${i > 1 ? "" : s.keep}`} style={{ top, right }} />
        ))}
        <div className={`wrap ${s.headIn}`}>
          <h1 className={s.h1}>{cfg.title} <span className={s.mk}>{cfg.accent}</span></h1>
          <p className={s.desc}>{cfg.desc}</p>
          <div className={s.tools}>
            <label className={s.search}>
              <Icon name="search" size={18} />
              <span className="srOnly">{cfg.search}</span>
              <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={cfg.search} />
              {q ? (
                <button type="button" className={s.clear} aria-label="Clear search" onClick={() => setQ("")}><Icon name="x" size={14} /></button>
              ) : (
                <kbd>/</kbd>
              )}
            </label>
            <span className={s.count} aria-live="polite">
              <b>{filtered ? shown.length : items.length}</b> {filtered ? `of ${items.length} ` : ""}{cfg.unit}
            </span>
            {cfg.adminHref && <span className={s.admin}><AdminEdit href={cfg.adminHref} variant="mini" /></span>}
          </div>
          <fieldset className={s.chips} aria-label="Filter by topic">
            {chips.map(([k, n]) => (
              <button key={k} type="button" className={s.chip} aria-pressed={tag === k} onClick={() => setTag(k)}>{k}<small>{n}</small></button>
            ))}
          </fieldset>
        </div>
      </header>

      <section className={s.body} aria-label={cfg.title}>
        <div className={`wrap ${s.bodyIn}`}>
          {feat && (
            <Reveal>
              <div className={s.featWrap}>
              <Sticker name="rocket" size={48} rotate={-12} className={s.stk} style={{ top: -22, left: -14 }} />
              <article key={feat.slug} className={s.feat} style={tone(feat.tag)} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
                <div className={s.featMedia}>
                  {feat.image ? (
                    // biome-ignore lint/performance/noImgElement: SVG diagrams, object-fit contain
                    <img src={feat.image} alt="" loading="lazy" />
                  ) : (
                    <span className={s.initial} aria-hidden="true">{markOf(feat.title)}</span>
                  )}
                  <span className={s.save}><SaveIcon piece={saveTarget(feat)} /></span>
                </div>
                <div className={s.featBody}>
                  <span className={s.tag}>{filtered ? feat.tag : `Latest · ${feat.tag}`}</span>
                  <Link href={feat.href} className={s.featTitle}>{feat.title}</Link>
                  <p className={s.summary}>{feat.summary}</p>
                  <span className={s.featFoot}>
                    <span className="btn btnPrimary btnLg">Read it</span>
                    <span className={s.date}>{formatShortDate(feat.publishedAt)} · {feat.minutes} min</span>
                  </span>
                  {count > 1 && (
                    <span className={s.dots} role="group" aria-label="Choose a featured article">
                      {slides.map((sl, i) => (
                        <button key={sl.slug} type="button" className={s.dot} aria-label={`Show: ${sl.title}`} aria-current={i === slide} onClick={() => setSlide(i)} />
                      ))}
                    </span>
                  )}
                </div>
              </article>
              </div>
            </Reveal>
          )}

          {shown.length === 0 && (
            <div className={s.empty}>
              <Sticker name="err404" size={64} rotate={-6} />
              <b>Nothing matches &ldquo;{query || tag}&rdquo;</b>
              <span>Try a shorter word, or clear the filters to see all {items.length} {cfg.unit}.</span>
              <button type="button" className="btn btnPrimary" onClick={reset}>Clear filters</button>
            </div>
          )}

          <div className={s.grid}>
            {rest.map((it, i) => (
              <Reveal key={it.slug} delay={(i % 3) * 70}>
                <article className={s.cardItem} style={tone(it.tag)}>
                  <div className={s.media}>
                    <Cover it={it} />
                    <span className={s.save}><SaveIcon piece={saveTarget(it)} /></span>
                  </div>
                  <div className={s.cardBody}>
                    <span className={s.tag}>{it.tag}</span>
                    <Link href={it.href} className={s.title}>{it.title}</Link>
                    <p className={s.summary}>{it.summary}</p>
                    <span className={s.cardFoot}><span>{formatShortDate(it.publishedAt)} · {it.minutes} min</span><b>Read →</b></span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function WritingList({ items, adminHref }: { items: ListItem[]; adminHref?: string }) {
  return (
    <ListPage
      items={items}
      cfg={{
        unit: "articles",
        title: "Articles on how things",
        accent: "work inside.",
        desc: "Simple articles on how databases, servers and the internet work under the hood, and how big systems grow. Each one starts from a question you have probably wondered about.",
        search: "Search articles",
        tone: "amber",
        stickers: [["terminal", 58, 8, 34, "7%"], ["bug", 46, -12, 150, "18%"], ["mug", 42, 11, 76, "27%"]],
        adminHref,
      }}
    />
  );
}
