"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/site/toast";
import { AdminIcon } from "./AdminIcon";
import type { ContentStatus } from "@/types/content.types";

/**
 * The content list, with the row actions.
 *
 * "Delete" archives — the document survives, disappears from the site and the
 * sitemap, and can be restored. The real purge is a separate action that asks
 * for the site password, because it cannot be undone.
 */

export type Row = {
  section: string;
  slug: string;
  title: string;
  status: ContentStatus;
  tag: string;
  publishedAt: string;
  updatedAt: string;
  words: number;
};

export function ContentTable({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const { addToast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  const act = async (row: Row, run: () => Promise<Response>, done: string) => {
    const key = `${row.section}/${row.slug}`;
    setBusy(key);
    try {
      const response = await run();
      const data = await response.json().catch(() => ({}));

      if (response.status === 428) {
        addToast({
          variant: "danger",
          message: "Enter the site password on a protected page first, then try again.",
        });
        return;
      }
      if (response.status === 422) {
        addToast({
          variant: "danger",
          message: data.problems?.[0]?.detail ?? "Fix the editorial problems first.",
        });
        return;
      }
      if (!response.ok) throw new Error(data.error || "That did not work");

      addToast({ variant: "success", message: done });
      router.refresh();
    } catch (error) {
      addToast({
        variant: "danger",
        message: error instanceof Error ? error.message : "That did not work",
      });
    } finally {
      setBusy(null);
    }
  };

  const setStatus = (row: Row, status: ContentStatus) =>
    act(
      row,
      () =>
        fetch(`/api/admin/content/${row.section}/${row.slug}/status`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }),
      `${row.title} is now ${status}.`,
    );

  /** A draft copy under a fresh slug, so it can never overwrite an existing piece. */
  const duplicate = (row: Row) =>
    act(
      row,
      async () => {
        const source = await fetch(`/api/admin/content/${row.section}/${row.slug}`);
        const data = await source.clone().json().catch(() => ({}));
        const r = data.record;
        if (!source.ok || !r) return source;
        const m = r.metadata ?? {};
        return fetch("/api/admin/content", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            section: r.section,
            title: `${m.title} (copy)`,
            slug: `${r.slug}-copy-${Date.now().toString(36).slice(-4)}`,
            summary: m.summary,
            body: r.content,
            bodyFormat: r.bodyFormat,
            tag: m.tag,
            topics: m.topics,
            image: m.image,
            images: m.images,
            link: m.link,
            team: m.team,
            status: "draft",
            publishedAt: null,
          }),
        });
      },
      `${row.title} duplicated as a draft.`,
    );

  const purge = (row: Row) => {
    if (
      !window.confirm(
        `Permanently delete "${row.title}"?\n\nThis cannot be undone. Archive it instead if you might want it back.`,
      )
    ) {
      return;
    }
    return act(
      row,
      () => fetch(`/api/admin/content/${row.section}/${row.slug}?purge=1`, { method: "DELETE" }),
      `${row.title} deleted.`,
    );
  };

  if (rows.length === 0) {
    return (
      <div className="ds-admin-card">
        <div className="ds-admin-empty">
          <b>Nothing here</b>
          <span>No pieces match this view. Change the filters or write something new.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="ds-admin-card">
      <div className="ds-admin-scroll">
        <table className="ds-admin-table is-cards">
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Section</th>
              <th scope="col">Status</th>
              <th scope="col">Words</th>
              <th scope="col">Edited</th>
              <th scope="col">
                <span className="ds-sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const key = `${row.section}/${row.slug}`;
              const working = busy === key;

              return (
                <tr key={key}>
                  <td>
                    <Link href={`/admin/content/${row.section}/${row.slug}`} className="ttl">
                      {row.title}
                      <span className="ds-admin-mono">
                        /{row.section}/{row.slug}
                      </span>
                    </Link>
                  </td>
                  <td className="mono" data-label="Section">
                    {row.section}
                  </td>
                  <td>
                    <span className={`ds-badge ds-badge-${row.status}`}>{row.status}</span>
                  </td>
                  <td className="num" data-label="Words">
                    {row.words || "—"}
                  </td>
                  <td className="num" data-label="Edited">
                    {row.updatedAt ? row.updatedAt.slice(0, 10) : "—"}
                  </td>
                  <td className="acts-cell">
                    <span className="acts">
                      <button
                        type="button"
                        className="ds-admin-btn is-sm"
                        disabled={working}
                        onClick={() => setStatus(row, row.status === "published" ? "draft" : "published")}
                      >
                        {row.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        type="button"
                        className="ds-admin-btn is-sm"
                        disabled={working}
                        onClick={() => setStatus(row, row.status === "archived" ? "draft" : "archived")}
                      >
                        {row.status === "archived" ? "Restore" : "Archive"}
                      </button>
                      <button
                        type="button"
                        className="ds-admin-btn is-sm"
                        disabled={working}
                        onClick={() => duplicate(row)}
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        className="ds-admin-icon is-bad"
                        disabled={working}
                        onClick={() => purge(row)}
                        aria-label={`Delete ${row.title} permanently`}
                        title="Permanent — asks for confirmation"
                      >
                        <AdminIcon name="trash" />
                      </button>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="ds-admin-foot">
        <span>
          {rows.length} piece{rows.length === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}
