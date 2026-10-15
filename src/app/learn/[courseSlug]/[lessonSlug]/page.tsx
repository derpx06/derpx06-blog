import { notFound } from "next/navigation";
import { Meta } from "@once-ui-system/core";
import type { Metadata } from "next";
import { cache } from "react";
import { CustomMDX } from "@/components/mdx";
import { ArticleLayout } from "@/components/article/ArticleLayout";
import { baseURL } from "@/resources";
import { getPostsHybrid } from "@/utils/utils";
import { extractToc, readingTime } from "@/lib/article";
import { courseBySlug, flatLessons, getCourses, lessonFrame } from "@/lib/courses";

const DIR = ["src", "app", "learn", "posts"];
// lessons edited in /admin are published to MongoDB, so they win over the MDX files
const getLessonPosts = cache(() => getPostsHybrid(DIR, "learn"));

export async function generateStaticParams() {
  return (await getCourses()).flatMap((c) => flatLessons(c).map((l) => ({ courseSlug: c.slug, lessonSlug: l.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ courseSlug: string; lessonSlug: string }> }): Promise<Metadata> {
  const { courseSlug, lessonSlug } = await params;
  const course = await courseBySlug(courseSlug);
  const lesson = course && flatLessons(course).find((l) => l.slug === lessonSlug);
  if (!course || !lesson) return {};
  const post = (await getLessonPosts()).find((p) => p.slug === lesson.postSlugs[0]);
  if (!post) return {};
  const title = `${lesson.title} | ${course.title}`;
  const path = `/learn/${courseSlug}/${lessonSlug}`;
  const image = post.metadata.image || `/api/og/generate?title=${encodeURIComponent(lesson.title)}`;
  return {
    ...Meta.generate({ title, description: post.metadata.summary, baseURL, image, path }),
    alternates: { canonical: `${baseURL}${path}` },
    openGraph: { type: "article", title, description: post.metadata.summary, url: `${baseURL}${path}`, images: [image] },
    twitter: { card: "summary_large_image", title, description: post.metadata.summary, images: [image] },
  };
}

export default async function Lesson({ params }: { params: Promise<{ courseSlug: string; lessonSlug: string }> }) {
  const { courseSlug, lessonSlug } = await params;
  const course = await courseBySlug(courseSlug);
  if (!course) notFound();
  const found = lessonFrame(course, lessonSlug);
  if (!found) notFound();
  const { lesson, frame } = found;

  const posts = await getLessonPosts();
  const lessonPosts = lesson.postSlugs.map((s) => posts.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => !!p);
  if (lessonPosts.length === 0) notFound();
  const source = lessonPosts.map((p) => p.content).join("\n\n");
  const primary = lessonPosts[0];

  return (
    <ArticleLayout
      kind="lesson"
      path={lesson.href}
      title={lesson.title}
      summary={primary.metadata.summary}
      publishedAt={primary.metadata.publishedAt}
      tag={`${course.title} · Part ${lesson.partIndex + 1}`}
      minutes={readingTime(source)}
      toc={extractToc(source)}
      back={{ href: `/learn/${course.slug}`, label: "Syllabus" }}
      sources={lessonPosts.flatMap((p) => p.metadata.sources ?? [])}
      lesson={frame}
    >
      {lessonPosts.map((p) => <CustomMDX key={p.slug} source={p.content} />)}
    </ArticleLayout>
  );
}
