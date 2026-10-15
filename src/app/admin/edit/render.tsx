import { ArticleLayout } from "@/components/article/ArticleLayout";
import { renderMDX } from "@/components/mdx";
import { extractToc, readingTime } from "@/lib/article";
import { courseBySlug, lessonFrame } from "@/lib/courses";
import { PLACEHOLDER, type EditMeta } from "./types";

/** The article exactly as the live page renders it, with the MDX body marked as the editable root. */
export async function renderArticle(meta: EditMeta, source: string) {
  const body = source.trim() ? await renderMDX(source) : { content: <></> };
  if ("error" in body) return { error: body.error };
  // lessons get the same breadcrumb, progress and prev/next as the live page
  const [, , courseSlug, lessonSlug] = meta.href?.split("/") ?? [];
  const course = courseSlug ? await courseBySlug(courseSlug) : undefined;
  const lesson = course ? lessonFrame(course, lessonSlug) : null;
  return {
    node: (
      <ArticleLayout
        kind={meta.section === "explainers" ? "explainer" : meta.section === "learn" ? "lesson" : "article"}
        path={meta.href ?? `/${meta.section}/${meta.slug || "new"}`}
        title={meta.title || PLACEHOLDER.title}
        summary={meta.summary || PLACEHOLDER.summary}
        publishedAt={meta.publishedAt}
        image={meta.image}
        minutes={readingTime(source)}
        toc={extractToc(source)}
        back={meta.href ? { href: meta.href.split("/").slice(0, 3).join("/"), label: "Syllabus" } : { href: "/admin", label: "Dashboard" }}
        sources={meta.sources}
        lesson={lesson?.frame}
        tag={lesson ? `${course!.title} · Part ${lesson.frame.partIndex + 1}` : meta.tag || undefined}
      >
        <div data-edit-root>{body.content}</div>
      </ArticleLayout>
    ),
  };
}
