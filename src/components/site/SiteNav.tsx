"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SearchDoc } from "@/app/api/search/route";
import { person, routes } from "@/resources";
import { useReader } from "./ReaderProvider";
import { useTheme } from "./theme";
import { Icon } from "./icons";
import s from "./SiteNav.module.scss";

const NAV = [
  ["Writing", "/blog"],
  ["Explainers", "/explainers"],
  ["Notes", "/learn"],
  ["About", "/about"],
] as const;

function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open, close]);
  return ref;
}

const TINT: Record<SearchDoc["kind"], [string, string]> = {
  Writing: ["var(--amberSoft)", "var(--amberInk)"],
  Explainer: ["var(--accSoft)", "var(--accInk)"],
  Course: ["var(--tealSoft)", "var(--tealInk)"],
  Lesson: ["var(--blueSoft)", "var(--blueInk)"],
};
const markOf = (title: string) =>
  (title.replace(/[^A-Za-z0-9 ]/g, "").split(" ").find((w) => w && !/^(The|A|An|I|Your|What|Why|How)$/.test(w)) ?? title).slice(0, 2);

/** Live search: loads the index once on first focus, filters title/summary/meta as you type. */
function useSearch() {
  const [q, setQ] = useState("");
  const [docs, setDocs] = useState<SearchDoc[] | null>(null);
  const load = () => {
    if (docs) return;
    fetch("/api/search").then((r) => r.json()).then((d) => setDocs(d.docs ?? [])).catch(() => setDocs([]));
  };
  const needle = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (!needle || !docs) return [];
    const rank = (d: SearchDoc) => (d.title.toLowerCase().startsWith(needle) ? 0 : d.title.toLowerCase().includes(needle) ? 1 : 2);
    return docs
      .filter((d) => `${d.title} ${d.summary} ${d.meta}`.toLowerCase().includes(needle))
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, 7);
  }, [docs, needle]);
  return { q, setQ, load, needle, results, loading: !!needle && !docs };
}

