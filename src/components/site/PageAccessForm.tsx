"use client";

import { useState } from "react";
import s from "./auth.module.scss";

/**
 * The page-password prompt. Rendered by `/locked`, which the proxy
 * rewrites protected routes to before the real page is ever built, and by
 * `RouteGuard` as the client-side belt on the same braces.
 *
 * The URL is preserved across a proxy rewrite, so reloading after a
 * successful exchange lands on the page the reader actually asked for.
 */
export function PageAccessForm({ onUnlocked }: { onUnlocked?: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(undefined);

    try {
      const response = await fetch("/api/authenticate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        setError(
          response.status === 429 ? "Too many attempts. Try again later." : "Incorrect password",
        );
        return;
      }

      if (onUnlocked) onUnlocked();
      else window.location.reload();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main id="main" className={`wrap ${s.lockPage}`}>
      <div className={`darkCard ${s.lockCard}`}>
        <span className="glow" aria-hidden="true" />
        <span className={s.lockIcon}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </span>
        <div>
          <h1 className={s.h1}>This page is password protected.</h1>
        </div>
        <form className={s.form} onSubmit={submit}>
          <div className={s.group}>
            <label className={s.label} htmlFor="page-password">Password</label>
            <div className={s.control}>
              <input
                id="page-password"
                className={s.field}
                type={show ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "page-password-err" : undefined}
              />
              <button type="button" className={s.toggle} onClick={() => setShow((v) => !v)} aria-pressed={show} aria-controls="page-password">
                {show ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          {error && <div id="page-password-err" className={s.error} role="alert">{error}</div>}
          <button type="submit" className={`btnAccent btnLg ${s.submit}`} disabled={submitting} aria-busy={submitting}>
            Unlock
          </button>
        </form>
      </div>
    </main>
  );
}
