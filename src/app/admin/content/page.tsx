import Link from "next/link";
import { AdminIcon } from "@/components/admin/AdminIcon";
import { ContentTable } from "@/components/admin/ContentTable";
import { countByStatus, listContent, SECTIONS, STATUSES } from "@/lib/admin/content-writes";
import type { ContentSection, ContentStatus } from "@/types/content.types";

/** Everything, filterable. The filters are links so the view is shareable. */
export default async function ContentListPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string; status?: string; search?: string }>;
}) {
  const params = await searchParams;
  const section = SECTIONS.includes(params.section as ContentSection)
    ? (params.section as ContentSection)
    : undefined;
  const status = STATUSES.includes(params.status as ContentStatus)
    ? (params.status as ContentStatus)
    : undefined;

  const [{ items, total }, counts] = await Promise.all([
    listContent({
      section,
      status,
      search: params.search?.trim() || undefined,
      limit: 200,
    }),
    countByStatus().catch(() => ({}) as Awaited<ReturnType<typeof countByStatus>>),
  ]);

  // chip counts respect the other filter, so they say what clicking would show
  const inSections = section ? [section] : SECTIONS;
  const sectionCount = (name?: string) =>
    (name ? [name] : SECTIONS).reduce(
      (n, sec) =>
        n +
        (status
          ? (counts[sec]?.[status] ?? 0)
          : Object.values(counts[sec] ?? {}).reduce((a, b) => a + b, 0)),
      0,
    );
  const statusCount = (value?: ContentStatus) =>
    inSections.reduce(
      (n, sec) =>
        n +
        (value
          ? (counts[sec]?.[value] ?? 0)
          : Object.values(counts[sec] ?? {}).reduce((a, b) => a + b, 0)),
      0,
    );

  const link = (next: Record<string, string | undefined>) => {
    const query = new URLSearchParams();
    const merged = { section, status, search: params.search, ...next };
    for (const [key, value] of Object.entries(merged)) {
      if (value) query.set(key, value);
    }
    const string = query.toString();
    return `/admin/content${string ? `?${string}` : ""}`;
  };

  const filtered = Boolean(section || status || params.search);

  return (
    <>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">Content</h1>
          <p className="adm-sub">
            {total} piece{total === 1 ? "" : "s"}
            {section ? ` in ${section}` : " across every section"}
            {status ? `, ${status}` : ""}
            {params.search ? ` matching “${params.search}”` : ""}
          </p>
        </div>
        <div className="adm-actions">
          <Link href="/admin/content/new" className="btn btnPrimary">
            <AdminIcon name="plus" size={15} />
            New piece
          </Link>
        </div>
      </div>

      <div className="adm-toolbar">
        <div className="adm-toolbar-row">
          <form className="adm-search" action="/admin/content" method="get">
            <AdminIcon name="search" size={15} />
            {section && <input type="hidden" name="section" value={section} />}
            {status && <input type="hidden" name="status" value={status} />}
            <input
              type="search"
              name="search"
              defaultValue={params.search ?? ""}
              placeholder="Search title, slug or summary"
              aria-label="Search content"
            />
            <button type="submit">Search</button>
          </form>
          {filtered && (
            <Link href="/admin/content" className="btn btnQuiet btnSm">
              Clear filters
            </Link>
          )}
        </div>
        <div className="adm-toolbar-row">
          <nav className="adm-chips" aria-label="Section">
            <span className="adm-chips-label">Section</span>
            <Link
              href={link({ section: undefined })}
              className="adm-chip"
              aria-current={!section ? "page" : undefined}
            >
              All <small>{sectionCount()}</small>
            </Link>
            {SECTIONS.map((value) => (
              <Link
                key={value}
                href={link({ section: value })}
                className="adm-chip"
                aria-current={section === value ? "page" : undefined}
              >
                {value} <small>{sectionCount(value)}</small>
              </Link>
            ))}
          </nav>
          <nav className="adm-chips" aria-label="Status">
            <span className="adm-chips-label">Status</span>
            <Link
              href={link({ status: undefined })}
              className="adm-chip"
              aria-current={!status ? "page" : undefined}
            >
              Any <small>{statusCount()}</small>
            </Link>
            {STATUSES.map((value) => (
              <Link
                key={value}
                href={link({ status: value })}
                className="adm-chip"
                aria-current={status === value ? "page" : undefined}
              >
                {value} <small>{statusCount(value)}</small>
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <ContentTable rows={items} />
    </>
  );
}
