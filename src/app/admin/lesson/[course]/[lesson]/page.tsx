import { notFound, redirect } from "next/navigation";
import { getCourseBySlug } from "@/lib/course-repository";

/** /learn/<course>/<lesson> → the content document behind it (a lesson's URL slug and its content slug can differ). */
export default async function LessonEditRedirect({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const { course, lesson } = await params;
  const link = (await getCourseBySlug(course))?.topics.flatMap((t) => t.links).find((l) => l.slug === lesson);
  if (!link) notFound();
  redirect(`/admin/content/learn/${link.postSlugs[0] ?? link.slug}?title=${encodeURIComponent(link.title)}`);
}
