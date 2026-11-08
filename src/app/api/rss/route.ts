import { NextResponse } from "next/server";
import { getContentList } from "@/lib/content-repository";
import { resolveImage } from "@/lib/images";
import { baseURL, home, person } from "@/resources";

/** Titles and tags are interpolated as XML text, so they must be escaped. */
function xml(value: string): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  // svg deliberately absent: feed readers and social cards want raster.
};

/** Only enclose an image that is really on disk, with its real media type. */
function enclosure(baseURL: string, image?: string): string {
  const src = resolveImage(image);
  if (!src) return "";
  const type = MIME[src.split(".").pop()?.toLowerCase() ?? ""];
  if (!type) return "";
  return `<enclosure url="${baseURL}${src}" type="${type}" />`;
}

/** A date that is missing or unparsable must not print as "Invalid Date" in a reader. */
function rssDate(value: string | undefined): string {
  const time = value ? new Date(value).getTime() : Number.NaN;
  return new Date(Number.isFinite(time) ? time : 0).toUTCString();
}

export async function GET() {
  // Essays and explainers share one feed: a reader subscribes to the site, not a section.
  const [essays, explainers] = await Promise.all([getContentList("blog"), getContentList("explainers")]);
  const sortedPosts = [
    ...essays.map((post) => ({ post, path: "blog" })),
    ...explainers.map((post) => ({ post, path: "explainers" })),
  ]
    .sort((a, b) => new Date(b.post.metadata.publishedAt).getTime() - new Date(a.post.metadata.publishedAt).getTime())
    .slice(0, 50);

  // Generate RSS XML
  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(home.title)}</title>
    <link>${baseURL}</link>
    <description>${xml(home.description)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseURL}/rss.xml" rel="self" type="application/rss+xml" />
    <managingEditor>${person.email || "noreply@example.com"} (${person.name})</managingEditor>
    <webMaster>${person.email || "noreply@example.com"} (${person.name})</webMaster>
    <image>
      <url>${baseURL}${person.avatar || "/images/avatar.jpg"}</url>
      <title>${xml(home.title)}</title>
      <link>${baseURL}</link>
    </image>
    ${sortedPosts
      .map(
        ({ post, path }) => `
    <item>
      <title>${xml(post.metadata.title)}</title>
      <link>${baseURL}/${path}/${post.slug}</link>
      <guid isPermaLink="true">${baseURL}/${path}/${post.slug}</guid>
      <pubDate>${rssDate(post.metadata.publishedAt)}</pubDate>
      <description><![CDATA[${(post.metadata.summary ?? "").replace(/]]>/g, "]]]]><![CDATA[>")}]]></description>
      ${enclosure(baseURL, post.metadata.image)}
      ${post.metadata.tag ? `<category>${xml(post.metadata.tag)}</category>` : ""}
      <author>${person.email || "noreply@example.com"} (${person.name})</author>
    </item>`,
      )
      .join("")}
  </channel>
</rss>`;

  // Return the RSS XML with the appropriate content type
  return new NextResponse(rssXml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
