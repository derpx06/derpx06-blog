"use client";

import Link from "next/link";
import { AdminEdit } from "@/components/site/AdminEdit";
import { useReader } from "@/components/site/ReaderProvider";
import { type CourseData, summarize } from "./course-data";
import s from "./learn.module.scss";

export function LearnClient({ courses }: { courses: CourseData[] }) {
  const { ready, lessons } = useReader();
  const total = courses.reduce((n, c) => n + c.total, 0);

  return (
    <div className={`wrap ${s.index}`}>
      <header className={s.indexHead}>
        <span className={s.eyebrow}>Notes · {courses.length} notebooks · {total} entries</span>
        <h1 className={s.h1}>My study notebooks</h1>
        <p className={s.lede}>The notes I keep while working through a topic, in the order I learned it. Follow along if you are studying the same thing.</p>
        <span className={s.admin}><AdminEdit href="/admin/courses" label="Edit courses" /></span>
      </header>

      <div className={s.books}>
        {courses.map((c) => {
          const sm = summarize(c, ready ? (lessons[c.slug]?.done ?? []) : []);
          const started = sm.doneCount > 0;
          const target = (started && sm.next) || sm.first;
          const pi = sm.next ? c.parts.findIndex((p) => p.lessons.some((l) => l.slug === sm.next?.slug)) : -1;
          const li = pi >= 0 ? c.parts[pi].lessons.findIndex((l) => l.slug === sm.next?.slug) : -1;
          const cta = !started ? "Open notebook" : sm.next ? `Continue at ${pi + 1}.${li + 1}` : "Review notebook";
          return (
            <article key={c.slug} className={s.book}>
              <span className={s.cover}>
                {c.image ? (
                  // biome-ignore lint/performance/noImgElement: cover art, fixed crop
                  <img src={c.image} alt="" loading="lazy" />
                ) : (
                  <span className={s.coverText} aria-hidden="true"><span>&gt;&gt;&gt;</span><span>{c.title}</span></span>
                )}
              </span>
              <div className={s.bookBody}>
                <span className={s.meta}>{c.parts.length} parts · {c.total} entries</span>
                <Link href={`/learn/${c.slug}`} className={s.bookTitle}>{c.title}</Link>
                <p className={s.bookDesc}>{c.description}</p>
                <div className={s.bookFoot}>
                  {target && <Link href={target.href} className={`${s.btn} ${s.front}`}>{cta}</Link>}
                  <span className={s.progress}>{started ? `${sm.doneCount} / ${c.total} done` : "Not started"}</span>
                </div>
              </div>
              <ul className={s.outline} aria-label={`${c.title} parts`}>
                {c.parts.map((p) => (
                  <li key={p.title}><span>{p.title}</span><small>{p.lessons.length}</small></li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}
