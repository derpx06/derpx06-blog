"use client";

import { Sticker } from "@/components/site/Sticker";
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

const SECTION_COLOR: Record<string, string> = {
  blog: "var(--acc)",
  explainers: "var(--blue)",
  learn: "var(--teal)",
  work: "var(--amber)",
};

function Links({ counts }: { counts?: Record<string, number> }) {
  const pathname = usePathname() ?? "";
  return LINKS.map((link) => {
    const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
    const count = counts?.[link.href];
    return (
      <Link
        key={link.href}
        href={link.href}
        className="adm-link"
        aria-current={active ? "page" : undefined}
      >
        <AdminIcon name={link.icon} size={16} />
        {link.label}
        {count !== undefined && <small>{count}</small>}
      </Link>
    );
  });
}

/** Desktop sidebar: destinations with counts, the four sections, and who is signed in. */
export function AdminSidebar({
  email,
  counts,
  sections,
}: {
  email: string;
  counts: Record<string, number>;
  sections: { name: string; count: number }[];
}) {
  return (
    <aside className="adm-side" aria-label="Admin">
      <Link href="/admin" className="adm-brand">
        {/* biome-ignore lint/performance/noImgElement: 24px pixel icon */}
        <img src="/icon.png" alt="" width={24} height={24} />
        derpx06
        <small>admin</small>
      </Link>
      <nav aria-label="Admin sections" style={{ display: "contents" }}>
        <Links counts={counts} />
        <span className="adm-label">Sections</span>
        {sections.map((section) => (
          <Link
            key={section.name}
            href={`/admin/content?section=${section.name}`}
            className="adm-link is-sub"
            style={{ "--sec": SECTION_COLOR[section.name] } as React.CSSProperties}
          >
            <i />
            <span style={{ textTransform: "capitalize" }}>{section.name}</span>
            <small>{section.count}</small>
          </Link>
        ))}
      </nav>
      <div className="adm-who">
        <Sticker name="duck" size={34} rotate={8} tone="amber" className="adm-duck" />
        <b title={email}>{email}</b>
        <small>Owner</small>
      </div>
    </aside>
  );
}

/** Narrow screens: the same destinations as a scrolling strip under the top bar. */
export function AdminTabs() {
  return (
    <nav className="adm-tabs" aria-label="Admin sections (compact)">
      <Links />
    </nav>
  );
}

const NAMES: Record<string, string> = {
  content: "Content",
  drafts: "Drafts",
  courses: "Courses",
  lesson: "Lessons",
  new: "New piece",
};

/** The single top bar: where you are, a way back to the public site, and the theme switch. */
export function AdminTop() {
  const pathname = usePathname() ?? "";
  const { theme, toggle } = useTheme();
  const parts = pathname.split("/").filter(Boolean).slice(1);
  const last = parts.length ? (NAMES[parts[0]] ?? parts[0]) : "Overview";
  const tail = parts.length > 1 ? decodeURIComponent(parts[parts.length - 1]) : null;
  const root = parts.length ? `/admin/${parts[0]}` : null;

  return (
    <header className="adm-top">
      <Link href="/admin" className="adm-brand" aria-label="Admin home">
        {/* biome-ignore lint/performance/noImgElement: 24px pixel icon */}
        <img src="/icon.png" alt="" width={24} height={24} />
      </Link>
      <nav className="adm-crumb" aria-label="Breadcrumb">
        <Link href="/admin">Admin</Link>
        <span aria-hidden="true">/</span>
        {tail && root ? <Link href={root}>{last}</Link> : <b>{last}</b>}
        {tail && (
          <>
            <span aria-hidden="true">/</span>
            <b>{tail}</b>
          </>
        )}
      </nav>
      <div className="adm-top-actions">
        <Link href="/" className="adm-toplink">
          View site
          <AdminIcon name="external" size={14} />
        </Link>
        <button
          type="button"
          className="adm-iconbtn"
          onClick={toggle}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        >
          <AdminIcon name={theme === "dark" ? "sun" : "moon"} size={16} />
        </button>
      </div>
    </header>
  );
}
