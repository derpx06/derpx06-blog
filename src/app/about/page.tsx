import type { Metadata } from "next";
import Image from "next/image";

import s from "@/components/about/about.module.scss";
import { CopyEmail, LocalTime } from "@/components/about/AboutClient";
import { Reveal } from "@/components/site/Reveal";
import { Sticker } from "@/components/site/Sticker";
import { toneOf } from "@/lib/tone";
import { JsonLd } from "@/components/site/JsonLd";
import { resolveImage } from "@/lib/images";
import { generateMeta } from "@/lib/metadata";
import { about, achievements, baseURL, person, projects, social } from "@/resources";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return generateMeta({
    title: about.title,
    description: about.description,
    baseURL,
    path: about.path,
  });
}

const RESUME = "/resume/Manas%20Khairnar%20(1).pdf";

/** "github.com" from a profile link, or the last path segment as a handle. */
const host = (link: string) => new URL(link).hostname.replace(/^www\./, "");
const handle = (link: string) => new URL(link).pathname.split("/").filter(Boolean).pop() ?? host(link);

export default function About() {
  const city = person.location.split(",")[0];
  const github = social.find((item) => item.name === "GitHub")?.link;
  const socials = social.filter((item) => item.name !== "Email" && item.link);
  const portrait = resolveImage(person.avatar);
  const linked = achievements.filter((a) => a.href);
  const plain = achievements.filter((a) => !a.href);

  return (
    <main id="main" className={s.page}>
      <JsonLd
        as="webPage"
        baseURL={baseURL}
        path={about.path}
        title={about.title}
        description={about.description}
        author={{ name: person.name, url: `${baseURL}${about.path}`, image: person.avatar }}
      />

      <header className={s.head} data-tone="rose">
        <div className={`wrap ${s.headIn}`}>
          <div className={s.headCopy}>
            <h1 className={s.h1}>A student, learning in <mark className={s.mark}>public.</mark></h1>
            <p className={s.lede}>
              I&apos;m derpx06, a student working through system design, distributed systems and databases. I&apos;m not a tutor; this is my notebook. I write
              down what I read, what I got wrong, and what finally made it click, so others studying the same thing can skip a few dead ends.
            </p>
            <div className={s.actions}>
              <a className="btn btnAccent btnLg" href={`mailto:${person.email}`}>Email me</a>
              <a className="btn btnGhost btnLg" href={RESUME} target="_blank" rel="noopener">Résumé (PDF)</a>
            </div>
          </div>
          {portrait && (
            <div className={s.portrait}>
              <div className={s.lid}>
                <Image src={portrait} alt={person.name} width={400} height={400} priority className={s.avatar} />
                <Sticker name="laptop" size={56} rotate={-12} tone="blue" className={`${s.lidSt} ${s.st1}`} />
                <Sticker name="git" size={44} rotate={10} tone="amber" className={`${s.lidSt} ${s.st2}`} />
                <Sticker name="duck" size={46} rotate={-6} tone="amber" className={`${s.lidSt} ${s.st3}`} />
                <Sticker name="mug" size={42} rotate={13} tone="teal" className={`${s.lidSt} ${s.st4}`} />
                <Sticker name="bug" size={40} rotate={-14} tone="rose" className={`${s.lidSt} ${s.st5}`} />
                <Sticker name="coin" size={34} rotate={8} tone="amber" className={`${s.lidSt} ${s.st6}`} />
              </div>
              <span className={s.place}>{person.location}</span>
            </div>
          )}
        </div>
      </header>

      <section className={s.band} data-tone="rose">
        <div className={`wrap ${s.cols}`}>
        <section aria-labelledby="exp-h" className={s.col}>
          <h2 id="exp-h" className={s.h2}>Experience</h2>
          {about.work.experiences.map((r) => (
            <div key={`${r.company}-${r.role}`} className={s.item}>
              <span className={s.itemHead}><span className={s.itemTitle}>{r.role}</span><span className={s.when}>{r.timeframe}</span></span>
              <span className={s.org}>
                {r.link ? <a href={r.link} target="_blank" rel="noopener">{r.company} ↗</a> : r.company}
              </span>
              {r.achievements.map((a, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed copy, never reordered
                <span key={i} className={s.text}>{a}</span>
              ))}
            </div>
          ))}
          <h2 className={`${s.h2} ${s.gap}`}>{about.studies.title}</h2>
          {about.studies.institutions.map((inst) => (
            <div key={inst.name} className={s.plain}>
              <span className={s.itemTitle}>{inst.name}</span>
              <span className={s.text}>{inst.description}</span>
            </div>
          ))}
        </section>

        <section aria-labelledby="skills-h" className={`${s.col} ${s.skills}`}>
          <h2 id="skills-h" className={s.h2}>Tools I <mark className={s.mark}>use</mark> <Sticker name="chip" size={34} rotate={9} tone="violet" className={s.hSticker} /></h2>
          {about.technical.skills.map((k) => (
            <div key={k.title} className={s.group}>
              <span className={s.groupTitle}>{k.title}</span>
              <div className={s.tags}>{(k.tags ?? []).map((t) => <span key={t.name} className={s.tag} data-tone={toneOf(t.name)}>{t.name}</span>)}</div>
            </div>
          ))}
          {person.languages?.length ? (
            <div className={s.langs}>
              <span className={s.groupTitle}>Languages</span>
              <span className={s.text}>{person.languages.join(", ")}</span>
            </div>
          ) : null}
        </section>
        </div>
      </section>

      <section id="projects" aria-labelledby="proj-h" className={s.block} data-tone="rose">
        <div className={`wrap ${s.blockIn}`}>
        <h2 id="proj-h" className={s.h2}>Built outside <mark className={s.mark}>work</mark> <Sticker name="rocket" size={36} rotate={-10} tone="violet" className={s.hSticker} /></h2>
        <div className={s.cards}>
          {projects.map((p, i) => (
            <Reveal key={p.name} delay={(i % 3) * 70}>
              <a className={s.card} href={p.href} target="_blank" rel="noopener">
                <span className={s.cardHead}>{p.name}<span aria-hidden="true">↗</span></span>
                <span className={s.stack}>{p.stack}</span>
                <span className={s.text}>{p.description}</span>
              </a>
            </Reveal>
          ))}
        </div>
        {(plain.length > 0 || linked.length > 0) && (
          <ul className={s.also}>
            {plain.map((a) => <li key={a.label}>{a.label}</li>)}
            {linked.map((a) => <li key={a.label}><a href={a.href} target="_blank" rel="noopener">{a.label} ↗</a></li>)}
          </ul>
        )}
        {github && <a className={s.more} href={github} target="_blank" rel="noopener">All projects on GitHub ↗</a>}
        </div>
      </section>

      <section id="contact" aria-labelledby="contact-h" className={s.contact} data-tone="rose">
        <div className={`wrap ${s.contactIn}`}>
          <h2 id="contact-h" className={s.contactH}>Interesting problem, teaching collab, or a correction?</h2>
          <p className={s.lede}>All three are welcome. I read everything. {city}, <LocalTime timeZone={person.timeZone} /> local time.</p>
          <div className={s.contactBtns}>
            <a className="btn btnAccent btnLg" href={`mailto:${person.email}`}>Email me</a>
            <CopyEmail email={person.email} />
          </div>
          <div className={s.socials}>
            {socials.map((x) => (
              <a key={x.name} className={s.social} href={x.link} target="_blank" rel="noopener">{x.name}<small>{handle(x.link)}</small></a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
