"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useToast } from "@/components/site/toast";
import { AdminIcon } from "./AdminIcon";
import { fmtDate } from "./format";
import { RowMenu, type MenuItem } from "./RowMenu";
import { EmptyState, StatusBadge } from "./ui";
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

type SortKey = "title" | "section" | "status" | "words" | "updatedAt";

const COLUMNS: { key: SortKey; label: string; num?: boolean; hideSm?: boolean }[] = [
  { key: "title", label: "Title" },
  { key: "section", label: "Section", hideSm: true },
  { key: "status", label: "Status" },
  { key: "words", label: "Words", num: true, hideSm: true },
  { key: "updatedAt", label: "Edited", num: true },
];

export function ContentTable({
  rows: input,
  emptyHint,
}: {
  rows: Row[];
  emptyHint?: React.ReactNode;
}) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);
  const rows = useMemo(() => {
    if (!sort) return input;
    const { key, dir } = sort;
    return [...input].sort((a, b) => {
      const x = a[key];
      const y = b[key];
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * dir;
    });
  }, [input, sort]);
  // none -> natural direction -> reverse -> none
  const toggleSort = (key: SortKey) => {
    const first = key === "title" || key === "section" ? 1 : -1;
    setSort((cur) =>
      cur?.key !== key ? { key, dir: first } : cur.dir === first ? { key, dir: first === 1 ? -1 : 1 } : null,
    );
  };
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
      <div className="adm-card">
        <EmptyState title="No pieces match this view">
          {emptyHint ?? "Clear a filter, or start writing something new."}
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="adm-card">
      <table className="adm-table">
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`${col.num ? "is-num" : ""}`}
                aria-sort={sort?.key === col.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
              >
                <button type="button" className="adm-sort" onClick={() => toggleSort(col.key)}>
                  {col.label}
                  <AdminIcon name="sort" size={12} />
                </button>
              </th>
            ))}
            <th scope="col" className="is-num">
              <span className="srOnly">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const key = `${row.section}/${row.slug}`;
            const working = busy === key;
            const editHref = `/admin/content/${row.section}/${row.slug}`;
            const published = row.status === "published";
            const archived = row.status === "archived";

            // one primary action per row; everything else lives in the menu
            const primary = published ? (
              <Link href={editHref} className="btn btnGhost btnSm">
                Edit
              </Link>
            ) : archived ? (
              <button type="button" className="btn btnGhost btnSm" disabled={working} onClick={() => setStatus(row, "draft")}>
                Restore
              </button>
            ) : (
              <button type="button" className="btn btnAccent btnSm" disabled={working} onClick={() => setStatus(row, "published")}>
                Publish
              </button>
            );

            const items: MenuItem[] = [
              { label: "Edit", icon: "edit", href: editHref },
              ...(published ? [{ label: "View on site", icon: "external" as const, href: `/${row.section}/${row.slug}`, external: true }] : []),
              { label: "Duplicate as draft", icon: "copy", onSelect: () => duplicate(row) },
              ...(published ? [{ label: "Unpublish", icon: "eye" as const, onSelect: () => setStatus(row, "draft") }] : []),
              ...(published || archived ? [] : [{ label: "Archive", icon: "archive" as const, onSelect: () => setStatus(row, "archived") }]),
              ...(published ? [{ label: "Archive", icon: "archive" as const, onSelect: () => setStatus(row, "archived") }] : []),
              ...(archived ? [{ label: "Restore to drafts", icon: "restore" as const, onSelect: () => setStatus(row, "draft") }] : []),
              { type: "sep" },
              { label: "Delete permanently…", icon: "trash", danger: true, onSelect: () => purge(row) },
            ];

            return (
              <tr key={key} className={working ? "is-busy" : undefined}>
                <td className="is-title">
                  <Link href={editHref} className="adm-ttl" title={row.title}>
                    <b>{row.title}</b>
                    <span className="adm-mono">
                      /{row.section}/{row.slug}
                    </span>
                  </Link>
                </td>
                <td className="adm-cap is-hide-sm">{row.section}</td>
                <td className="is-status">
                  <StatusBadge status={row.status} />
                </td>
                <td className="is-num adm-n is-hide-sm" data-label="Words">
                  {row.words ? row.words.toLocaleString("en-US") : "—"}
                </td>
                <td className="is-num adm-date" data-label="Edited">
                  {fmtDate(row.updatedAt)}
                </td>
                <td className="is-act">
                  <span className="adm-acts">
                    {primary}
                    <RowMenu label={`More actions for ${row.title}`} items={items} disabled={working} />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="adm-foot">
        <span>
          {rows.length} piece{rows.length === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}
