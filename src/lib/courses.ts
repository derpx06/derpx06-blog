import { cache } from "react";
import { courses as builtIn, type Course } from "@/resources/courses";
import { connectToDatabase } from "@/lib/mongodb";
import { mongoEnabled } from "@/utils/utils";

export type FlatLesson = { slug: string; title: string; href: string; postSlugs: string[]; partIndex: number; partTitle: string; index: number };
export const BUILT_IN_SLUGS = new Set(builtIn.map((c) => c.slug));

/** Built-in courses, overridden by (and extended with) courses saved from /admin/course. */
export const getCourses = cache(async (): Promise<Course[]> => {
  if (!mongoEnabled()) return builtIn;
  try {
    const { db } = await connectToDatabase();
    const docs = await db.collection("courses").find({ status: "published" }).sort({ order: 1 }).toArray();
    const all = [...builtIn];
    for (const d of docs) {
      const c: Course = { id: d.slug, slug: d.slug, title: d.title, description: d.description || "", image: d.image || "", topics: d.topics || [] };
      const i = all.findIndex((x) => x.slug === c.slug);
      if (i >= 0) all[i] = c; else all.push(c);
    }
    return all;
  } catch (e) {
    console.error("Failed to load courses from MongoDB:", e);
    return builtIn;
  }
});

export async function courseBySlug(slug: string): Promise<Course | undefined> {
  return (await getCourses()).find((c) => c.slug === slug);
}

export function flatLessons(course: Course): FlatLesson[] {
  let i = 0;
  return course.topics.flatMap((t, pi) =>
    t.links.map((l) => ({ slug: l.slug, title: l.title, href: `/learn/${course.slug}/${l.slug}`, postSlugs: l.postSlugs, partIndex: pi, partTitle: t.title, index: i++ })),
  );
}

/** The lesson chrome (breadcrumb, progress, prev/next) shared by the live lesson page and the editor. */
export function lessonFrame(course: Course, lessonSlug: string) {
  const all = flatLessons(course);
  const lesson = all.find((l) => l.slug === lessonSlug);
  if (!lesson) return null;
  const prev = all[lesson.index - 1] ?? null;
  const next = all[lesson.index + 1] ?? null;
  return {
    lesson,
    frame: {
      course: { slug: course.slug, title: course.title },
      parts: outlineOf(course),
      partIndex: lesson.partIndex,
      partTitle: partName(lesson.partTitle),
      slug: lesson.slug,
      index: lesson.index,
      total: all.length,
      prev: prev && { href: prev.href, title: prev.title },
      next: next && { href: next.href, title: next.title },
    },
  };
}

/** "1. Strategy & Roadmap" → "Strategy & Roadmap" */
export const partName = (title: string) => title.replace(/^\d+\.\s*/, "");

export function outlineOf(course: Course) {
  return course.topics.map((t) => ({ title: partName(t.title), lessons: t.links.map((l) => ({ slug: l.slug, title: l.title, href: `/learn/${course.slug}/${l.slug}` })) }));
}
