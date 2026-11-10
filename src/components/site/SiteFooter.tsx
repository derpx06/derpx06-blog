import Link from "next/link";
import { mailchimp, person, routes, social } from "@/resources";
import { FooterLetter } from "./SiteFooterClient";
import s from "./SiteFooter.module.scss";

const READ = [
  ["Writing", "/blog"],
  ["Explainers", "/explainers"],
  ["Notes", "/learn"],
  ["About", "/about"],
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();
  const action = mailchimp.action?.startsWith("https://") ? mailchimp.action : "";
  const elsewhere = social.filter((x) => !x.link.startsWith("mailto:"));

  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <div id="subscribe" className={s.letter}>
          <div className={s.letterCopy}>
            <span className={s.kicker}>The weekly letter</span>
            <h2 className={s.letterH}>One piece a week on systems, models and learning.</h2>
            <p className={s.letterP}>No tracking, no sponsors. Unsubscribe in one click.</p>
          </div>
          <FooterLetter action={action} />
        </div>

        <div className={s.cols}>
          <div className={s.about}>
            <Link href="/" className={s.brand}>
              {/* biome-ignore lint/performance/noImgElement: 24px pixel-art icon, must stay unfiltered */}
              <img src="/icon.png" alt="" width={24} height={24} />
              <span>derpx06<em>.dev</em></span>
            </Link>
            <p className={s.blurb}>A student&apos;s notebook on system design, distributed systems and databases — shared as I learn.</p>
          </div>
          <nav className={s.col} aria-label="Read">
            <span className={s.colH}>Read</span>
            {READ.filter(([, href]) => routes[href as keyof typeof routes] !== false).map(([label, href]) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
          </nav>
          <nav className={s.col} aria-label="Elsewhere">
            <span className={s.colH}>Elsewhere</span>
            {elsewhere.map((x) => (
              <a key={x.link} href={x.link} target="_blank" rel="noopener">{x.name}</a>
            ))}
          </nav>
        </div>

        <div className={s.bottom}>
          <span>© {year} {person.name} · {person.location}</span>
          <span className={s.bottomLinks}>
            <a href={`mailto:${person.email}`}>Email</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
