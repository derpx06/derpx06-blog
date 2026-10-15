import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import type { Metadata } from "next";
import { authOptions } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import { loadArticleSource, type Section, type Source } from "@/utils/utils";
import { getCourses } from "@/lib/courses";
import { renderArticle } from "./render";
import type { EditMeta } from "./types";
import { ArticleEditor } from "./ArticleEditor";
import { TEMPLATES } from "./templates";

export const metadata: Metadata = { title: "Edit article", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";


/** The course lesson whose content is `slug`, or the one named by `lesson` ("course/lesson"). */
async function findLesson(slug: string, lesson?: string) {
  const [courseSlug, lessonSlug] = (lesson ?? "").split("/");
  for (const c of await getCourses())
    for (const l of c.topics.flatMap((t) => t.links))
      if (lesson ? c.slug === courseSlug && l.slug === lessonSlug : l.postSlugs.includes(slug))
        return { slug: l.postSlugs[0] ?? l.slug, title: l.title, href: `/learn/${c.slug}/${l.slug}` };
  return null;
}

export default async function EditPage({ searchParams }: { searchParams: Promise<{ slug?: string; section?: string; lesson?: string }> }) {
  const session = await getServerSession(authOptions);
  const sp = await searchParams;
  const section: Section = sp.section === "explainers" || sp.section === "learn" ? sp.section : "blog";
  if (!session) redirect(`/signin?callbackUrl=${encodeURIComponent(`/admin/edit?${new URLSearchParams(sp as Record<string, string>)}`)}`);
  if (!isAdminEmail(session.user?.email)) notFound();

  const lesson = section === "learn" ? await findLesson(sp.slug ?? "", sp.lesson) : null;
  if (sp.lesson && !lesson) notFound();
  const slug = lesson?.slug ?? sp.slug ?? "";
  const found = slug && /^[a-z0-9-]+$/.test(slug) ? await loadArticleSource(section, slug) : null;
  if (slug && !found && !lesson) notFound(); // a lesson with no content yet opens as a new page
  const m: Record<string, unknown> = found?.meta ?? {};
  const meta: EditMeta = {
    title: String(m.title ?? lesson?.title ?? ""),
    slug,
    summary: String(m.summary ?? ""),
    tag: Array.isArray(m.tag) ? m.tag.join(", ") : String(m.tag ?? ""),
    topics: Array.isArray(m.topics) ? m.topics.map(String) : [],
    image: String(m.image ?? ""),
    publishedAt: String(m.publishedAt ?? new Date().toISOString()).slice(0, 10),
    section,
    sources: Array.isArray(m.sources) ? (m.sources as Source[]) : [],
    published: !!found?.meta.published,
    href: lesson?.href,
  };
  const source = found ? found.content : TEMPLATES[section];
  const first = await renderArticle(meta, source);

  return (
    <ArticleEditor
      key={`${section}/${slug}`}
      initialMeta={meta}
      initialSource={source}
      initialPreview={first.node ?? null}
      initialError={first.error ?? ""}
      storage={found?.storage}
      isNew={!found}
    />
  );
}
