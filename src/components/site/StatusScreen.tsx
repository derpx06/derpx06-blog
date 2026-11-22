import Link from "next/link";
import type { ReactNode } from "react";
import { PixelShades } from "./PixelShades";
import { Sticker } from "./Sticker";
import s from "./status.module.scss";

const WHERE = [
  { label: "Writing", href: "/blog", hint: "Articles that start from something I got wrong." },
  { label: "Explainers", href: "/explainers", hint: "One paper or idea, walked through slowly." },
  { label: "Notes", href: "/learn", hint: "Notebook courses you can follow in order." },
  { label: "Home", href: "/", hint: "Start again from the top." },
];

/** One visual language for 404 and runtime errors. Server-safe: no hooks. */
export function StatusScreen({
  code,
  title,
  body,
  actions,
  note,
}: {
  code: string;
  title: string;
  body: string;
  actions?: ReactNode;
  note?: ReactNode;
}) {
  return (
    <main id="main" className={`wrap ${s.root}`}>
      <section className={`darkCard ${s.card}`}>
        <span className="glow" aria-hidden="true" />
        <PixelShades className={s.shades} width={168} />
        <div className={s.stickers} aria-hidden="true">
          <Sticker name={code === "404" ? "err404" : "bug"} size={72} rotate={-7} tone="rose" float />
          <Sticker name="ghost" size={54} rotate={9} tone="violet" />
          <Sticker name="terminal" size={58} rotate={-4} tone="teal" />
          <Sticker name={code === "404" ? "bug" : "padlock"} size={44} rotate={12} tone="amber" />
        </div>
        <p className={s.code} aria-hidden="true">{code}</p>
        <div className={s.copy}>
          <h1 className={s.h1}>{title}</h1>
          <p className={s.p}>{body}</p>
          <div className={s.actions}>{actions}</div>
          {note && <p className={s.note}>{note}</p>}
        </div>
      </section>
      <nav aria-label="Where to next" className={s.where}>
        {WHERE.map((l) => (
          <Link key={l.href} href={l.href} className={s.link}>
            <span className={s.label}>{l.label}<span aria-hidden="true">→</span></span>
            <span className={s.hint}>{l.hint}</span>
          </Link>
        ))}
      </nav>
    </main>
  );
}
