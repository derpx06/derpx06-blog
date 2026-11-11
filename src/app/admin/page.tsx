import Link from "next/link";
import { fmtDate } from "@/components/admin/format";
import { AdminIcon, type ICONS } from "@/components/admin/AdminIcon";
import { EmptyState, StatusBadge } from "@/components/admin/ui";
import { countByStatus, listContent } from "@/lib/admin/content-writes";
import { listCoursesForAdmin, validateCourseReferences } from "@/lib/admin/course-writes";
import { getContentList } from "@/lib/content-repository";

const SECTIONS = ["blog", "explainers", "learn", "work"] as const;

/** The overview: what exists, what is unfinished, and what is broken. */
export default async function AdminOverview() {
  const [counts, recent, drafts, courses, learn] = await Promise.all([
    countByStatus(),
    listContent({ limit: 8 }),
    listContent({ status: "draft", limit: 5 }),
    listCoursesForAdmin(),
    getContentList("learn"),
  ]);

  const learnSlugs = new Set(learn.map((record) => record.slug));
  const broken = courses.flatMap((course) =>
    validateCourseReferences(course.topics, learnSlugs).map((problem) => ({
      course: course.title,
      slug: course.slug,
      ...problem,
    })),
  );

  const tally = (status: string) =>
    SECTIONS.reduce((n, section) => n + (counts[section]?.[status] ?? 0), 0);
  const published = tally("published");
  const draftCount = tally("draft");
  const archived = tally("archived");
  const total = published + draftCount + archived;
  const lessons = courses.reduce((n, course) => n + course.lessonCount, 0);
  const share = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  const stats: { label: string; value: number; note: string; color: string; tone: string; icon: keyof typeof ICONS; pct: number; href: string }[] = [
    {
      label: "Published",
      value: published,
      note: total ? `${share(published)}% of ${total} pieces` : "Nothing yet",
      color: "var(--ok)",
      tone: "teal",
      icon: "eye",
      pct: share(published),
      href: "/admin/content?status=published",
    },
    {
      label: "Drafts",
      value: draftCount,
      note: draftCount
        ? `Last edit ${fmtDate(drafts.items[0]?.updatedAt)}`
        : "All caught up",
      color: "var(--warn)",
      tone: "amber",
      icon: "edit",
      pct: share(draftCount),
      href: "/admin/drafts",
    },
    {
      label: "Archived",
      value: archived,
      note: archived ? "Off the site, recoverable" : "None archived",
      color: "var(--faint)",
      tone: "blue",
      icon: "archive",
      pct: share(archived),
      href: "/admin/content?status=archived",
    },
    {
      label: "Courses",
      value: courses.length,
      note: `${lessons} lesson${lessons === 1 ? "" : "s"}${broken.length ? ` · ${broken.length} broken` : ""}`,
      color: "var(--acc)",
      tone: "violet",
      icon: "course",
      pct: 0,
      href: "/admin/courses",
    },
  ];

  return (
    <>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">Overview</h1>
          <p className="adm-sub">
            {draftCount > 0
              ? `${draftCount} draft${draftCount === 1 ? "" : "s"} waiting to be finished.`
              : "Nothing waiting. Everything is published."}
          </p>
        </div>
        <div className="adm-actions">
          <Link href="/admin/courses" className="btn btnGhost">
            Courses
          </Link>
          <Link href="/admin/content/new" className="btn btnPrimary">
            <AdminIcon name="plus" size={15} />
            New piece
          </Link>
        </div>
      </div>

      <div className="adm-stats">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="adm-stat"
            data-tone={stat.tone}
            style={{ "--dot-c": stat.color } as React.CSSProperties}
          >
            <span className="adm-stat-label">
              <span className="adm-stat-chip">
                <AdminIcon name={stat.icon} size={14} />
              </span>
              {stat.label}
            </span>
            <span className="adm-stat-n">{stat.value}</span>
            <span className="adm-stat-note">{stat.note}</span>
            {stat.pct > 0 && (
              <span className="adm-stat-bar" aria-hidden="true">
                <i style={{ width: `${stat.pct}%` }} />
              </span>
            )}
          </Link>
        ))}
      </div>

      <div className="adm-grid">
        <section className="adm-card" aria-labelledby="recent-h">
          <div className="adm-cardhead">
            <h2 id="recent-h">Recent activity</h2>
            <Link href="/admin/content">View all</Link>
          </div>
          {recent.items.length === 0 ? (
            <EmptyState title="Nothing written yet" compact>
              Create the first piece and it will show up here.
            </EmptyState>
          ) : (
            recent.items.map((item) => (
              <Link
                key={`${item.section}/${item.slug}`}
                href={`/admin/content/${item.section}/${item.slug}`}
                className="adm-row"
              >
                <span className="adm-row-main">
                  <span className="adm-row-title">{item.title}</span>
                  <span className="adm-row-meta">
                    <span style={{ textTransform: "capitalize" }}>{item.section}</span> ·{" "}
                    <span className="adm-mono">{fmtDate(item.updatedAt)}</span>
                  </span>
                </span>
                <StatusBadge status={item.status} />
              </Link>
            ))
          )}
        </section>

        <div className="adm-stack">
          <section className="adm-card" aria-labelledby="sections-h">
            <div className="adm-cardhead">
              <h2 id="sections-h">Sections</h2>
              <div className="adm-legend">
                <span className="is-published">
                  <i />
                  Live
                </span>
                <span className="is-draft">
                  <i />
                  Draft
                </span>
                <span>
                  <i />
                  Archived
                </span>
              </div>
            </div>
            {SECTIONS.map((section) => {
              const c = counts[section] ?? {};
              const live = c.published ?? 0;
              const dr = c.draft ?? 0;
              const ar = c.archived ?? 0;
              const all = live + dr + ar;
              return (
                <Link
                  key={section}
                  href={`/admin/content?section=${section}`}
                  className="adm-section-row"
                >
                  <b>{section}</b>
                  <span
                    className="adm-seg"
                    role="img"
                    aria-label={`${live} published, ${dr} drafts, ${ar} archived`}
                  >
                    {[
                      ["published", live],
                      ["draft", dr],
                      ["archived", ar],
                    ].map(([status, n]) =>
                      n ? (
                        <i key={status} className={`is-${status}`} style={{ flex: Number(n) }} />
                      ) : null,
                    )}
                  </span>
                  <span className="adm-mono">{all}</span>
                </Link>
              );
            })}
          </section>

          <section className="adm-card" aria-labelledby="drafts-h">
            <div className="adm-cardhead">
              <h2 id="drafts-h">Drafts</h2>
              {draftCount > 5 && <Link href="/admin/drafts">All {draftCount}</Link>}
            </div>
            {drafts.items.length === 0 ? (
              <EmptyState icon="check" sticker="sparkle" title="No drafts" compact>
                Everything you have written is published or archived.
              </EmptyState>
            ) : (
              drafts.items.map((item) => (
                <Link
                  key={`${item.section}/${item.slug}`}
                  href={`/admin/content/${item.section}/${item.slug}`}
                  className="adm-row"
                >
                  <span className="adm-row-main">
                    <span className="adm-row-title">{item.title}</span>
                    <span className="adm-row-meta">
                      <span style={{ textTransform: "capitalize" }}>{item.section}</span> ·{" "}
                      <span className="adm-mono">{fmtDate(item.updatedAt)}</span>
                    </span>
                  </span>
                </Link>
              ))
            )}
          </section>

          {broken.length > 0 && (
            <section className="adm-card" aria-labelledby="broken-h">
              <div className="adm-cardhead">
                <h2 id="broken-h">Broken course references</h2>
                <span className="adm-count is-bad">{broken.length}</span>
              </div>
              {broken.slice(0, 10).map((problem) => (
                <div key={`${problem.slug}-${problem.detail}`} className="adm-note">
                  <AdminIcon name="alert" size={15} />
                  <span>
                    <b>{problem.course}</b> — {problem.detail}
                  </span>
                  <Link href={`/admin/courses/${problem.slug}`}>Fix</Link>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
