"use client";

import Link from "next/link";
import { Icon } from "@/components/site/icons";
import { PixelShades } from "@/components/site/PixelShades";
import { useReader } from "@/components/site/ReaderProvider";
import { SignOutButton } from "@/components/site/SignOutButton";
import { SavedSkeleton } from "@/components/site/Skeletons";
import { Sticker } from "@/components/site/Sticker";
import { toneOf } from "@/lib/tone";
import type { SavedEntry } from "@/lib/reader-selectors";
import s from "./saved.module.scss";

function kindOf(href: string) {
  if (href.startsWith("/explainers")) return "Explainer";
  if (href.startsWith("/learn")) return "Notes";
  return "Article";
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
          <div className={s.gateStickers} aria-hidden="true">
            <Sticker name="padlock" size={64} rotate={8} tone="amber" float />
            <Sticker name="key" size={52} rotate={-14} tone="teal" />
            <Sticker name="sparkle" size={30} tone="violet" />
          </div>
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
          <p className={s.lede}>Articles, explainers and notes you bookmarked to come back to.</p>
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
          <div className={s.art} aria-hidden="true">
            <Sticker name="book" size={92} rotate={-6} tone="blue" className={s.a1} />
            <Sticker name="heart" size={56} rotate={12} tone="rose" className={s.a2} float />
            <Sticker name="ghost" size={64} rotate={-9} tone="violet" className={s.a3} />
            <Sticker name="sparkle" size={34} tone="amber" className={s.a4} />
          </div>
          <div className={s.emptyCopy}>
            <h2 className={s.emptyTitle}>Nothing saved yet.</h2>
            <p className={s.emptyP}>Tap the bookmark on any article or explainer and it lands here, ready for when you have the time.</p>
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
    <article className={`card ${s.item}`} data-tone={toneOf(kindOf(item.href))}>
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
