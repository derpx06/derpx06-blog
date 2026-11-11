import Link from "next/link";
import { AdminIcon } from "@/components/admin/AdminIcon";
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
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">Drafts</h1>
          <p className="adm-sub">
            Nothing here is on the site. Publishing runs the editorial checks first and refuses if
            anything would render wrong.
          </p>
        </div>
        <div className="adm-actions">
          <Link href="/admin/content/new" className="btn btnPrimary">
            <AdminIcon name="plus" size={15} />
            New piece
          </Link>
        </div>
      </div>

      <ContentTable
        rows={drafts.items}
        emptyHint="No drafts waiting. Start a new piece and it will collect here until you publish it."
      />

      {archived.items.length > 0 && (
        <>
          <div className="adm-section-head">
            <div>
              <h2 className="adm-h2">Archived</h2>
              <p className="adm-sub">Off the site, still recoverable.</p>
            </div>
          </div>
          <ContentTable rows={archived.items} />
        </>
      )}
    </>
  );
}
