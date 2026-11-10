"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminEdit } from "@/components/site/AdminEdit";
import { Icon } from "@/components/site/icons";
import { useReader } from "@/components/site/ReaderProvider";
import { type CourseData, summarize } from "./course-data";
import s from "./learn.module.scss";

export function CourseClient({ course }: { course: CourseData }) {
  const { ready, signedIn, lessons } = useReader();
  const done = ready ? (lessons[course.slug]?.done ?? []) : [];
  const isDone = (slug: string) => done.includes(slug);
  const sm = summarize(course, done);
  const started = sm.doneCount > 0;
  const nextPart = sm.next ? course.parts.findIndex((p) => p.lessons.some((l) => l.slug === sm.next?.slug)) : 0;

  const [open, setOpen] = useState<number[]>([0]);
  // Progress lands after mount; open the part the reader is actually on once it does.
  // biome-ignore lint/correctness/useExhaustiveDependencies: run once when progress arrives, not on every tick
  useEffect(() => {
    if (ready) setOpen([nextPart]);
  }, [ready]);

  const target = sm.next ?? sm.first;
  const cta = !started ? "Start from lesson 1 →" : sm.next ? `Continue: ${sm.next.title} →` : "Review from lesson 1 →";
  const stats: [string, string | number][] = [["Parts", course.parts.length], ["Lessons", course.total], ["Completed", sm.doneCount], ["Parts finished", `${sm.partsDone}/${course.parts.length}`]];

  return (
    <div className={`wrap ${s.course}`}>
      <header className={s.courseHead}>
        <div className={s.courseCopy}>
          <nav aria-label="Breadcrumb" className={s.crumbs}>
            <Link href="/learn">Notes</Link><span aria-hidden="true">/</span><span aria-current="page">Course</span>
          </nav>
          <h1 className={s.h1}>{course.title}</h1>
          <p className={s.lede}>{course.description}</p>
          <div className={s.ctas}>
            {target && <Link href={target.href} className={`${s.btn} ${s.btnLg}`}>{cta}</Link>}
            <a href="#syllabus" className={s.btnGhost}>View syllabus</a>
            <AdminEdit href={`/admin/courses/${course.slug}`} />
          </div>
        </div>
        <dl className={s.stats}>
          {stats.map(([k, v]) => (
            <div key={k} className={s.stat}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </header>

      <div className={s.track}>
        <div className={s.trackRow}>
          <span>Your progress</span>
          <span>
            {ready && !signedIn ? <Link href={`/signin?next=/learn/${course.slug}`}>Sign in to track progress</Link> : `${sm.doneCount} of ${course.total} lessons`}
          </span>
        </div>
        <div className={s.bar} role="progressbar" aria-valuenow={sm.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress">
          <div style={{ width: `${sm.pct}%` }} />
        </div>
      </div>

      <section id="syllabus" aria-label="Syllabus" className={s.syllabus}>
        {course.parts.map((p, pi) => {
          const d = p.lessons.filter((l) => isDone(l.slug)).length;
          const isOpen = open.includes(pi);
          return (
            <div key={p.title} className={s.part}>
              <button type="button" className={s.partBtn} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? open.filter((x) => x !== pi) : [...open, pi])}>
                <span className={s.partNum}>{String(pi + 1).padStart(2, "0")}</span>
                <span className={s.partName}>{p.title}</span>
                <span className={s.partCount}>{d}/{p.lessons.length}</span>
                <Icon name="chevronDown" size={16} className={`${s.chev} ${isOpen ? s.chevOpen : ""}`} />
              </button>
              {isOpen && (
                <ol className={s.lessons}>
                  {p.lessons.map((l, li) => {
                    const on = isDone(l.slug);
                    return (
                      <li key={l.slug}>
                        <Link href={l.href} className={s.lesson}>
                          <span className={s.state}>
                            {on ? <Icon name="check" size={15} strokeWidth={2.4} aria-label="Completed" /> : <span className={s.todo} />}
                          </span>
                          <span className={s.lessonTitle}>{l.title}{sm.next?.slug === l.slug && started && <span className={s.next}>Up next</span>}</span>
                          <span className={s.lessonNo}>{pi + 1}.{li + 1}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
