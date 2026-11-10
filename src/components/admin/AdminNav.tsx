"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/site/theme";
import { AdminIcon, type ICONS } from "./AdminIcon";

const LINKS: { href: string; label: string; icon: keyof typeof ICONS; exact?: boolean }[] = [
  { href: "/admin", label: "Overview", icon: "dash", exact: true },
  { href: "/admin/content", label: "Content", icon: "list" },
  { href: "/admin/drafts", label: "Drafts", icon: "edit" },
  { href: "/admin/courses", label: "Courses", icon: "course" },
];

function useActive() {
  const pathname = usePathname() ?? "";
  return (link: (typeof LINKS)[number]) =>
    link.exact ? pathname === link.href : pathname.startsWith(link.href);
}

function Links({ counts }: { counts?: Record<string, number> }) {
  const isActive = useActive();
  return LINKS.map((link) => {
    const active = isActive(link);
    const count = counts?.[link.href];
    return (
      <Link
        key={link.href}
        href={link.href}
        className="ds-admin-link"
        aria-current={active ? "page" : undefined}
      >
        {counts && <AdminIcon name={link.icon} size={15} />}
        {link.label}
        {count !== undefined && <small>{count}</small>}
      </Link>
    );
  });
}

/** Desktop sidebar: sections, per-section counts, who is signed in, theme. */
export function AdminSidebar({
  email,
  counts,
  sections,
}: {
  email: string;
  counts: Record<string, number>;
  sections: { name: string; count: number }[];
}) {
  const { theme, toggle } = useTheme();
  return (
    <aside className="ds-admin-side" aria-label="Admin navigation">
      <Link href="/admin" className="ds-admin-brand">
        {/* biome-ignore lint/performance/noImgElement: 24px pixel icon */}
        <img src="/icon.png" alt="" width={24} height={24} />
        derpx06
        <span className="ds-admin-tag">admin</span>
      </Link>
      <nav aria-label="Admin sections" style={{ display: "contents" }}>
        <Links counts={counts} />
      </nav>
      <span className="ds-admin-label">Sections</span>
      {sections.map((section) => (
        <Link
          key={section.name}
          href={`/admin/content?section=${section.name}`}
          className="ds-admin-link is-section"
        >
          <i />
          {section.name}
          <small>{section.count}</small>
        </Link>
      ))}
      <Link href="/" className="ds-admin-link is-section" style={{ marginTop: 8 }}>
        View site ↗
      </Link>
      <div className="ds-admin-who">
        <span>
          <b title={email}>{email}</b>
          <small>Owner</small>
        </span>
        <button
          type="button"
          className="ds-admin-icon is-box"
          onClick={toggle}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        >
          <AdminIcon name={theme === "dark" ? "sun" : "moon"} />
        </button>
      </div>
    </aside>
  );
}

/** Narrow screens: the same destinations as a scrolling strip under the top bar. */
export function AdminTabs() {
  return (
    <nav className="ds-admin-tabs" aria-label="Admin sections (compact)">
      <Links />
    </nav>
  );
}

const NAMES: Record<string, string> = {
  content: "Content",
  drafts: "Drafts",
  courses: "Courses",
  new: "New piece",
};

export function AdminCrumb() {
  const pathname = usePathname() ?? "";
  const parts = pathname.split("/").filter(Boolean).slice(1);
  const last = parts.length ? (NAMES[parts[0]] ?? parts[0]) : "Overview";
  const tail = parts.length > 1 ? decodeURIComponent(parts[parts.length - 1]) : null;
  return (
    <nav className="ds-admin-crumb" aria-label="Breadcrumb">
      <span>Admin</span>
      <span aria-hidden="true">/</span>
      {tail ? <span>{last}</span> : <b>{last}</b>}
      {tail && (
        <>
          <span aria-hidden="true">/</span>
          <b>{tail}</b>
        </>
      )}
    </nav>
  );
}
