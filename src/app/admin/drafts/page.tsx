import Link from "next/link";
import { ContentTable } from "@/components/admin/ContentTable";
import { listContent } from "@/lib/admin/content-writes";

/**
 * The draft store: everything unpublished, across every section.
 *
 * The old /blog/editor/drafts only ever listed blog, so a draft explainer or
 * lesson was invisible.
 */
export default async function DraftsPage() {
  const [drafts, archived] = await Promise.all([
    listContent({ status: "draft", limit: 200 }),
    listContent({ status: "archived", limit: 200 }),
  ]);

  return (
    <>
      <div className="ds-admin-head">
        <div>
          <h1 className="ds-admin-h1">Drafts</h1>
          <span className="ds-admin-sub" style={{ maxWidth: "60ch" }}>
            Nothing here is on the site. Publishing runs the editorial checks first and refuses if
            anything would render wrong.
          </span>
        </div>
        <Link href="/admin/content/new" className="ds-admin-btn is-ink">
          New piece
        </Link>
      </div>

      <ContentTable rows={drafts.items} />

      {archived.items.length > 0 && (
        <>
          <div className="ds-admin-head">
            <div>
              <h2 className="ds-admin-h1" style={{ fontSize: 18 }}>
                Archived
              </h2>
              <span className="ds-admin-sub">Off the site, still recoverable.</span>
            </div>
          </div>
          <ContentTable rows={archived.items} />
        </>
      )}
    </>
  );
}