/** Sticky 64px bar: brand, primary links, search with live results, theme, subscribe, reader controls. */
export function SiteNav() {
  const pathname = usePathname() || "/";
  const { ready, signedIn, user, isAdmin, saved } = useReader();
  const { theme, toggle } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [menu, setMenu] = useState(false);
  const [account, setAccount] = useState(false);
  const search = useSearch();
  const { q, setQ } = search;
  const input = useRef<HTMLInputElement>(null);
  const closeAll = () => { setMenu(false); setAccount(false); };
  const ref = useOutsideClose(menu || account || !!q, () => { closeAll(); setQ(""); });

  useEffect(() => { setMounted(true); }, []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: close menus and clear search on navigation
  useEffect(() => { setMenu(false); setAccount(false); setQ(""); }, [pathname]);
  // Cmd/Ctrl+K focuses the visible search box; with none visible (mobile) it falls through to the palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.key || e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return;
      const el = input.current;
      if (!el || el.offsetParent === null) return;
      e.preventDefault(); e.stopImmediatePropagation();
      el.focus(); el.select();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  const items = NAV.filter(([, href]) => routes[href as keyof typeof routes] !== false);
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);
  const count = signedIn ? saved.length : 0;
  const dark = mounted && theme === "dark";
  // admins get one context action for the page they're on: edit it, add to it, or open the CMS
  const art = pathname.match(/^\/(blog|explainers|work)(?:\/([a-z0-9-]+))?\/?$/);
  const note = pathname.match(/^\/learn(?:\/([a-z0-9-]+))?(?:\/([a-z0-9-]+))?\/?$/);
  const adminAction = !isAdmin ? null
    : art?.[2] ? { href: `/admin/content/${art[1]}/${art[2]}`, label: "Edit" }
    : art ? { href: `/admin/content/new?section=${art[1]}`, label: "New" }
    : note?.[2] ? { href: `/admin/lesson/${note[1]}/${note[2]}`, label: "Edit" }
    : note?.[1] ? { href: `/admin/courses/${note[1]}`, label: "Edit course" }
    : note ? { href: "/admin/courses", label: "Courses" }
    : { href: "/admin", label: "Admin" };
  const signOut = async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.assign("/"); };

  const { results, needle, loading } = search;
  const onSearchKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); setQ(""); }
    if (e.key === "Enter" && results[0]) window.location.assign(results[0].href);
  };
  const box = (id: string, inputRef?: React.Ref<HTMLInputElement>) => (
    <label className={s.search} data-on={q ? "" : undefined}>
      <Icon name="search" size={15} />
      <input ref={inputRef} id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} onFocus={search.load} onKeyDown={onSearchKey} placeholder="Search notes" aria-label="Search notes" autoComplete="off" />
      {q ? (
        <button type="button" className={s.clear} onClick={() => setQ("")} aria-label="Clear search"><Icon name="x" size={12} strokeWidth={2.4} /></button>
      ) : (
        <span aria-hidden="true" className={s.kbd}>⌘K</span>
      )}
    </label>
  );
  const resultList = needle && (
    <section className={s.results} aria-label="Search results" aria-live="polite">
      {results.map((r) => {
        const [tint, ink] = TINT[r.kind];
        return (
          <Link key={r.href} href={r.href} className={s.result}>
            <span className={s.mark} style={{ background: tint, color: ink }}>{markOf(r.title)}</span>
            <span className={s.resultText}><span>{r.title}</span><span className={s.resultKind}>{r.kind} · {r.meta}</span></span>
          </Link>
        );
      })}
      {!results.length && <span className={s.none}>{loading ? "Searching…" : <>No notes match “{q}”</>}</span>}
    </section>
  );

  return (
    <header className={s.header} ref={ref}>
      <div className={s.inner}>
        <Link href="/" className={s.brand} aria-label={`${person.name} home`}>
          {/* biome-ignore lint/performance/noImgElement: 28px pixel-art icon, must stay unfiltered */}
          <img src="/icon.png" alt="" width={28} height={28} className={s.mark28} />
          <span>derpx06<em>.dev</em></span>
        </Link>

        <nav className={s.links} aria-label="Primary">
          {items.map(([label, href]) => (
            <Link key={href} href={href} className={s.link} aria-current={current(href)}>{label}</Link>
          ))}
        </nav>

        <div className={s.right}>
          <div className={s.searchWrap}>{box("nav-search", input)}{resultList}</div>
          <button type="button" className={s.iconBtn} onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} title={dark ? "Light theme" : "Dark theme"}>
            {mounted ? <Icon name={dark ? "sun" : "moon"} size={17} /> : <span style={{ width: 17, height: 17 }} />}
          </button>
          <Link href="/saved" className={s.iconBtn} aria-current={current("/saved")} aria-label={`Saved, ${count} items`} title="Saved">
            <Icon name="bookmark" size={17} />
            {count > 0 && <span className={s.badge}>{count > 99 ? "99+" : count}</span>}
          </Link>
          {adminAction && (
            <Link href={adminAction.href} className={s.ghost} prefetch={false} title={adminAction.label === "Admin" ? "Admin dashboard" : adminAction.label}>
              {adminAction.label}
            </Link>
          )}
          {!ready ? null : signedIn && user ? (
            <button type="button" className={s.avatarBtn} onClick={() => { setAccount((v) => !v); setMenu(false); }} aria-expanded={account} aria-haspopup="menu" aria-label="Account menu">
              <span className={s.initial}>{(user.name || user.email).trim().charAt(0).toUpperCase()}</span>
            </button>
          ) : (
            <Link href={`/signin?next=${encodeURIComponent(pathname)}`} className={s.ghost}>Sign in</Link>
          )}
          <a href="#subscribe" className={s.cta}>Subscribe</a>
          <button type="button" className={s.menuBtn} onClick={() => { setMenu((v) => !v); setAccount(false); }} aria-expanded={menu} aria-label="Menu">
            <Icon name={menu ? "x" : "menu"} size={17} />
          </button>
        </div>
      </div>

      {menu && (
        <div className={s.mobile}>
          {items.map(([label, href]) => (
            <Link key={href} href={href} className={s.mItem} aria-current={current(href)}>{label}</Link>
          ))}
          <Link href="/saved" className={s.mItem} aria-current={current("/saved")}>Saved{count > 0 && <span className={s.mCount}>{count}</span>}</Link>
          {!signedIn && ready && <Link href={`/signin?next=${encodeURIComponent(pathname)}`} className={s.mItem}>Sign in</Link>}
          <div className={s.mSearch}>{box("nav-search-m")}{resultList}</div>
          <a href="#subscribe" className={s.mCta}>Subscribe to the weekly letter</a>
        </div>
      )}
      {account && user && (
        <div className={s.dropdown} role="menu">
          <div className={s.who}>{user.email}</div>
          <Link href="/saved" className={s.item} role="menuitem">Saved<Icon name="bookmark" size={14} /></Link>
          <Link href="/learn" className={s.item} role="menuitem">My progress<Icon name="check" size={14} /></Link>
          {isAdmin && <Link href="/admin" className={s.item} role="menuitem">Admin<Icon name="arrowRight" size={14} /></Link>}
          <button type="button" className={s.item} role="menuitem" onClick={signOut}>Sign out<Icon name="logout" size={14} /></button>
        </div>
      )}
    </header>
  );
}
