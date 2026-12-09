import Link from "next/link";
import { mailchimp, person, routes, social } from "@/resources";
import { FooterClock } from "./FooterClock";
import { FooterStickers } from "./FooterStickers";
import { FooterLetter } from "./SiteFooterClient";
import s from "./SiteFooter.module.scss";

const READ = [
  ["Writing", "/blog", "amber"],
  ["Explainers", "/explainers", "violet"],
  ["Notes", "/learn", "teal"],
  ["About", "/about", "rose"],
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();
  const action = mailchimp.action?.startsWith("https://") ? mailchimp.action : "";
  const elsewhere = social.filter((x) => !x.link.startsWith("mailto:"));
  const read = READ.filter(([, href]) => routes[href as keyof typeof routes] !== false).map(([label, href, tone]) => ({ label, href, tone }));

  return (
    <footer className={s.footer}>
      <div className={s.stage}>
      <div id="subscribe" className={s.body}>
        <div className={s.inner}>
          <div className={s.head} data-keep-clear>
            <p className={s.big}>From first <span>principles.</span></p>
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
      </div>
        <FooterStickers />
      </div>

      <div className={s.status}>
        <div className={s.statusIn}>
          <span className={s.seg}>© {year} {person.name}</span>
          <span className={`${s.seg} ${s.grow}`}>{person.location}</span>
          <span className={s.seg}><FooterClock /></span>
          <a href="#main" className={`${s.seg} ${s.top}`}>top ↑</a>
        </div>
      </div>
    </footer>
  );
}
