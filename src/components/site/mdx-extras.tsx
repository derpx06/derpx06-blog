import type { ReactNode } from "react";
import s from "./mdx-extras.module.scss";

/**
 * Premade article blocks. Each takes markdown children (or plain string props),
 * so a writer fills them in the canvas like ordinary text; no `{…}` needed.
 */

type Kids = { children?: ReactNode };

/** Wrap a markdown numbered list; each item becomes a numbered step card. */
export function Steps({ children }: Kids) {
  return <div className={s.steps}>{children}</div>;
}

export function Takeaways({ title = "Key takeaways", children }: Kids & { title?: string }) {
  return (
    <aside className={s.takeaways}>
      <span className={s.kicker}>{title}</span>
      {children}
    </aside>
  );
}

export function Pros({ title = "Pros", children }: Kids & { title?: string }) {
  return (
    <div className={`${s.pc} ${s.pros}`}>
      <span className={s.kicker}>＋ {title}</span>
      {children}
    </div>
  );
}

export function Cons({ title = "Cons", children }: Kids & { title?: string }) {
  return (
    <div className={`${s.pc} ${s.cons}`}>
      <span className={s.kicker}>− {title}</span>
      {children}
    </div>
  );
}

/** Two boxes side by side, e.g. <Compare><Pros>…</Pros><Cons>…</Cons></Compare>. */
export function Compare({ children }: Kids) {
  return <div className={s.compare}>{children}</div>;
}

export function Definition({ term, children }: Kids & { term: string }) {
  return (
    <dl className={s.definition}>
      <dt>{term}</dt>
      <dd>{children}</dd>
    </dl>
  );
}

export function PullQuote({ by, children }: Kids & { by?: string }) {
  return (
    <figure className={s.quote}>
      <blockquote>{children}</blockquote>
      {by && <figcaption>— {by}</figcaption>}
    </figure>
  );
}

export function Stat({ value, label, tone = "violet" }: { value: string; label: string; tone?: Tone }) {
  return (
    <div className={`${s.stat} ${s[tone] ?? ""}`}>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

/** A row of stats that wraps on narrow screens. */
export function Stats({ children }: Kids) {
  return <div className={s.stats}>{children}</div>;
}

type Tone = "violet" | "blue" | "green" | "amber" | "pink";
const TONES: Tone[] = ["violet", "blue", "green", "amber", "pink"];

/** A coloured left-to-right pipeline from one string: steps="Input -> Embed -> Retrieve -> Answer". */
export function Flow({ steps, caption }: { steps: string; caption?: string }) {
  const parts = steps.split(/\s*(?:->|→|>)\s*/).filter(Boolean);
  return (
    <figure className={s.flowFig}>
      {/* divs, not <ol>: prose list styles would number and indent it */}
      <div className={s.flow}>
        {parts.map((step, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a step name can repeat; position is the identity
          <div key={`${i}-${step}`} className={s[TONES[i % TONES.length]]}>
            <span className={s.flowNo}>{i + 1}</span>
            {step}
          </div>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export function Kbd({ children }: Kids) {
  return <kbd className={s.kbd}>{children}</kbd>;
}

/** Link preview card: <LinkCard href title description />. */
export function LinkCard({ href, title, description }: { href: string; title: string; description?: string }) {
  let host = "";
  try { host = new URL(href).hostname.replace(/^www\./, ""); } catch { /* relative link: no host line */ }
  const external = /^https?:\/\//.test(href);
  return (
    <a className={s.linkCard} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      <span className={s.linkTitle}>{title}<span aria-hidden="true"> {external ? "↗" : "→"}</span></span>
      {description && <span className={s.linkDesc}>{description}</span>}
      {host && <span className={s.linkHost}>{host}</span>}
    </a>
  );
}

/** Ticked list: wrap an ordinary markdown bullet list. */
export function Checklist({ children }: Kids) {
  return <div className={s.checklist}>{children}</div>;
}

/** References: wrap a numbered list of links. */
export function Sources({ title = "Sources", children }: Kids & { title?: string }) {
  return (
    <aside className={s.sources}>
      <span className={s.kicker}>{title}</span>
      {children}
    </aside>
  );
}

/** Small coloured label that sits inside a sentence. */
export function Badge({ tone = "violet", children }: Kids & { tone?: Tone }) {
  return <span className={`${s.badge} ${s[tone] ?? ""}`}>{children}</span>;
}

/** A grid of images from one string: images="/images/a.png | https://res.cloudinary.com/…". */
export function Gallery({ images, caption }: { images: string; caption?: string }) {
  const list = images.split("|").map((src) => src.trim()).filter(Boolean);
  return (
    <figure className={s.gallery}>
      <div>
        {list.map((src) => (
          // biome-ignore lint/performance/noImgElement: sources are editor-supplied URLs, so next/image cannot know them ahead of time
          <img key={src} src={src} alt="" loading="lazy" decoding="async" />
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** Video ids and hosts we will frame. Anything else falls back to a plain link. */
function embedUrl(src: string): string | null {
  try {
    const url = new URL(src);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed/${url.pathname.slice(1)}`;
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const id = url.searchParams.get("v") ?? url.pathname.split("/").pop();
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const id = url.pathname.split("/").filter(Boolean).pop();
      return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}?dnt=1` : null;
    }
  } catch { /* not a URL */ }
  return null;
}

export function Video({ src, title, caption }: { src: string; title: string; caption?: string }) {
  const embed = embedUrl(src);
  return (
    <figure className={s.video}>
      {embed ? (
        <iframe src={embed} title={title} loading="lazy" allow="fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups" />
      ) : (
        <a href={src} target="_blank" rel="noopener noreferrer">{title || src} ↗</a>
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
