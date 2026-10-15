import { redirect } from "next/navigation";

// Editing happens on the rendered page now.
export default async function EditorPage({ searchParams }: { searchParams: Promise<{ slug?: string; section?: string }> }) {
  const { slug, section } = await searchParams;
  redirect(slug ? `/admin/edit?slug=${encodeURIComponent(slug)}&section=${section === "explainers" ? "explainers" : "blog"}` : "/admin/edit");
}
