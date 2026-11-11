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
        <div className={s.top}>
          <div id="subscribe" className={s.lead}>
            <p className={s.big}>Learning in <span>public.</span></p>
            <p className={s.blurb}>A student&apos;s notebook on system design, distributed systems and databases. Shared as I learn.</p>
            {action && <p className={s.letterP}>An occasional letter with the newest piece. No tracking, unsubscribe in one click.</p>}
            <FooterLetter action={action} />
            <a href={`mailto:${person.email}`} className="btn btnPrimary">Email me</a>
          </div>

          <div className={s.cols}>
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
        </div>

        <div className={s.bottom}>
          <Link href="/" className={s.brand}>
            {/* biome-ignore lint/performance/noImgElement: 24px pixel-art icon, must stay unfiltered */}
            <img src="/icon.png" alt="" width={24} height={24} />
            <span>derpx06<em>.dev</em></span>
          </Link>
          <span className={s.copy}>© {year} {person.name} · {person.location}</span>
          <a href="#main" className={s.toTop}>Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
