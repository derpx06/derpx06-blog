import type { Metadata } from "next";
import Link from "next/link";
import { CopyEmail } from "@/components/home/CopyEmail";
import { TopicBrowser } from "@/components/home/TopicBrowser";
import { SaveIcon } from "@/components/listing/SaveIcon";
import { JsonLd } from "@/components/site/JsonLd";
import { resolveImage } from "@/lib/images";
import { generateMeta } from "@/lib/metadata";
import { courseLessonCount, formatShortDate, getSiteSummary, type Piece } from "@/lib/site-data";
import { Reveal } from "@/components/site/Reveal";
import { about, baseURL, home, person, social } from "@/resources";
import s from "./home.module.scss";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return generateMeta({
    title: home.title,
    description: home.description,
    baseURL,
    path: home.path,
    image: home.image,
  });
}

const kindOf = (piece: Piece) => (piece.href.startsWith("/explainers") ? "Explainer" : "Essay");
const bg = (url: string | null) => (url ? { backgroundImage: `url(${url})` } : undefined);
const listOf = (href: string) => (href.startsWith("/explainers") ? "/explainers" : "/blog");

export default async function Home() {
  const { writing, explainers, courses } = await getSiteSummary();
  const all = [...writing, ...explainers]
    .map((piece) => ({ ...piece, resolved: resolveImage(piece.image), kind: kindOf(piece) }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const featured = all.find((p) => p.kind === "Explainer" && p.resolved) ?? all.find((p) => p.resolved) ?? all[0];
  const rest = all.filter((p) => p !== featured);
  const recent = [...rest.filter((p) => p.resolved), ...rest.filter((p) => !p.resolved)].slice(0, 3);
  const lessons = courses.reduce((total, c) => total + courseLessonCount(c), 0);

  const byTag = new Map<string, typeof all>();
  for (const piece of all) {
    if (!piece.tag) continue;
    byTag.set(piece.tag, [...(byTag.get(piece.tag) ?? []), piece]);
  }
  const topics = [...byTag.entries()]
    .map(([tag, list]) => ({ tag, list, href: `${listOf(list[0].href)}?tag=${encodeURIComponent(tag)}` }))
    .sort((a, b) => b.list.length - a.list.length || a.tag.localeCompare(b.tag));
  const chips = topics.slice(0, 8).map((t) => ({ tag: t.tag, count: t.list.length }));
  const browse = all.map((p) => ({ href: p.href, title: p.title, kind: p.kind, tag: p.tag, date: formatShortDate(p.publishedAt) }));
  const socials = social.filter((item) => !item.link.startsWith("mailto:"));

  return (
    <main id="main" className={s.page}>
      <JsonLd
        as="webPage"
        baseURL={baseURL}
        path={home.path}
        title={home.title}
        description={home.description}
        author={{ name: person.name, url: `${baseURL}${about.path}`, image: person.avatar }}
      />

      <section className={s.hero} aria-labelledby="hero-h">
        <div className={s.col}>
          <div className={s.heroRow}>
            <div className={s.heroCopy}>
              <h1 id="hero-h" className={s.h1} style={{ "--i": 0 } as React.CSSProperties}>
                Learning how real systems are built, <span>in public.</span>
              </h1>
              <p className={s.lede} style={{ "--i": 1 } as React.CSSProperties}>
                I&apos;m a student working through system design, distributed systems and databases. These are my notes: what I read, what I got wrong, and what finally made it click.
              </p>
              <div className={s.actions} style={{ "--i": 2 } as React.CSSProperties}>
                <Link href="/blog" className="btn btnAccent btnLg">Read the writing</Link>
                <Link href="/learn" className="btn btnGhost btnLg">Open a notebook</Link>
              </div>
              <p className={s.counts} style={{ "--i": 3 } as React.CSSProperties}>
                <b>{writing.length}</b> essays <i /> <b>{explainers.length}</b> explainers <i /> <b>{lessons}</b> notebook entries
              </p>
            </div>
            {featured && (
              <Link href={featured.href} className={s.cover} style={{ "--i": 2 } as React.CSSProperties}>
                <span className={s.coverImg} style={bg(featured.resolved)}>
                  {!featured.resolved && <b>{featured.title.charAt(0)}</b>}
                </span>
                <span className={s.coverCap}>
                  <span className={s.coverTitle}>{featured.title}</span>
                  <span className={s.mono}>{featured.kind} · {featured.minutes} min · {formatShortDate(featured.publishedAt)}</span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {all.length > 0 && (
        <section id="topics" className={`${s.band} ${s.bandAlt}`} aria-labelledby="topics-h">
          <div className={s.col}>
            <Reveal className={s.head}>
              <h2 id="topics-h" className={s.h2}>What I&apos;m studying</h2>
              <p className={s.sub}>Pick a subject and see everything I&apos;ve written about it.</p>
            </Reveal>
            <Reveal delay={80}>
              <TopicBrowser items={browse} tags={chips} />
            </Reveal>
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section className={s.band} aria-labelledby="latest-h">
          <div className={s.col}>
            <Reveal className={s.headRow}>
              <h2 id="latest-h" className={s.h2}>Latest from the notebook</h2>
              <Link href="/blog" className={s.more}>All writing</Link>
            </Reveal>
            <div className={s.latest}>
              {recent.map((p, i) => (
                <Reveal key={p.href} delay={i * 90} className={`${s.post} ${i === 0 ? s.postLead : ""}`}>
                  <Link href={p.href} className={s.postLink}>
                    <span className={s.postImg} style={bg(p.resolved)}>{!p.resolved && <b>{p.title.charAt(0)}</b>}</span>
                    <span className={s.postBody}>
                      <span className={s.mono}>{p.kind} · {formatShortDate(p.publishedAt)}</span>
                      <span className={s.postTitle}>{p.title}</span>
                      <span className={s.postSum}>{p.summary}</span>
                    </span>
                  </Link>
                  <span className={s.pSave}><SaveIcon piece={{ slug: p.slug, href: p.href, title: p.title, minutes: p.minutes }} /></span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {courses.length > 0 && (
        <section className={`${s.band} ${s.dark}`} aria-labelledby="notes-h">
          <div className={s.col}>
            <Reveal className={s.headRow}>
              <div>
                <h2 id="notes-h" className={s.h2}>Notebooks, in the order I learned them</h2>
              </div>
              <Link href="/learn" className={s.more}>All notebooks</Link>
            </Reveal>
            <div className={s.books}>
              {courses.map((c, i) => {
                const img = resolveImage(c.image);
                return (
                  <Reveal key={c.id} delay={i * 90}>
                    <Link href={`/learn/${c.slug}`} className={s.book}>
                      <span className={s.bookImg} style={bg(img)} />
                      <span className={s.bookTitle}>{c.title}</span>
                      <span className={s.bookSum}>{c.description}</span>
                      <span className={s.bookMeta}>{c.topics.length} parts · {courseLessonCount(c)} entries</span>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className={`${s.band} ${s.bandAlt}`} aria-labelledby="contact-h">
        <div className={s.col}>
          <Reveal className={s.contact}>
            <div className={s.contactCopy}>
              {/* biome-ignore lint/performance/noImgElement: pixel-art icon, must stay unfiltered */}
              <img src="/icon.png" alt="" width={48} height={48} loading="lazy" className={s.contactIcon} />
              <h2 id="contact-h" className={s.contactH}>Spotted a mistake, or learning the same thing?</h2>
              <p className={s.sub}>Corrections, questions or study buddies. I read every email.</p>
            </div>
            <div className={s.contactSide}>
              <div className={s.emailRow}>
                <a className={s.email} href={`mailto:${person.email}`}>{person.email}</a>
                <CopyEmail email={person.email} className="btn btnPrimary btnSm" />
              </div>
              <div className={s.socials}>
                {socials.map((x) => (
                  <a key={x.name} href={x.link} target="_blank" rel="noopener">{x.name}</a>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
