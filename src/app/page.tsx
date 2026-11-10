import type { Metadata } from "next";
import Link from "next/link";
import { CopyEmail } from "@/components/home/CopyEmail";
import { TopicBrowser } from "@/components/home/TopicBrowser";
import { type Tone, toneOf } from "@/components/home/tone";
import { SaveIcon } from "@/components/listing/SaveIcon";
import { JsonLd } from "@/components/site/JsonLd";
import { resolveImage } from "@/lib/images";
import { generateMeta } from "@/lib/metadata";
import { courseLessonCount, formatShortDate, getSiteSummary, type Piece } from "@/lib/site-data";
import { about, baseURL, home, person, projects, social } from "@/resources";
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
const partName = (title: string) => title.replace(/^\d+\.\s*/, "");
const bg = (url: string | null) => (url ? { backgroundImage: `url(${url})` } : undefined);
const COURSE_TONES: Tone[] = ["violet", "amber", "teal", "blue", "rose"];

function Eyebrow({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={s.eyebrow} data-tone={tone}><span className={s.dot} />{children}</span>;
}

export default async function Home() {
  const { writing, explainers, courses } = await getSiteSummary();
  const all = [...writing, ...explainers]
    .map((piece) => ({ ...piece, resolved: resolveImage(piece.image), tone: toneOf(piece.tag), kind: kindOf(piece) }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const newest = all[0];
  const featured = all.find((p) => p.kind === "Explainer") ?? newest;
  const alsoRecent = all.filter((p) => p !== featured).slice(0, 5);
  const more = all.filter((p) => p !== featured);
  const moreCards = [...more.filter((p) => p.resolved), ...more.filter((p) => !p.resolved)].slice(0, 3);

  const lessons = courses.reduce((total, c) => total + courseLessonCount(c), 0);
  const stats = [
    { n: writing.length, label: "essays", tone: "amber" },
    { n: explainers.length, label: "explainers", tone: "violet" },
    { n: lessons, label: "notebook entries", tone: "teal" },
  ].filter((x) => x.n > 0);

  // Topics: tags ranked by use, each linking to the list that holds its newest piece.
  const byTag = new Map<string, typeof all>();
  for (const piece of all) {
    if (!piece.tag) continue;
    byTag.set(piece.tag, [...(byTag.get(piece.tag) ?? []), piece]);
  }
  const topics = [...byTag.entries()]
    .map(([tag, list]) => ({ tag, list, tone: toneOf(tag), href: `${list[0].href.startsWith("/explainers") ? "/explainers" : "/blog"}?tag=${encodeURIComponent(tag)}` }))
    .sort((a, b) => b.list.length - a.list.length || a.tag.localeCompare(b.tag));
  const layers = topics.slice(0, 5);
  const strip = topics.slice(0, 5);
  const chips = topics.slice(0, 8).map((t) => ({ tag: t.tag, tone: t.tone, count: t.list.length }));
  const browse = all.map((p) => ({ href: p.href, title: p.title, kind: p.kind, tag: p.tag, tone: p.tone, date: formatShortDate(p.publishedAt) }));

  const sections = [
    { href: "/blog", label: "Writing", num: String(writing.length), unit: "essays", desc: "One idea per essay, argued from what went wrong.", img: resolveImage(writing[0]?.image), tone: "amber" },
    { href: "/explainers", label: "Explainers", num: String(explainers.length), unit: "papers", desc: "Landmark papers I read, one idea at a time.", img: resolveImage(explainers[0]?.image), tone: "violet" },
    { href: "/learn", label: "Notebooks", num: String(lessons), unit: "entries", desc: "Study notes kept in order, part by part.", img: resolveImage(courses[0]?.image), tone: "teal" },
    { href: "/about", label: "About", num: "Hi", unit: `from ${person.name.split(" ")[0]}`, desc: `A student in ${person.location.split(",")[0]}, learning in public.`, img: "/icon.png", tone: "rose", icon: true },
  ] as const;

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
      <div className={s.glowA} aria-hidden="true" />
      <div className={s.glowB} aria-hidden="true" />

      <div className={s.col}>
        <section className={s.hero} aria-labelledby="hero-h">
          <div className={s.heroCopy}>
            <span className={s.badge}>
              {/* biome-ignore lint/performance/noImgElement: 24px pixel-art icon, must stay unfiltered */}
              <img src="/icon.png" alt="" width={24} height={24} />A student&apos;s engineering notebook
            </span>
            <h1 id="hero-h" className={s.h1}>Learning how real systems are built, <span className={s.accent}>in public.</span></h1>
            <p className={s.lede}>I&apos;m a student working through system design, distributed systems and databases. These are my notes — what I read, what I got wrong, and what finally made it click. Shared freely.</p>
            <div className={s.actions}>
              <Link href="/blog" className={s.btnAcc}>Read my notes →</Link>
              <a href="#topics" className={s.btnLine}>Browse topics</a>
            </div>
            {stats.length > 0 && (
              <dl className={s.stats}>
                {stats.map((x) => (
                  <div key={x.label} data-tone={x.tone}>
                    <dt>{x.label}</dt>
                    <dd><span className={s.sq} />{x.n}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className={s.board}>
            <div className={s.codeCard} aria-hidden="true">
              <div className={s.codeBar}><i style={{ background: "#e86a82" }} /><i style={{ background: "#e2a23a" }} /><i style={{ background: "#4fb36f" }} /><span>idempotency.py</span></div>
              <pre><span className={s.kw}>if</span> done := store.get(key):{"\n"}    <span className={s.kw}>return</span> done  <span className={s.cm}># already ran</span>{"\n"}store.put(key, process(req))</pre>
            </div>
            <div className={s.map}>
              <div className={s.clip} aria-hidden="true"><span /></div>
              <div className={s.mapHead}><span>What I&apos;ve been studying</span><span className={s.mono}>top → bottom</span></div>
              <div className={s.mapList}>
                <div className={s.spine} aria-hidden="true" />
                {layers.map((l, i) => (
                  <Link key={l.tag} href={l.href} className={s.layer} data-tone={l.tone}>
                    <span className={s.layerN}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={s.layerText}>
                      <span className={s.layerName}>{l.tag}</span>
                      <span className={s.layerItems}>{l.list.slice(0, 3).map((p) => p.title).join(" · ")}</span>
                    </span>
                    <span className={s.layerCount}>{l.list.length}</span>
                  </Link>
                ))}
                {layers.length === 0 && <p className={s.layerItems} style={{ padding: 12 }}>Nothing published yet.</p>}
              </div>
            </div>
            {newest && (
              <Link href={newest.href} className={s.newCard}>
                <span className={s.newTag} data-tone={newest.tone}>NEW</span>
                <span className={s.newText}>
                  <span className={s.newTitle}>{newest.title}</span>
                  <span className={s.mono}>{formatShortDate(newest.publishedAt)} · {newest.kind.toLowerCase()}</span>
                </span>
              </Link>
            )}
            <div className={s.sticky} aria-hidden="true">
              <span>Lesson learned</span>
              A timeout tells you about your patience, not the server.
            </div>
          </div>
        </section>

        {strip.length > 0 && (
          <nav className={s.strip} aria-label="Topics">
            <span className={s.kicker}>Topics</span>
            {strip.map((t) => (
              <Link key={t.tag} href={t.href} data-tone={t.tone}><span className={s.dot} />{t.tag}</Link>
            ))}
          </nav>
        )}

        <section className={s.sections} aria-label="Sections">
          {sections.map((x) => (
            <Link key={x.href} href={x.href} className={s.sCard} data-tone={x.tone}>
              <span className={s.sTop}>
                <span className={s.sLabel}>{x.label}</span>
                {x.img && <span className={`${s.sImg} ${"icon" in x ? s.sIcon : ""}`} style={bg(x.img)} />}
              </span>
              <span className={s.sBody}>
                <span className={s.sNum}><b>{x.num}</b><span>{x.unit}</span><i aria-hidden="true">→</i></span>
                <span className={s.sDesc}>{x.desc}</span>
              </span>
            </Link>
          ))}
        </section>

        {featured && (
          <section className={s.block} aria-labelledby="latest-h">
            <div className={s.head}>
              <div><Eyebrow tone="teal">Latest</Eyebrow><h2 id="latest-h" className={s.h2}>Just finished studying</h2></div>
              <Link href="/explainers" className={s.more}>All explainers →</Link>
            </div>
            <div className={s.feature}>
              <Link href={featured.href} className={s.featureMain}>
                <span className={s.pills}>
                  <span className={s.pill} data-tone={featured.tone}>{featured.tag}</span>
                  <span className={s.pill} data-tone="violet">{featured.kind}</span>
                </span>
                <span className={s.featureTitle}>{featured.title}</span>
                <span className={s.featureSummary}>{featured.summary}</span>
                <span className={s.featureFoot}>
                  <span className={s.btnInk}>Read the notes →</span>
                  <span className={s.mono}>{featured.minutes} min read · {formatShortDate(featured.publishedAt)}</span>
                </span>
              </Link>
              {alsoRecent.length > 0 && (
                <div className={s.featureSide} data-tone={featured.tone}>
                  <span className={s.sideH}>Also on the desk</span>
                  {alsoRecent.map((p, i) => (
                    <Link key={p.href} href={p.href} className={s.sideItem}><span>{i + 1}</span>{p.title}</Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {moreCards.length > 0 && (
          <section className={s.block} aria-labelledby="more-h">
            <div className={s.head}>
              <div><Eyebrow tone="violet">Keep reading</Eyebrow><h2 id="more-h" className={s.h2}>More from the notebook</h2></div>
              <Link href="/blog" className={s.more}>All writing →</Link>
            </div>
            <div className={s.cards3}>
              {moreCards.map((p) => (
                <div key={p.href} className={s.pCard}>
                  <Link href={p.href} className={s.pLink} data-tone={p.tone}>
                    <span className={s.pMedia} style={bg(p.resolved)}>{!p.resolved && <b>{p.title.charAt(0)}</b>}</span>
                    <span className={s.pBody}>
                      <span className={s.pills}>
                        <span className={s.pill} data-tone={p.tone}>{p.tag}</span>
                        <span className={`${s.pill} ${s.pillLine}`}>{p.kind}</span>
                      </span>
                      <span className={s.pTitle}>{p.title}</span>
                      <span className={s.pSummary}>{p.summary}</span>
                    </span>
                  </Link>
                  <span className={s.pSave}><SaveIcon piece={{ slug: p.slug, href: p.href, title: p.title, minutes: p.minutes }} /></span>
                </div>
              ))}
            </div>
          </section>
        )}

        {all.length > 0 && (
          <section id="topics" className={s.browse} aria-labelledby="topics-h">
            <div><Eyebrow tone="blue">Topics</Eyebrow><h2 id="topics-h" className={s.h2}>Browse by what you&apos;re stuck on</h2></div>
            <TopicBrowser items={browse} tags={chips} />
          </section>
        )}

        {courses.length > 0 && (
          <section className={s.block} aria-labelledby="notes-h">
            <div className={s.head}>
              <div>
                <Eyebrow tone="amber">Notebooks</Eyebrow>
                <h2 id="notes-h" className={s.h2}>My study notebooks</h2>
                <p className={s.sub}>Notes I keep while working through a topic, in the order I learned it.</p>
              </div>
              <Link href="/learn" className={s.more}>All notebooks →</Link>
            </div>
            <div className={s.cards3}>
              {courses.map((c, i) => {
                const img = resolveImage(c.image);
                const tone = COURSE_TONES[i % COURSE_TONES.length];
                const parts = c.topics.map((t) => partName(t.title));
                return (
                  <Link key={c.id} href={`/learn/${c.slug}`} className={s.pCard} data-tone={tone}>
                    <span className={s.cMedia} style={bg(img)}>
                      <span className={s.cMeta}>{c.topics.length} parts · {courseLessonCount(c)} entries</span>
                    </span>
                    <span className={s.pBody}>
                      <span className={s.cTitle}>{c.title}</span>
                      <span className={s.pSummary}>{c.description}</span>
                      <span className={s.bars} aria-hidden="true">
                        {c.topics.map((t) => <span key={t.title} style={{ flex: Math.max(1, t.links.length) }} />)}
                      </span>
                      <span className={s.mono}>{parts.slice(0, 4).join(" → ").toLowerCase()}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className={s.block} aria-labelledby="proj-h">
            <div className={s.head}>
              <div><Eyebrow tone="rose">Projects</Eyebrow><h2 id="proj-h" className={s.h2}>Things I built while learning</h2></div>
              <Link href="/about#projects" className={s.more}>All projects →</Link>
            </div>
            <div className={s.cards4}>
              {projects.slice(0, 4).map((p, i) => (
                <a key={p.name} href={p.href} target="_blank" rel="noopener" className={s.pCard} data-tone={COURSE_TONES[(i + 3) % 5]}>
                  <span className={s.projTop}>{p.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2)}</span>
                  <span className={s.pBody}>
                    <span className={s.projName}>{p.name}<i aria-hidden="true"> ↗</i></span>
                    <span className={s.mono}>{p.stack}</span>
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}

        <section className={s.contact} aria-labelledby="contact-h">
          <div className={s.contactGlow} aria-hidden="true" />
          <div className={s.contactCopy}>
            <span className={s.contactKicker}>
              {/* biome-ignore lint/performance/noImgElement: 32px pixel-art icon, must stay unfiltered */}
              <img src="/icon.png" alt="" width={32} height={32} loading="lazy" />Say hi
            </span>
            <h2 id="contact-h" className={s.contactH}>Spotted a mistake, or learning the same thing?</h2>
            <p>Corrections, questions or study buddies — I read every email.</p>
          </div>
          <div className={s.contactSide}>
            <div className={s.emailRow}>
              <a className={s.email} href={`mailto:${person.email}`}>{person.email}</a>
              <CopyEmail email={person.email} className={s.copy} />
            </div>
            <div className={s.socials}>
              {socials.map((x) => (
                <a key={x.name} href={x.link} target="_blank" rel="noopener">{x.name}<span>{new URL(x.link).pathname.replace(/^\/(in|u)?\/?/, "").replace(/\/$/, "")}</span></a>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
