"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminEdit } from "@/components/site/AdminEdit";
import { Icon } from "@/components/site/icons";
import { Reveal } from "@/components/site/Reveal";
import { Sticker } from "@/components/site/Sticker";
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
  const cta = !started ? "Start from lesson 1" : sm.next ? `Continue: ${sm.next.title}` : "Review from lesson 1";
  const stats: [string, string | number][] = [["Parts", course.parts.length], ["Lessons", course.total], ["Completed", sm.doneCount], ["Parts finished", `${sm.partsDone}/${course.parts.length}`]];
  const R = 54;
  const C = 2 * Math.PI * R;

  return (
    <>
      <header className={s.courseHead} data-tone="teal">
        <div className={`wrap ${s.courseHeadIn}`}>
          <div className={s.courseCopy}>
            <nav aria-label="Breadcrumb" className={s.crumbs}>
              <Link href="/learn">Notes</Link><span aria-hidden="true">/</span><span aria-current="page">{course.title}</span>
            </nav>
            <h1 className={s.courseH1}>{course.title}</h1>
            <p className={s.courseLede}>{course.description}</p>
            <div className={s.ctas}>
              {target && <Link href={target.href} className="btn btnAccent btnLg">{cta} <Icon name="arrowRight" size={16} /></Link>}
              <a href="#syllabus" className={`btn btnLg ${s.ghostDark}`}>View syllabus</a>
              <AdminEdit href={`/admin/courses/${course.slug}`} />
            </div>
          </div>
          {course.image ? (
            <span className={s.heroImg}>
              {/* biome-ignore lint/performance/noImgElement: cover art */}
              <img src={course.image} alt="" />
            </span>
          ) : null}
        </div>
      </header>

      <section className={s.track} aria-label="Your progress" data-tone="teal">
        <div className={`wrap ${s.trackIn}`}>
          <div className={s.ring}>
            <svg viewBox="0 0 120 120" width="112" height="112" role="progressbar" aria-valuenow={sm.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress">
              <circle cx="60" cy="60" r={R} className={s.ringBg} />
              <circle cx="60" cy="60" r={R} className={s.ringFg} strokeDasharray={C} strokeDashoffset={C * (1 - sm.pct / 100)} transform="rotate(-90 60 60)" />
            </svg>
            <span className={s.ringNum}>{sm.pct}<small>%</small></span>
            <Sticker name={sm.pct >= 100 ? "trophy" : "rocket"} size={42} rotate={sm.pct >= 100 ? -10 : 12} tone={sm.pct >= 100 ? "amber" : "violet"} className={s.ringSticker} />
          </div>
          <div className={s.trackCopy}>
            <b>{!ready ? "Loading your place" : started ? `${sm.doneCount} of ${course.total} lessons done` : "Not started yet"}</b>
            <span>
              {ready && !signedIn ? <>Progress is saved per reader. <Link href={`/signin?next=/learn/${course.slug}`}>Sign in to track it</Link>.</> : started && sm.next ? `Up next: ${sm.next.title}` : started ? "You have finished every lesson." : "Lessons are marked done as you read them."}
            </span>
          </div>
          <dl className={s.stats}>
            {stats.map(([k, v]) => (
              <div key={k} className={s.stat}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section id="syllabus" aria-label="Syllabus" className={s.syllabusBand} data-tone="teal">
        <div className={`wrap ${s.syllabus}`}>
        {course.parts.map((p, pi) => {
          const d = p.lessons.filter((l) => isDone(l.slug)).length;
          const isOpen = open.includes(pi);
          return (
            <Reveal key={p.title} delay={Math.min(pi, 4) * 50} className={s.part}>
              <button type="button" className={s.partBtn} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? open.filter((x) => x !== pi) : [...open, pi])}>
                <span className={s.partNum}>{pi + 1}</span>
                <span className={s.partName}>{p.title}</span>
                {d === p.lessons.length && d > 0 && <Sticker name="trophy" size={30} rotate={-9} tone="amber" className={s.partSticker} />}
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
            </Reveal>
          );
        })}
        </div>
      </section>
    </>
  );
}
