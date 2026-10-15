import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import type { Metadata } from "next";
import { authOptions } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import { getAllArticlesForAdmin, mongoEnabled } from "@/utils/utils";
import { flatLessons, getCourses } from "@/lib/courses";
import { AdminTable } from "./AdminTable";
import styles from "./admin.module.scss";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin?callbackUrl=/admin");
  if (!isAdminEmail(session.user?.email)) notFound();

  const courses = await getCourses();
  // lessons live at /learn/<course>/<lesson>, not /learn/<content slug>
  const lessonHref = new Map(courses.flatMap((c) => flatLessons(c).flatMap((l) => l.postSlugs.map((p) => [p, l.href] as const))));
  const articles = (await getAllArticlesForAdmin()).map((a) => (a.section === "learn" ? { ...a, href: lessonHref.get(a.slug) ?? "/learn" } : a));
  const stats = [
    ["Published", articles.filter((a) => a.published).length],
    ["Drafts", articles.filter((a) => !a.published).length],
    ["In MongoDB", articles.filter((a) => a.storage === "mongodb").length],
    ["MDX files", articles.filter((a) => a.storage === "mdx").length],
  ] as const;

  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.head}>
        <div>
          <span className="eyebrow">Admin · {session.user?.email}</span>
          <h1>Dashboard</h1>
        </div>
        <Link href="/admin/edit" className="btn btnPrimary btnSm">New article →</Link>
      </div>
      {!mongoEnabled() && (
        <p className={`card ${styles.warn}`}>
          <b>MongoDB is off.</b> Set <code>USE_MONGODB=true</code> so posts written here go live on the deployed site. MDX files written at runtime only persist locally.
        </p>
      )}
      <div className={styles.stats}>
        {stats.map(([label, n]) => (
          <div key={label} className={`card ${styles.stat}`}><b>{n}</b><span>{label}</span></div>
        ))}
      </div>
      <div className={styles.head} style={{ margin: "8px 0 12px" }}>
        <h2 className={styles.h2}>Courses</h2>
        <Link href="/admin/course" className="btn btnGhost btnSm">New course →</Link>
      </div>
      <div className={styles.courses}>
        {courses.map((c) => (
          <Link key={c.slug} href={`/admin/course?slug=${c.slug}`} className={`card ${styles.course}`}>
            <b>{c.title}</b>
            <span className="mono">{c.topics.length} sections · {flatLessons(c).length} lessons · edit outline →</span>
          </Link>
        ))}
      </div>
      <h2 className={styles.h2} style={{ margin: "28px 0 12px" }}>Articles &amp; lessons</h2>
      <AdminTable articles={articles} initialStatus={(await searchParams).status === "draft" ? "draft" : "all"} />
    </div>
  );
}
