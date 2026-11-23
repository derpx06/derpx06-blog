import type { Metadata } from "next";
import Link from "next/link";
import { CopyEmail } from "@/components/home/CopyEmail";
import { TopicBrowser } from "@/components/home/TopicBrowser";
import { SaveIcon } from "@/components/listing/SaveIcon";
import { JsonLd } from "@/components/site/JsonLd";
import { resolveImage } from "@/lib/images";
import { generateMeta } from "@/lib/metadata";
import { courseLessonCount, formatShortDate, getSiteSummary, type Piece } from "@/lib/site-data";
import { CourseCover } from "@/components/learn/CourseCover";
import { CoverSlideshow } from "@/components/site/CoverSlideshow";
import { Reveal } from "@/components/site/Reveal";
import { Sticker } from "@/components/site/Sticker";
import { toneOf } from "@/lib/tone";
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

const kindOf = (piece: Piece) => (piece.href.startsWith("/explainers") ? "Explainer" : "Article");
const bg = (url: string | null) => (url ? { backgroundImage: `url(${url})` } : undefined);
const listOf = (href: string) => (href.startsWith("/explainers") ? "/explainers" : "/blog");

export default async function Home() {
  const { writing, explainers, courses } = await getSiteSummary();
  const all = [...writing, ...explainers]
    .map((piece) => ({ ...piece, resolved: resolveImage(piece.image), kind: kindOf(piece) }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const featured = all.find((p) => p.kind === "Explainer" && p.resolved) ?? all.find((p) => p.resolved) ?? all[0];
  // Newest first, so the slideshow always shows what was published most recently.
  const slides = [...all]
    .sort((x, y) => +new Date(y.publishedAt ?? 0) - +new Date(x.publishedAt ?? 0))
    .slice(0, 5)
    .map((p) => ({ href: p.href, title: p.title, summary: p.summary ?? "", tag: p.tag ?? "", image: p.resolved, tone: toneOf(p.tag || p.title), meta: `${p.kind} · ${p.minutes} min · ${formatShortDate(p.publishedAt)}` }));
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
  const browse = all.map((p) => ({ href: p.href, title: p.title, kind: p.kind, tag: p.tag, date: formatShortDate(p.publishedAt), summary: p.summary, image: p.resolved ?? "", minutes: p.minutes }));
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

      <section className={s.hero} data-tone="violet" aria-labelledby="hero-h">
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
                <b>{writing.length}</b> articles <i /> <b>{explainers.length}</b> explainers <i /> <b>{lessons}</b> notebook entries
              </p>
            </div>
            {slides.length > 0 && (
              <div className={s.cover} style={{ "--i": 2 } as React.CSSProperties}>
                <Sticker name="laptop" size={58} rotate={11} float className={s.stk} style={{ top: -26, right: -18 }} />
                <Sticker name="duck" size={44} rotate={-12} className={s.stk} style={{ top: "calc(min(100%, 320px) - 70px)", left: -18 }} />
                <CoverSlideshow slides={slides} />
              </div>
            )}
          </div>
        </div>
      </section>

      {all.length > 0 && (
        <section id="topics" className={`${s.band} ${s.bandAlt}`} data-tone="violet" aria-labelledby="topics-h">
          <Sticker name="terminal" size={52} rotate={-7} className={s.stk} style={{ top: -26, right: "9%" }} />
          <Sticker name="codetag" size={44} rotate={9} className={s.stk} style={{ top: -20, right: "20%" }} />
          <div className={s.col}>
            <Reveal className={s.head}>
              <h2 id="topics-h" className={s.h2}>What I&apos;m <span className={s.mk}>studying</span></h2>
              <p className={s.sub}>Pick a subject and see everything I&apos;ve written about it.</p>
            </Reveal>
            <Reveal delay={80}>
              <TopicBrowser items={browse} tags={chips} />
            </Reveal>
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section className={`${s.band} ${s.bandLatest}`} data-tone="amber" aria-labelledby="latest-h">
          <Sticker name="git" size={46} rotate={10} className={s.stk} style={{ top: -22, right: "8%" }} />
          <Sticker name="mug" size={42} rotate={-9} className={s.stk} style={{ top: -18, right: "19%" }} />
          <div className={s.col}>
            <Reveal className={s.headRow}>
              <h2 id="latest-h" className={s.h2}>Latest from the <span className={s.mk}>notebook</span></h2>
              <Link href="/blog" className={s.more}>All writing</Link>
            </Reveal>
            <div className={s.latest}>
              {recent.map((p, i) => (
                <Reveal key={p.href} delay={i * 90} className={`${s.post} ${i === 0 ? s.postLead : ""}`}>
                  {i === 0 && <Sticker name="bug" size={50} rotate={-12} className={`${s.stk} ${s.keep}`} style={{ top: -22, left: -14, zIndex: 2 }} />}
                  <Link href={p.href} className={s.postLink}>
                    <span className={s.postImg} data-tone={toneOf(p.tag || p.title)} style={bg(p.resolved)}>{!p.resolved && <b>{p.title.charAt(0)}</b>}</span>
                    <span className={s.postBody}>
                      <span className={s.mono}>{p.tag && <em className={s.kindTag} data-tone={toneOf(p.tag)}>{p.tag}</em>}{p.kind} · {formatShortDate(p.publishedAt)}</span>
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
        <section className={`${s.band} ${s.dark}`} data-tone="teal" aria-labelledby="notes-h">
          <Sticker name="database" size={50} rotate={8} className={s.stk} style={{ top: -24, right: "10%" }} />
          <Sticker name="padlock" size={40} rotate={-10} className={s.stk} style={{ top: -16, right: "21%" }} />
          <div className={s.col}>
            <Reveal className={s.headRow}>
              <div>
                <h2 id="notes-h" className={s.h2}>Notebooks, in the order I <span className={s.mk}>learned</span> them</h2>
              </div>
              <Link href="/learn" className={s.more}>All notebooks</Link>
            </Reveal>
            <div className={s.books}>
              {courses.map((c, i) => {
                return (
                  <Reveal key={c.id} delay={i * 90}>
                    <Link href={`/learn/${c.slug}`} className={s.book} data-tone={toneOf(c.title)}>
                      <span className={s.bookImg}><CourseCover title={c.title} /></span>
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

      <section className={`${s.band} ${s.bandAlt}`} data-tone="rose" aria-labelledby="contact-h">
        <Sticker name="octo" size={50} rotate={9} className={`${s.stk} ${s.keep}`} style={{ top: -26, right: "8%" }} />
        <Sticker name="heart" size={38} rotate={-11} className={s.stk} style={{ top: -16, right: "19%" }} />
        <div className={s.col}>
          <Reveal className={s.contact}>
            <div className={s.contactCopy}>
              {/* biome-ignore lint/performance/noImgElement: pixel-art icon, must stay unfiltered */}
              <img src="/icon.png" alt="" width={48} height={48} loading="lazy" className={s.contactIcon} />
              <h2 id="contact-h" className={s.contactH}>Spotted a mistake, or <span className={s.mk}>learning</span> the same thing?</h2>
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
