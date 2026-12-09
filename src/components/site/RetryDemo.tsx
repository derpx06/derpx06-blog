"use client";

import { useState } from "react";
import s from "./demo.module.scss";

/** Pay, lose the reply, tap again: with and without a purchase ID. */
export function RetryDemo() {
  const [useId, setUseId] = useState(false);
  const [taps, setTaps] = useState(0);
  const charges = useId ? Math.min(taps, 1) : taps;
  const answered = taps > 1; // the first reply is always lost

  const says = taps === 0
    ? "Press Pay. Your train ticket costs ₹500."
    : !answered
      ? "The money left your bank, but the reply got lost. Your screen says: Something went wrong."
      : useId
        ? "The server saw the same purchase ID, so it just sent your ticket again. You paid once."
        : `The server thinks you are buying again. You have now paid ${charges} times.`;

  return (
    <figure className={s.demo}>
      <label className={s.switch}>
        <input type="checkbox" checked={useId} onChange={(e) => { setUseId(e.target.checked); setTaps(0); }} />
        Send a purchase ID with every try
      </label>

      <div className={s.lane}>
        <span className={s.box}>Your phone</span>
        <span className={s.wire} aria-hidden="true">
          {taps > 0 && <i key={`go-${taps}`} className={s.go}>{useId ? "₹500 #A1" : "₹500"}</i>}
          {taps > 0 && <i key={`back-${taps}`} className={answered ? s.back : s.lost}>{answered ? "ticket" : "✕ lost"}</i>}
        </span>
        <span className={s.box}>Server</span>
      </div>

      <div className={s.meter}>
        <span className={charges > 1 ? s.bad : ""}><b>₹{charges * 500}</b> taken from your bank</span>
        <span><b>{answered ? 1 : 0}</b> ticket on your screen</span>
      </div>
      <p className={s.says} aria-live="polite">{says}</p>
      <div className={s.controls}>
        <button type="button" onClick={() => setTaps(taps + 1)}>{taps === 0 ? "Pay by UPI" : "Try again"}</button>
        <button type="button" onClick={() => setTaps(0)} disabled={taps === 0}>Start over</button>
      </div>
    </figure>
  );
}
