import { ContentEditor, type EditorRecord } from "@/components/admin/ContentEditor";
import type { ContentSection } from "@/types/content.types";
import { TEMPLATES } from "@/lib/admin/templates";

const SECTIONS: ContentSection[] = ["blog", "explainers", "learn", "work"];

export default async function NewContentPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string; slug?: string; title?: string }>;
}) {
  const sp = await searchParams;
  const section = SECTIONS.includes(sp.section as ContentSection) ? (sp.section as ContentSection) : "blog";

  const blank: EditorRecord = {
    section,
    slug: /^[a-z0-9-]+$/.test(sp.slug ?? "") ? (sp.slug as string) : "",
    title: sp.title?.slice(0, 200) ?? "",
    summary: "",
    body: TEMPLATES[section],
    bodyFormat: "mdx",
    status: "draft",
    tag: "",
    topics: [],
    image: "",
    link: "",
    publishedAt: "",
  };

  return <ContentEditor initial={blank} isNew />;
}
