"use client";

import "@/styles/theme.css";
import { useEffect } from "react";

/** Last-resort boundary: replaces the root layout, so it supplies <html>/<body> and plain system type. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--bg)", color: "var(--ink)", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: 520, padding: 32 }}>
          <p aria-hidden="true" style={{ margin: "0 0 16px", fontSize: 48, lineHeight: 1, letterSpacing: "0.1em" }}>🐛👻</p>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(30px, 6vw, 48px)", lineHeight: 1.05, letterSpacing: "-0.04em" }}>The site hit a snag.</h1>
          <p style={{ margin: "0 0 24px", color: "var(--mute)", lineHeight: 1.6 }}>Something failed before the page could render. Reloading usually fixes it.</p>
          <button type="button" className="btnAccent btnLg" onClick={reset}>Try again</button>
          {error.digest && <p style={{ marginTop: 20, fontFamily: "monospace", fontSize: 12, color: "var(--faint)" }}>Reference {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
