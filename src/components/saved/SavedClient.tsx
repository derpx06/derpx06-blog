"use client";

import Link from "next/link";
import { Icon } from "@/components/site/icons";
import { PixelShades } from "@/components/site/PixelShades";
import { useReader } from "@/components/site/ReaderProvider";
import { SignOutButton } from "@/components/site/SignOutButton";
import { SavedSkeleton } from "@/components/site/Skeletons";
import type { SavedEntry } from "@/lib/reader-selectors";
import s from "./saved.module.scss";

function kindOf(href: string) {
  if (href.startsWith("/explainers")) return "Explainer";
  if (href.startsWith("/learn")) return "Notes";
  return "Essay";
}

function ago(ts: number) {
  const m = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d < 30 ? `${d}d ago` : new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function SavedClient() {
  const { signedIn, ready, saved, toggleSaved } = useReader();
  const items = [...saved].sort((a, b) => b.savedAt - a.savedAt);
  const count = items.length;

  if (ready && !signedIn) {
    return (
      <div className={`wrap ${s.page}`}>
        <div className={`darkCard ${s.gate}`}>
          <span className="glow" aria-hidden="true" />
          <PixelShades className={s.gateShades} width={88} />
          <h1 className={s.gateTitle}>Your reading list lives on your account.</h1>
          <p className={s.gateP}>Sign in to see what you saved. Pieces you bookmark follow you to every device.</p>
          <div className={s.actions}>
            <Link href="/signin?next=/saved" className="btnAccent btnLg">Sign in</Link>
            <Link href="/signup?next=/saved" className="btnGhost btnLg">Create account</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`wrap ${s.page}`}>
      <header className={s.head}>
        <div className={s.headCopy}>
          <h1 className={s.h1}>Saved</h1>
          <p className={s.lede}>Essays, explainers and notes you bookmarked to come back to.</p>
        </div>
        {ready && (
          <div className={s.meta}>
            <span className={`mono ${s.count}`}>{count} {count === 1 ? "piece" : "pieces"}</span>
            <SignOutButton />
          </div>
        )}
      </header>

      {!ready ? (
        <SavedSkeleton />
      ) : count === 0 ? (
        <div className={s.empty}>
          <svg className={s.art} viewBox="0 0 280 200" fill="none" aria-hidden="true">
            <rect x="60" y="34" width="150" height="150" rx="14" fill="var(--bg)" stroke="currentColor" strokeWidth="2" transform="rotate(-8 135 109)" />
            <rect x="72" y="26" width="150" height="150" rx="14" fill="var(--bg)" stroke="currentColor" strokeWidth="2" transform="rotate(4 147 101)" />
            <rect x="84" y="18" width="150" height="150" rx="14" fill="var(--card)" stroke="currentColor" strokeWidth="2" />
            <g stroke="var(--line-strong)" strokeWidth="6" strokeLinecap="round">
              <path d="M104 78h70M104 98h92M104 118h56" />
            </g>
            <path d="M196 18v70l-16-11-16 11V18z" fill="var(--acc)" />
            <g fill="var(--acc)" opacity="0.3"><rect x="240" y="150" width="8" height="8" /><rect x="40" y="60" width="8" height="8" /><rect x="52" y="72" width="8" height="8" /></g>
          </svg>
          <div className={s.emptyCopy}>
            <h2 className={s.emptyTitle}>Nothing saved yet.</h2>
            <p className={s.emptyP}>Tap the bookmark on any essay or explainer and it lands here, ready for when you have the time.</p>
            <div className={s.actions}>
              <Link href="/blog" className="btnAccent btnLg">Browse writing</Link>
              <Link href="/explainers" className="btnGhost btnLg">See explainers</Link>
            </div>
          </div>
        </div>
      ) : (
        <div className={s.grid}>
          {items.map((it) => <Item key={it.slug} item={it} onRemove={() => void toggleSaved(it)} />)}
        </div>
      )}
    </div>
  );
}

function Item({ item, onRemove }: { item: SavedEntry; onRemove: () => void }) {
  return (
    <article className={`card ${s.item}`}>
      <span className={`tag ${s.kind}`}>{kindOf(item.href)}</span>
      <Link href={item.href} className={s.title}>{item.title}</Link>
      <div className={s.foot}>
        {item.minutes > 0 && <span>{item.minutes} min read</span>}
        <span className={`mono ${s.when}`}>{ago(item.savedAt)}</span>
        <button type="button" className={s.remove} onClick={onRemove} aria-label={`Remove "${item.title}" from saved`} title="Remove from saved">
          <Icon name="bookmark" size={15} fill="currentColor" />
        </button>
      </div>
    </article>
  );
}
