import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import { connectToDatabase } from "@/lib/mongodb";
import { slugify } from "@/lib/slug";
import { getCourses } from "@/lib/courses";
import { mongoEnabled } from "@/utils/utils";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status });
const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const SLUG = /^[a-z0-9-]+$/;

async function guard() {
  const session = await getServerSession(authOptions);
  if (!session) return json({ message: "Unauthorized" }, 401);
  if (!isAdminEmail(session.user?.email)) return json({ message: "Forbidden" }, 403);
  if (!mongoEnabled()) return json({ message: "Set USE_MONGODB=true to edit courses" }, 400);
  return null;
}

function revalidate() {
  revalidatePath("/learn", "layout");
  for (const p of ["/", "/admin", "/sitemap.xml"]) revalidatePath(p);
}

/** Validates a course outline: sections with lessons, lesson slugs unique inside the course. */
function parseTopics(v: unknown) {
  if (!Array.isArray(v) || v.length > 50) return "Sections must be a list of at most 50";
  const seen = new Set<string>();
  const topics = [];
  for (const [i, raw] of v.entries()) {
    const t = (raw ?? {}) as Record<string, unknown>;
    const title = str(t.title);
    if (!title) return `Section ${i + 1} needs a name`;
    if (!Array.isArray(t.links) || t.links.length > 200) return `Section "${title}" has too many lessons`;
    const links = [];
    for (const rawL of t.links) {
      const l = (rawL ?? {}) as Record<string, unknown>;
      const lt = str(l.title), ls = str(l.slug, 120) || slugify(lt);
      if (!lt) return `A lesson in "${title}" needs a title`;
      if (!SLUG.test(ls)) return `Lesson "${lt}" has an invalid slug`;
      if (seen.has(ls)) return `Two lessons use the slug "${ls}"`;
      seen.add(ls);
      const postSlugs = Array.isArray(l.postSlugs) ? l.postSlugs.filter((p): p is string => typeof p === "string" && SLUG.test(p)) : [];
      links.push({ title: lt, slug: ls, postSlugs: postSlugs.length ? postSlugs : [ls] });
    }
    topics.push({ title, links });
  }
  return topics;
}

export async function POST(req: NextRequest) {
  const denied = await guard();
  if (denied) return denied;
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const title = str(b.title, 200);
  if (!title) return json({ message: "Course title is required" }, 400);
  const slug = str(b.slug, 120) || slugify(title);
  if (!SLUG.test(slug)) return json({ message: "Invalid course slug" }, 400);
  if (b.isNew && (await getCourses()).some((c) => c.slug === slug)) return json({ message: `A course called "${slug}" already exists` }, 409);
  const topics = parseTopics(b.topics);
  if (typeof topics === "string") return json({ message: topics }, 400);

  // shape matches the collection's $jsonSchema validator (dates as Date, int order, status, source)
  const now = new Date();
  try {
    const { db } = await connectToDatabase();
    const col = db.collection("courses");
    const order = (await col.countDocuments()) | 0;
    await col.updateOne(
      { slug },
      {
        $set: { id: slug, slug, title, description: str(b.description, 600), image: str(b.image, 500), topics, status: "published", source: { type: "mongodb" }, updatedAt: now },
        $setOnInsert: { createdAt: now, order },
      },
      { upsert: true },
    );
  } catch (e) {
    console.error("Failed to save course:", e);
    return json({ message: "Failed to save to MongoDB" }, 500);
  }
  revalidate();
  return json({ slug });
}

/** Removes the saved course. A built-in course falls back to its original outline. */
export async function DELETE(req: NextRequest) {
  const denied = await guard();
  if (denied) return denied;
  const slug = req.nextUrl.searchParams.get("slug") ?? "";
  if (!SLUG.test(slug)) return json({ message: "Invalid slug" }, 400);
  try {
    const { db } = await connectToDatabase();
    await db.collection("courses").deleteOne({ slug });
  } catch (e) {
    console.error("Failed to delete course:", e);
    return json({ message: "Delete failed, try again" }, 500);
  }
  revalidate();
  return json({ slug, deleted: true });
}
