import Link from "next/link";
import { mailchimp, person, routes, social } from "@/resources";
import { FooterClock } from "./FooterClock";
import { FooterStickers } from "./FooterStickers";
import { FooterLetter } from "./SiteFooterClient";
import { Pixel, type PixelName } from "./Pixel";
import s from "./SiteFooter.module.scss";

const READ = [
  ["Writing", "/blog", "amber"],
  ["Explainers", "/explainers", "violet"],
  ["Notes", "/learn", "teal"],
  ["About", "/about", "rose"],
] as const;

// Developer one-liners for the ticker. Jokes only, no claims.
const TICKER: [string, PixelName, string][] = [
  ["works on my machine", "laptop", "blue"], ["it's always DNS", "database", "teal"], ["ship it", "rocket", "violet"],
  ["LGTM", "heart", "rose"], ["TODO: sleep", "mug", "amber"], ["off by one", "bug", "teal"],
  ["read the docs", "book", "rose"], ["git push --force-with-lease", "git", "amber"], ["404: sleep not found", "err404", "rose"],
  ["have you tried turning it off and on again", "bolt", "amber"], ["rubber duck says: explain it", "duck", "amber"], ["premature optimisation", "chip", "violet"],
];

export function SiteFooter() {
  const year = new Date().getFullYear();
  const action = mailchimp.action?.startsWith("https://") ? mailchimp.action : "";
  const elsewhere = social.filter((x) => !x.link.startsWith("mailto:"));
  const read = READ.filter(([, href]) => routes[href as keyof typeof routes] !== false).map(([label, href, tone]) => ({ label, href, tone }));
  const run = [...TICKER.map((t) => ["a", ...t] as const), ...TICKER.map((t) => ["b", ...t] as const)];

  return (
    <footer className={s.footer}>
      <div className={s.ticker} aria-hidden="true">
        <div className={s.track}>
          {run.map(([copy, text, sprite, tone]) => (
            <span key={`${copy}-${text}`} className={s.tick}>
              <Pixel name={sprite} size={20} tone={tone} />
              {text}
            </span>
          ))}
        </div>
      </div>

      <div id="subscribe" className={s.body}>
        <div className={s.inner}>
          <div className={s.head} data-keep-clear>
            <p className={s.big}>Learning in <span>public.</span></p>
            <p className={s.blurb}>A student&apos;s notebook on system design, distributed systems and databases. Shared as I learn.</p>
          </div>
          <div className={s.links}>
            <nav className={s.col} aria-label="Read" data-keep-clear>
              <span className={s.colH}>Read</span>
              {read.map((l) => (<Link key={l.href} href={l.href}>{l.label}</Link>))}
            </nav>
            <nav className={s.col} aria-label="Elsewhere" data-keep-clear>
              <span className={s.colH}>Elsewhere</span>
              {elsewhere.map((x) => (<a key={x.link} href={x.link} target="_blank" rel="noopener">{x.name}</a>))}
            </nav>
            <div className={s.col} data-keep-clear>
              <span className={s.colH}>Say hello</span>
              <a href={`mailto:${person.email}`}>{person.email}</a>
              {action && <FooterLetter action={action} />}
            </div>
          </div>
        </div>
        <FooterStickers />
      </div>

      <div className={s.mark} aria-hidden="true">
        {/* biome-ignore lint/performance/noImgElement: pixel-art face must stay unfiltered */}
        <img src="/icon.png" alt="" width={120} height={120} className={s.markFace} />
        <span className={s.markText}>derpx06</span>
      </div>

      <div className={s.status}>
        <div className={s.statusIn}>
          <span className={s.mode}>NORMAL</span>
          <Link href="/" className={s.seg}>main</Link>
          <span className={s.seg}>© {year} {person.name}</span>
          <span className={`${s.seg} ${s.grow}`}>{person.location}</span>
          <span className={s.seg}><FooterClock /></span>
          <a href="#main" className={`${s.seg} ${s.top}`}>top ↑</a>
        </div>
      </div>
    </footer>
  );
}
