import Link from "next/link";
import { AdminIcon } from "@/components/admin/AdminIcon";
import { ContentTable } from "@/components/admin/ContentTable";
import { listContent, SECTIONS, STATUSES } from "@/lib/admin/content-writes";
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

  const { items, total } = await listContent({
    section,
    status,
    search: params.search?.trim() || undefined,
    limit: 200,
  });

  const link = (next: Record<string, string | undefined>) => {
    const query = new URLSearchParams();
    const merged = { section, status, search: params.search, ...next };
    for (const [key, value] of Object.entries(merged)) {
      if (value) query.set(key, value);
    }
    const string = query.toString();
    return `/admin/content${string ? `?${string}` : ""}`;
  };

  return (
    <>
      <div className="ds-admin-head">
        <div>
          <h1 className="ds-admin-h1">Content</h1>
          <span className="ds-admin-sub">
            {total} piece{total === 1 ? "" : "s"}
            {section ? ` in ${section}` : " across every section"}
          </span>
        </div>
        <Link href="/admin/content/new" className="ds-admin-btn is-ink">
          New piece
        </Link>
      </div>

      <div className="ds-admin-toolbar">
        <form className="ds-admin-search" action="/admin/content" method="get">
          <AdminIcon name="search" size={13} />
          {section && <input type="hidden" name="section" value={section} />}
          {status && <input type="hidden" name="status" value={status} />}
          <input
            type="search"
            name="search"
            defaultValue={params.search ?? ""}
            placeholder="Filter by title, slug or summary"
            aria-label="Search content"
          />
          <button type="submit" className="ds-admin-btn">
            Search
          </button>
        </form>
        <nav className="ds-admin-seg" aria-label="Section">
          <Link href={link({ section: undefined })} aria-current={!section ? "page" : undefined}>
            All
          </Link>
          {SECTIONS.map((value) => (
            <Link
              key={value}
              href={link({ section: value })}
              aria-current={section === value ? "page" : undefined}
            >
              {value}
            </Link>
          ))}
        </nav>
        <nav className="ds-admin-seg" aria-label="Status">
          <Link href={link({ status: undefined })} aria-current={!status ? "page" : undefined}>
            Any status
          </Link>
          {STATUSES.map((value) => (
            <Link
              key={value}
              href={link({ status: value })}
              aria-current={status === value ? "page" : undefined}
            >
              {value}
            </Link>
          ))}
        </nav>
      </div>

      <ContentTable rows={items} />
    </>
  );
}
