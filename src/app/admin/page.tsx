import Link from "next/link";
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

  const sum = (section: string) => Object.values(counts[section] ?? {}).reduce((a, n) => a + n, 0);
  const tally = (status: string) =>
    SECTIONS.reduce((n, section) => n + (counts[section]?.[status] ?? 0), 0);
  const kpis = [
    { label: "Published", value: tally("published") },
    { label: "Drafts", value: tally("draft") },
    { label: "Archived", value: tally("archived") },
    { label: "Courses", value: courses.length },
  ];

  return (
    <>
      <div className="ds-admin-head">
        <div>
          <h1 className="ds-admin-h1">Overview</h1>
          <span className="ds-admin-sub">
            {drafts.total > 0
              ? `${drafts.total} draft${drafts.total === 1 ? "" : "s"} waiting.`
              : "Nothing waiting. Everything is published."}
          </span>
        </div>
        <div className="ds-admin-actions">
          <Link href="/admin/courses" className="ds-admin-btn">
            Courses
          </Link>
          <Link href="/admin/content/new" className="ds-admin-btn is-ink">
            New piece
          </Link>
        </div>
      </div>

      <div className="ds-admin-kpis">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="ds-admin-kpi">
            <span>{kpi.label}</span>
            <b>{kpi.value}</b>
          </div>
        ))}
      </div>

      <div className="ds-admin-grid">
        <section className="ds-admin-card" aria-labelledby="recent-h">
          <div className="ds-admin-cardhead">
            <h2 id="recent-h">Recently edited</h2>
            <Link href="/admin/content">View all →</Link>
          </div>
          {recent.items.length === 0 && (
            <div className="ds-admin-empty">
              <b>Nothing yet</b>
              <span>Create the first piece to see it here.</span>
            </div>
          )}
          {recent.items.map((item) => (
            <Link
              key={`${item.section}/${item.slug}`}
              href={`/admin/content/${item.section}/${item.slug}`}
              className="ds-admin-row"
            >
              <span className="grow">
                <span className="t">{item.title}</span>
                <span className="ds-admin-mono">
                  {item.section} · {item.updatedAt ? item.updatedAt.slice(0, 10) : "—"}
                </span>
              </span>
              <span className={`ds-badge ds-badge-${item.status}`}>{item.status}</span>
            </Link>
          ))}
        </section>

        <div className="ds-admin-stack">
          <section className="ds-admin-card" aria-labelledby="sections-h">
            <div className="ds-admin-cardhead">
              <h2 id="sections-h">Sections</h2>
              <Link href="/admin/drafts">Drafts →</Link>
            </div>
            {SECTIONS.map((section) => {
              const total = sum(section);
              const published = counts[section]?.published ?? 0;
              return (
                <Link
                  key={section}
                  href={`/admin/content?section=${section}`}
                  className="ds-admin-row"
                >
                  <span className="t grow">{section}</span>
                  <span className="ds-admin-bar" role="img" aria-label={`${published} of ${total} published`}>
                    <i style={{ width: `${total ? Math.round((published / total) * 100) : 0}%` }} />
                  </span>
                  <span className="ds-admin-mono" style={{ width: 70, textAlign: "right" }}>
                    {published} / {total}
                  </span>
                </Link>
              );
            })}
          </section>

          <section className="ds-admin-card" aria-labelledby="drafts-h">
            <div className="ds-admin-cardhead">
              <h2 id="drafts-h">Drafts</h2>
            </div>
            {drafts.items.length === 0 && (
              <div className="ds-admin-row">
                <span className="ds-admin-mono">No drafts.</span>
              </div>
            )}
            {drafts.items.map((item) => (
              <Link
                key={`${item.section}/${item.slug}`}
                href={`/admin/content/${item.section}/${item.slug}`}
                className="ds-admin-row"
              >
                <span className="grow">
                  <span className="t">{item.title}</span>
                  <span className="ds-admin-mono">
                    {item.section} · {item.updatedAt ? item.updatedAt.slice(0, 10) : "—"}
                  </span>
                </span>
                <span className="ds-badge ds-badge-draft">draft</span>
              </Link>
            ))}
          </section>

          {broken.length > 0 && (
            <section className="ds-admin-panel" aria-labelledby="broken-h">
              <h2 id="broken-h">Broken course references</h2>
              <div>
                {broken.slice(0, 10).map((problem) => (
                  <div key={`${problem.slug}-${problem.detail}`} className="ds-admin-note">
                    <span style={{ flex: 1 }}>
                      <b>{problem.course}</b> — {problem.detail}
                    </span>
                    <Link href={`/admin/courses/${problem.slug}`} className="ds-admin-mono">
                      fix
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
