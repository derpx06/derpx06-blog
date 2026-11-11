"use client";

import Link from "next/link";
import { useEffect } from "react";
import { StatusScreen } from "@/components/site/StatusScreen";

/**
 * Route-level boundary. The message stays generic: `error.message` from a
 * server component is redacted in production, so the digest is what's worth quoting.
 */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  return (
    <StatusScreen
      code="500"
      title="This page didn’t load."
      body="Something failed while building it. The rest of the site is fine. Try again, or go somewhere that works."
      actions={
        <>
          <button type="button" className="btnAccent btnLg" onClick={reset}>Try again</button>
          <Link href="/" className="btnGhost btnLg">Back home</Link>
        </>
      }
      note={error.digest && `Reference ${error.digest}`}
    />
  );
}
