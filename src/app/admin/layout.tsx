import type { Metadata } from "next";
import { redirect } from "next/navigation";
import "@/components/admin/admin.css";
import { AdminSidebar, AdminTabs, AdminTop } from "@/components/admin/AdminNav";
import { countByStatus, SECTIONS } from "@/lib/admin/content-writes";
import { listCoursesForAdmin } from "@/lib/admin/course-writes";
import { requireAdmin } from "@/lib/auth/admin";

/**
 * Every admin page is gated here.
 *
 * `src/proxy.ts` enforces the public route policy, but `/admin` is not in
 * `routes` — and that config is a deny-list, so an unlisted path is a live
 * page. The guard therefore has to be this layout, and it runs server-side
 * before any child renders, so nothing about the CMS reaches an anonymous
 * visitor.
 */

// Reads the session cookie, so this subtree is dynamic by definition. It is
// deliberately the only part of the site that is.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  if (!user) redirect("/signin?next=/admin");

  // Counts are decoration: a failed read must not take the admin down.
  const [counts, courses] = await Promise.all([
    countByStatus().catch(() => ({}) as Awaited<ReturnType<typeof countByStatus>>),
    listCoursesForAdmin().catch(() => []),
  ]);
  const total = (section: string) =>
    Object.values(counts[section] ?? {}).reduce((sum, n) => sum + n, 0);
  const sections = SECTIONS.map((name) => ({ name, count: total(name) }));
  const all = sections.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="adm">
      <AdminSidebar
        email={user.email}
        counts={{ "/admin/content": all, "/admin/courses": courses.length }}
        sections={sections}
      />
      <div className="adm-col">
        <AdminTop />
        <AdminTabs />
        <main id="main" className="adm-main">
          {children}
        </main>
      </div>
    </div>
  );
}
