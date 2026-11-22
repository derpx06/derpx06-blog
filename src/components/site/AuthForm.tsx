"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Icon } from "./icons";
import { LogoMark } from "./Logo";
import { PixelShades } from "./PixelShades";
import { Sticker } from "./Sticker";
import s from "./auth.module.scss";

type Mode = "signin" | "signup";

const COPY = {
  signin: {
    title: "Pick up where you stopped.",
    body: "Your saved pieces and your place in each notebook, on any device.",
    form: "Sign in",
    sub: "Welcome back.",
  },
  signup: {
    title: "Keep your place in the notebook.",
    body: "An account remembers what you saved and which lessons you finished. Nothing else.",
    form: "Create your account",
    sub: "Takes ten seconds. Email and a password.",
  },
};

/** Shared sign-in / sign-up screen: value panel on one side, form on the other. */
export function AuthForm({ mode }: { mode: Mode }) {
  const [next, setNext] = useState("/");
  const id = useId();

  // Same reason as the archive: keep the form in the server-rendered HTML.
  useEffect(() => {
    const target = new URLSearchParams(window.location.search).get("next");
    if (target?.startsWith("/")) setNext(target);
  }, []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const response = await fetch(`/api/auth/${mode === "signup" ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "signup" ? { email, password, name } : { email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");

      // Full navigation so the reader state provider refetches with the cookie.
      window.location.assign(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
      setBusy(false);
    }
  };

  const other = `${mode === "signup" ? "/signin" : "/signup"}${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`;
  const c = COPY[mode];
  const errId = `${id}-err`;

  return (
    <div className={`wrap ${s.page}`}>
      <div className={s.split}>
        <aside className={`darkCard ${s.panel}`}>
          <span className={s.clip} aria-hidden="true"><span className="glow" /></span>
          <div className={s.stickers} aria-hidden="true">
            <Sticker name="laptop" size={54} rotate={-8} tone="blue" className={s.s1} />
            <Sticker name="rocket" size={46} rotate={10} tone="violet" className={s.s2} />
            <Sticker name="terminal" size={48} rotate={-5} tone="teal" className={s.s3} />
            <Sticker name="padlock" size={40} rotate={9} tone="amber" className={s.s4} />
            <Sticker name="duck" size={44} rotate={-10} tone="amber" className={s.s5} />
          </div>
          <div className={s.panelInner}>
            <PixelShades className={s.shades} width={96} />
            <h1 className={s.h1}>{c.title}</h1>
            <p className={s.p}>{c.body}</p>
          </div>
          <ul className={s.perks}>
            <li>
              <span className={s.perkIcon} data-tone="amber"><Icon name="bookmark" size={16} /></span>
              <span><b>Saved pieces</b>Bookmark an article or explainer and find it again.</span>
            </li>
            <li>
              <span className={s.perkIcon} data-tone="teal"><Icon name="check" size={16} /></span>
              <span><b>Your place in each notebook</b>Finished lessons stay ticked, wherever you read.</span>
            </li>
          </ul>
          <Link href="/" className={s.back}>
            <Icon name="chevronLeft" size={14} /> Back to the site
          </Link>
        </aside>

        <div className={s.formSide}>
          <div className={s.formHead}>
            <LogoMark size={28} />
            <h2 className={s.formTitle}>{c.form}</h2>
            <p className={s.formSub}>{c.sub}</p>
          </div>

          <form className={s.form} onSubmit={submit}>
            {mode === "signup" && (
              <div className={s.group}>
                <label className={s.label} htmlFor={`${id}-name`}>Name <span className={s.hint}>(optional)</span></label>
                <input id={`${id}-name`} className={s.field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </div>
            )}

            <div className={s.group}>
              <label className={s.label} htmlFor={`${id}-email`}>Email</label>
              <input
                id={`${id}-email`}
                className={s.field}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errId : undefined}
              />
            </div>

            <div className={s.group}>
              <label className={s.label} htmlFor={`${id}-password`}>Password</label>
              <div className={s.control}>
                <input
                  id={`${id}-password`}
                  className={s.field}
                  type={show ? "text" : "password"}
                  required
                  minLength={mode === "signup" ? 8 : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? errId : mode === "signup" ? `${id}-hint` : undefined}
                />
                <button type="button" className={s.toggle} onClick={() => setShow((v) => !v)} aria-pressed={show} aria-controls={`${id}-password`}>
                  {show ? "Hide" : "Show"}
                </button>
              </div>
              {mode === "signup" && <span id={`${id}-hint`} className={s.hint}>At least 8 characters.</span>}
            </div>

            {error && (
              <div id={errId} className={s.error} role="alert">{error}</div>
            )}

            <button type="submit" className={`btnAccent btnLg ${s.submit}`} disabled={busy} aria-busy={busy}>
              {mode === "signup" ? "Create account" : "Sign in"}
            </button>

            <p className={s.alt}>
              {mode === "signup" ? (
                <>Already have an account? <Link href={other}>Sign in</Link></>
              ) : (
                <>New here? <Link href={other}>Create an account</Link></>
              )}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
