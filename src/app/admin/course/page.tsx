import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import type { Metadata } from "next";
import { authOptions } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import { BUILT_IN_SLUGS, getCourses, partName } from "@/lib/courses";
import { getAllArticlesForAdmin, mongoEnabled } from "@/utils/utils";
import { CourseEditor } from "./CourseEditor";

export const metadata: Metadata = { title: "Edit course", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function CoursePage({ searchParams }: { searchParams: Promise<{ slug?: string }> }) {
  const session = await getServerSession(authOptions);
  const { slug = "" } = await searchParams;
  if (!session) redirect(`/signin?callbackUrl=${encodeURIComponent(`/admin/course${slug ? `?slug=${slug}` : ""}`)}`);
  if (!isAdminEmail(session.user?.email)) notFound();

  const courses = await getCourses();
  const course = slug ? courses.find((c) => c.slug === slug) : undefined;
  if (slug && !course) notFound();

  // which lesson pages have content, so empty ones can be flagged
  const status: Record<string, "published" | "draft"> = {};
  for (const a of await getAllArticlesForAdmin()) if (a.section === "learn") status[a.slug] = a.published ? "published" : "draft";
  // content slugs other courses use, so a new lesson here can't silently share one
  const taken = courses.filter((c) => c.slug !== slug).flatMap((c) => c.topics.flatMap((t) => t.links.flatMap((l) => l.postSlugs)));

  return (
    <CourseEditor
      key={slug}
      initial={{
        slug,
        title: course?.title ?? "",
        description: course?.description ?? "",
        topics: (course?.topics ?? []).map((t) => ({ title: partName(t.title), links: t.links.map((l) => ({ ...l })) })),
      }}
      status={status}
      taken={[...new Set([...taken, ...Object.keys(status)])]}
      builtIn={BUILT_IN_SLUGS.has(slug)}
      mongo={mongoEnabled()}
    />
  );
}
