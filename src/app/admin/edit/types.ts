import type { Section, Source } from "@/utils/utils";

export type EditMeta = {
  title: string; slug: string; summary: string; tag: string; topics: string[]; image: string;
  publishedAt: string; section: Section; sources: Source[]; published: boolean;
  href?: string; // live URL when it isn't /section/slug (lessons)
};

// Shown in the preview when empty so there is something to click; never saved.
export const PLACEHOLDER = { title: "Untitled article", summary: "Add a one-line summary." };
