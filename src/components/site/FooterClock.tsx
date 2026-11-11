"use client";

import { useEffect, useState } from "react";

/** Local time in Pune, rendered after mount so server and client never disagree. */
export function FooterClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{t ? `${t} IST` : ""}</span>;
}
