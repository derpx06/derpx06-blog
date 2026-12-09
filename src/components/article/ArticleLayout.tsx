import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdminEdit } from "@/components/site/AdminEdit";
import type { ReaderTarget } from "@/components/site/ScrollProgress";
import type { Heading } from "@/lib/headings";
import { formatShortDate } from "@/lib/site-data";
import { baseURL, editorial, learn, person } from "@/resources";
import { SaveButton } from "@/components/site/SaveButton";
import { Sticker } from "@/components/site/Sticker";
import { toneOf } from "@/lib/tone";
import { CopyLinkButton, LessonEnd, ShareRow } from "./ArticleEnd";
import { ArticleReader, type LessonOutline } from "./ArticleReader";
import { LessonBar } from "./LessonBar";
import s from "./article.module.scss";

export type Related = { href: string; title: string; meta: string };

type Nav = { href: string; title: string } | null;

export type LessonProps = LessonOutline & {
  index: number;
  total: number;
  prev: Nav;
  next: Nav;
  partTitle: string;
};

type Props = {
  piece: ReaderTarget;
  summary: string;
  publishedAt?: string;
  /** Already passed through `resolveImage`. */
  image?: string | null;
  toc: Heading[];
  back: { href: string; label: string };
  /** `/admin/...` target for the admin-only Edit chip. */
  editHref?: string;
  related?: Related[];
  /** Rendered in the right aside under the contents. */
  aside?: ReactNode;
  lesson?: LessonProps;
  children: ReactNode;
};

/** The shared reading template: dark header card, symmetric reading grid, and the closing blocks. */
export function ArticleLayout({
  piece,
  summary,
  publishedAt,
  image,
  toc,
  back,
  editHref,
  related,
  aside,
  lesson,
  children,
}: Props) {
  const url = `${baseURL}${piece.href}`;
  const metaLine = [publishedAt && formatShortDate(publishedAt), `${piece.minutes} min read`]
    .filter(Boolean)
    .join(" · ");

  const relatedNav = related && related.length > 0 && (
    <nav className={s.related} aria-label="Keep reading">
      {related.map((r) => (
        <Link key={r.href} href={r.href} className={s.relatedCard}>
          <small>{r.meta}</small>
          <b>{r.title}</b>
        </Link>
      ))}
    </nav>
  );

  // Section hue: notes teal, explainers violet, writing amber.
  const tone = lesson ? "teal" : piece.href.startsWith("/explainers") ? "violet" : "amber";
  const words = piece.title.trim().split(/\s+/);
  const lastWord = words.length > 2 ? words.pop() : null;

  return (
    <div className={s.page} id="top" data-tone={tone}>
      <div className="wrap">
        {lesson && <LessonCrumb lesson={lesson} />}

        <header className={s.header}>
          <Sticker name={lesson ? "terminal" : tone === "violet" ? "codetag" : "laptop"} size={52} rotate={9} tone={tone} className={s.hdrSticker} />
          {!lesson && (
            <nav aria-label="Breadcrumb" className={s.crumbs}>
              <Link href={back.href}>{back.label}</Link>
              {piece.tag && (
                <>
                  <span aria-hidden="true">/</span>
                  <span className={s.crumbTag} data-tone={toneOf(piece.tag)}>{piece.tag}</span>
                </>
              )}
            </nav>
          )}
          <h1 className={s.h1}>
            {lastWord ? (
              <>
                {words.join(" ")} <mark className={s.mark}>{lastWord}</mark>
              </>
            ) : (
              piece.title
            )}
          </h1>
          {summary && <p className={s.summary}>{summary}</p>}
          {image && !lesson && (
            <figure className={s.hero}>
              <Image src={image} alt="" width={1200} height={630} priority sizes="(max-width: 1240px) 100vw, 1200px" />
            </figure>
          )}
          <div className={s.meta}>
            <span className={s.byline}>
              <Image className={s.avatar} src={person.avatar} alt="" width={38} height={38} sizes="38px" />
              <span className={s.bylineText}>
                <b>{person.name}</b>
                <span>{metaLine}</span>
              </span>
            </span>
            <span className={s.actions}>
              {editHref && <AdminEdit href={editHref} />}
              <SaveButton piece={piece} />
              <CopyLinkButton />
            </span>
          </div>
        </header>

        <ArticleReader
          toc={toc}
          piece={piece}
          lesson={lesson}
          extra={aside}
          after={
            lesson ? (
              <LessonEnd
                course={lesson.course.slug}
                slug={lesson.slug}
                href={piece.href}
                prev={lesson.prev}
                next={lesson.next}
              />
            ) : (
              <>
                <ShareRow title={piece.title} url={url} />
                <div className={s.author}>
                  <Sticker name="mug" size={44} rotate={-9} tone="amber" className={s.authorSticker} />
                  <Image src={person.avatar} alt="" width={56} height={56} sizes="56px" />
                  <div className={s.authorText}>
                    <b>Written by {person.name}</b>
                    <span>
                      {editorial.authorBlurb} Spotted a mistake?{" "}
                      <a href={`mailto:${person.email}`}>Tell me</a> — corrections get credited.
                    </span>
                  </div>
                </div>
                {relatedNav}
              </>
            )
          }
        >
          {children}
        </ArticleReader>
      </div>
    </div>
  );
}

function LessonCrumb({ lesson }: { lesson: LessonProps }) {
  return (
    <div className={s.crumb}>
      <div className={s.crumbPath}>
        <Link href={learn.path}>{learn.label}</Link>
        <i>/</i>
        <Link href={`/learn/${lesson.course.slug}`} style={{ color: "var(--ink)", fontWeight: 600 }}>
          {lesson.course.title}
        </Link>
        <i>/</i>
        <span>
          Part {lesson.partIndex + 1} · {lesson.partTitle}
        </span>
      </div>
      <div className={s.crumbRight}>
        <span>
          Lesson {lesson.index + 1} of {lesson.total}
        </span>
        <LessonBar
          course={lesson.course.slug}
          slugs={lesson.parts.flatMap((p) => p.lessons.map((l) => l.slug))}
        />
      </div>
    </div>
  );
}
