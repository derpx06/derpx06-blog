"use client";

import Link from "next/link";
import { AdminEdit } from "@/components/site/AdminEdit";
import { Reveal } from "@/components/site/Reveal";
import { Sticker } from "@/components/site/Sticker";
import type { PixelName } from "@/components/site/Pixel";
import { useReader } from "@/components/site/ReaderProvider";
import { type CourseData, summarize } from "./course-data";
import s from "./learn.module.scss";

const stickerFor = (title: string, i: number): PixelName =>
  /data|sql|mongo|redis|storage/i.test(title) ? "database" : /system|distribut|network|cloud/i.test(title) ? "laptop" : (["terminal", "git", "chip", "bug"] as const)[i % 4];

export function LearnClient({ courses }: { courses: CourseData[] }) {
  const { ready, lessons } = useReader();
  const total = courses.reduce((n, c) => n + c.total, 0);

  return (
    <>
      <header className={s.indexHead} data-tone="teal">
        <Sticker name="terminal" size={58} rotate={-8} tone="teal" className={s.headSticker} />
        <Sticker name="mug" size={44} rotate={10} tone="amber" className={s.headSticker2} />
        <div className={`wrap ${s.indexHeadIn}`}>
          <h1 className={s.h1}>Study <mark className={s.mark}>notebooks</mark></h1>
          <p className={s.lede}>
            The notes I keep while working through a topic, in the order I learned it. {courses.length} notebooks, {total} lessons so far.
            Follow along if you are studying the same thing.
          </p>
          <span className={s.admin}><AdminEdit href="/admin/courses" label="Edit courses" /></span>
        </div>
      </header>

      <section className={s.books} data-tone="teal" aria-label="Notebooks">
        <div className={`wrap ${s.booksIn}`}>
          {courses.length === 0 && (
            <div className={s.empty}><b>No notebooks yet</b><span>The first one is being written. Check back soon.</span></div>
          )}
          {courses.map((c, i) => {
            const sm = summarize(c, ready ? (lessons[c.slug]?.done ?? []) : []);
            const started = sm.doneCount > 0;
            const target = (started && sm.next) || sm.first;
            const pi = sm.next ? c.parts.findIndex((p) => p.lessons.some((l) => l.slug === sm.next?.slug)) : -1;
            const li = pi >= 0 ? c.parts[pi].lessons.findIndex((l) => l.slug === sm.next?.slug) : -1;
            const cta = !started ? "Open notebook" : sm.next ? `Continue at ${pi + 1}.${li + 1}` : "Review notebook";
            return (
              <Reveal key={c.slug} delay={i * 60}>
                <article className={`${s.book} ${i % 2 ? s.flip : ""}`} data-tone={(["teal", "violet", "amber", "rose"] as const)[i % 4]}>
                  <span className={s.cover}>
                    <Sticker name={stickerFor(c.title, i)} size={54} rotate={i % 2 ? 11 : -10} tone={(["teal", "violet", "amber", "rose"] as const)[i % 4]} className={s.coverSticker} />
                    <span className={s.sheet} aria-hidden="true">
                      <span className={s.rings}>{Array.from({ length: 7 }, (_, k) => <i key={k} />)}</span>
                      <span className={s.sheetTitle}>{c.title}</span>
                      <span className={s.sheetRows}>
                        {c.parts.flatMap((p) => p.lessons).slice(0, 4).map((l, k) => (
                          <span key={l.slug} className={s.sheetRow}>
                            <b>{String(k + 1).padStart(2, "0")}</b>
                            <span>{l.title}</span>
                          </span>
                        ))}
                      </span>
                      <span className={s.sheetFoot}>First lessons · {c.total} in total</span>
                    </span>
                  </span>
                  <div className={s.bookBody}>
                    <span className={s.meta}>{c.parts.length} parts · {c.total} lessons</span>
                    <Link href={`/learn/${c.slug}`} className={s.bookTitle}>{c.title}</Link>
                    <p className={s.bookDesc}>{c.description}</p>
                    <ul className={s.outline} aria-label={`${c.title} parts`}>
                      {c.parts.slice(0, 5).map((p) => (
                        <li key={p.title}><span>{p.title}</span><small>{p.lessons.length}</small></li>
                      ))}
                      {c.parts.length > 5 && <li className={s.more}><span>+ {c.parts.length - 5} more parts</span></li>}
                    </ul>
                    <div className={s.bookFoot}>
                      {target && <Link href={target.href} className={`btn ${started ? "btnAccent" : "btnPrimary"} btnLg ${s.front}`}>{cta}</Link>}
                      {started && (
                        <span className={s.mini}>
                          <span className={s.miniBar} role="progressbar" aria-valuenow={sm.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${c.title} progress`}><i style={{ width: `${sm.pct}%` }} /></span>
                          <span>{sm.doneCount} / {c.total} done</span>
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
