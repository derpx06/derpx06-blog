"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useToast } from "@/components/site/toast";
import { AdminIcon } from "./AdminIcon";
import { EmptyState, StatusBadge } from "./ui";
import type { CourseStatus, CourseTopic } from "@/types/content.types";

/**
 * Topics and lessons for one course.
 *
 * Everything here rewrites the whole `topics` array, because lesson order *is*
 * array order — there is no position field to update in place. The server
 * re-validates references after every write, so the problem list below always
 * reflects what is actually stored.
 */

type Problem = { kind: string; topic?: string; lesson?: string; detail: string };

export type BuilderCourse = {
  slug: string;
  title: string;
  description: string;
  image: string;
  status: CourseStatus;
  topics: CourseTopic[];
};

export function CourseBuilder({
  course: initial,
  problems: initialProblems,
  availableLessons,
}: {
  course: BuilderCourse;
  problems: Problem[];
  availableLessons: string[];
}) {
  const router = useRouter();
  const { addToast } = useToast();

  const [course, setCourse] = useState(initial);
  const [problems, setProblems] = useState(initialProblems);
  const [saving, setSaving] = useState(false);

  const patch = useCallback(
    async (body: Record<string, unknown>, message?: string) => {
      setSaving(true);
      try {
        const response = await fetch(`/api/admin/courses/${initial.slug}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not save");

        setCourse((current) => ({ ...current, ...data.course }));
        setProblems(data.problems ?? []);
        if (message) addToast({ variant: "success", message });
        router.refresh();
      } catch (error) {
        addToast({
          variant: "danger",
          message: error instanceof Error ? error.message : "Could not save",
        });
      } finally {
        setSaving(false);
      }
    },
    [addToast, initial.slug, router],
  );

  /** Every structural edit is a local array transform, then one write. */
  const writeTopics = (topics: CourseTopic[], message?: string) => {
    setCourse((current) => ({ ...current, topics }));
    return patch({ topics }, message);
  };

  const move = <T,>(items: T[], from: number, to: number): T[] => {
    if (to < 0 || to >= items.length) return items;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
  };

  const addTopic = () => {
    const title = window.prompt("Topic name");
    if (!title?.trim()) return;
    writeTopics([...course.topics, { title: title.trim(), links: [] }], "Topic added.");
  };

  const addLesson = (topicIndex: number) => {
    const slug = window.prompt(
      "Which learn piece?\n\nEnter its slug — it must be a published piece in the learn section.",
    );
    if (!slug?.trim()) return;

    const clean = slug.trim();
    const title = window.prompt("Lesson title", clean) ?? clean;

    writeTopics(
      course.topics.map((topic, index) =>
        index === topicIndex
          ? {
              ...topic,
              links: [
                ...topic.links,
                { title: title.trim() || clean, slug: clean, postSlugs: [clean] },
              ],
            }
          : topic,
      ),
      "Lesson added.",
    );
  };

  const errorCount = problems.length;
  const lessonCount = course.topics.reduce((n, topic) => n + topic.links.length, 0);
  const swapLesson = (topicIndex: number, from: number, to: number) =>
    writeTopics(
      course.topics.map((t, i) =>
        i === topicIndex ? { ...t, links: move(t.links, from, to) } : t,
      ),
    );

  return (
    <>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">{course.title || "Untitled course"}</h1>
          <p className="adm-sub" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 12px" }}>
            <StatusBadge status={course.status} />
            <span className="adm-mono">/learn/{course.slug}</span>
            <span>
              {course.topics.length} topic{course.topics.length === 1 ? "" : "s"} · {lessonCount} lesson
              {lessonCount === 1 ? "" : "s"}
            </span>
            {saving && <span>Saving…</span>}
          </p>
        </div>
        <div className="adm-actions">
          <Link href={`/learn/${course.slug}`} className="btn btnGhost" target="_blank">
            View live
            <AdminIcon name="external" size={14} />
          </Link>
          {course.status === "published" ? (
            <button
              type="button"
              className="btn btnGhost"
              disabled={saving}
              onClick={() => patch({ status: "draft" }, "Unpublished.")}
            >
              Unpublish
            </button>
          ) : (
            <button
              type="button"
              className="btn btnAccent"
              disabled={saving}
              onClick={() => patch({ status: "published" }, "Published.")}
            >
              Publish
            </button>
          )}
        </div>
      </div>

      <div className="adm-builder">
        {/* --------------------------------------------------------- topics */}
        <div className="adm-builder-main">
          {course.topics.length === 0 && (
            <div className="adm-card">
              <EmptyState icon="course" title="No topics yet">
                Add a topic to start building the course. Order here is the order readers get.
              </EmptyState>
            </div>
          )}

          {course.topics.map((topic, topicIndex) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: topics have no id, and including the index is what forces a remount on reorder so the controlled inputs re-read their new values
            <section className="adm-card" key={`topic-${topicIndex}-${topic.title}`}>
              <div className="adm-topic-head">
                <span className="adm-topic-n">{topicIndex + 1}</span>
                <input
                  aria-label="Topic title"
                  value={topic.title}
                  onChange={(event) =>
                    setCourse({
                      ...course,
                      topics: course.topics.map((t, i) =>
                        i === topicIndex ? { ...t, title: event.target.value } : t,
                      ),
                    })
                  }
                  onBlur={() => patch({ topics: course.topics })}
                />
                <span className="adm-count">{topic.links.length}</span>
                <button
                  type="button"
                  className="btn btnGhost btnSm"
                  onClick={() => addLesson(topicIndex)}
                  disabled={saving}
                >
                  <AdminIcon name="plus" size={14} />
                  Lesson
                </button>
                <button
                  type="button"
                  className="adm-iconbtn"
                  disabled={saving || topicIndex === 0}
                  onClick={() => writeTopics(move(course.topics, topicIndex, topicIndex - 1))}
                  aria-label={`Move ${topic.title} up`}
                >
                  <AdminIcon name="up" size={15} />
                </button>
                <button
                  type="button"
                  className="adm-iconbtn"
                  disabled={saving || topicIndex === course.topics.length - 1}
                  onClick={() => writeTopics(move(course.topics, topicIndex, topicIndex + 1))}
                  aria-label={`Move ${topic.title} down`}
                >
                  <AdminIcon name="down" size={15} />
                </button>
                <button
                  type="button"
                  className="adm-iconbtn is-bad"
                  disabled={saving}
                  aria-label={`Remove ${topic.title}`}
                  onClick={() => {
                    if (
                      topic.links.length > 0 &&
                      !window.confirm(
                        `Remove "${topic.title}" and its ${topic.links.length} lesson(s)?`,
                      )
                    )
                      return;
                    writeTopics(
                      course.topics.filter((_, i) => i !== topicIndex),
                      "Topic removed.",
                    );
                  }}
                >
                  <AdminIcon name="trash" size={15} />
                </button>
              </div>

              {topic.links.length === 0 && (
                <EmptyState title="No lessons in this topic" compact>
                  Use + Lesson to attach a piece from the learn section.
                </EmptyState>
              )}

              {topic.links.map((link, lessonIndex) => {
                const missing = link.postSlugs.some((slug) => !availableLessons.includes(slug));

                return (
                  // biome-ignore lint/suspicious/noArrayIndexKey: lesson slugs can legitimately collide while a duplicate is being fixed, so position is the only stable identity here
                  <div className="adm-lesson" key={`lesson-${lessonIndex}-${link.slug}`}>
                    <span className="adm-lesson-n">
                      {topicIndex + 1}.{lessonIndex + 1}
                    </span>
                    <span className="adm-lesson-main">
                      <b title={link.title}>{link.title}</b>
                      <span className={`adm-mono${missing ? " is-bad" : ""}`}>
                        {link.postSlugs.join(", ") || "no content"}
                        {missing && " · not published"}
                      </span>
                    </span>
                    <span className="adm-acts">
                      <Link
                        className={`btn btnSm ${missing ? "btnAccent" : "btnGhost"}`}
                        href={`/admin/content/learn/${link.postSlugs[0] ?? link.slug}?title=${encodeURIComponent(link.title)}`}
                      >
                        {missing ? "Write" : "Edit"}
                      </Link>
                      <button
                        type="button"
                        className="adm-iconbtn"
                        disabled={saving || lessonIndex === 0}
                        onClick={() => swapLesson(topicIndex, lessonIndex, lessonIndex - 1)}
                        aria-label={`Move ${link.title} up`}
                      >
                        <AdminIcon name="up" size={15} />
                      </button>
                      <button
                        type="button"
                        className="adm-iconbtn"
                        disabled={saving || lessonIndex === topic.links.length - 1}
                        onClick={() => swapLesson(topicIndex, lessonIndex, lessonIndex + 1)}
                        aria-label={`Move ${link.title} down`}
                      >
                        <AdminIcon name="down" size={15} />
                      </button>
                      <button
                        type="button"
                        className="adm-iconbtn is-bad"
                        disabled={saving}
                        aria-label={`Remove ${link.title} from the course`}
                        onClick={() =>
                          writeTopics(
                            course.topics.map((t, i) =>
                              i === topicIndex
                                ? { ...t, links: t.links.filter((_, j) => j !== lessonIndex) }
                                : t,
                            ),
                            "Lesson removed from the course.",
                          )
                        }
                        title="Removes it from the course. The piece itself stays."
                      >
                        <AdminIcon name="trash" size={15} />
                      </button>
                    </span>
                  </div>
                );
              })}
            </section>
          ))}

          <button type="button" className="adm-add" onClick={addTopic} disabled={saving}>
            <AdminIcon name="plus" size={15} />
            Add topic
          </button>
        </div>

        {/* ------------------------------------------------------- settings */}
        <aside className="adm-builder-aside" aria-label="Course settings">
          <section className="adm-panel" aria-live="polite">
            <h2>
              Checks
              <span className={`adm-count ${errorCount ? "is-bad" : "is-ok"}`}>
                {errorCount === 0 ? "Clear" : errorCount}
              </span>
            </h2>
            <div className="adm-checks">
              {errorCount === 0 && (
                <div className="adm-check is-ok">
                  <AdminIcon name="check" size={14} />
                  <span>Every lesson points at a piece.</span>
                </div>
              )}
              {problems.map((problem) => (
                <div key={problem.detail} className="adm-check is-error">
                  <AdminIcon name="alert" size={14} />
                  <span>
                    <code>{problem.kind}</code>
                    {problem.detail}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="adm-panel">
            <h2>Course settings</h2>
            <div className="adm-field">
              <label htmlFor="c-title">Title</label>
              <input
                id="c-title"
                className="ds-field"
                value={course.title}
                onChange={(event) => setCourse({ ...course, title: event.target.value })}
                onBlur={() => patch({ title: course.title })}
              />
            </div>
            <div className="adm-field">
              <label htmlFor="c-desc">Description</label>
              <textarea
                id="c-desc"
                className="ds-field"
                value={course.description}
                onChange={(event) => setCourse({ ...course, description: event.target.value })}
                onBlur={() => patch({ description: course.description })}
              />
            </div>
            <div className="adm-field">
              <label htmlFor="c-image">Cover image</label>
              <input
                id="c-image"
                className="ds-field"
                value={course.image}
                onChange={(event) => setCourse({ ...course, image: event.target.value })}
                onBlur={() => patch({ image: course.image })}
                placeholder="/images/learn/…"
              />
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
