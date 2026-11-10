"use client";

import { useState } from "react";
import { Icon } from "./icons";
import s from "./SiteFooter.module.scss";

export function FooterLetter({ action }: { action: string }) {
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <p className={s.done} role="status"><Icon name="check" size={15} /> You&apos;re in — see you next week.</p>
    );
  }
  if (!action) return <p className={s.note}>Coming soon. Until then, the writing is all on this site.</p>;
  return (
    // biome-ignore lint/security/noBlankTarget: a form has no rel attribute; the action is a trusted https URL from config
    <form className={s.form} action={action} method="post" target="_blank" onSubmit={() => setTimeout(() => setDone(true), 300)}>
      <label htmlFor="ft-email" className="srOnly">Email address</label>
      <input id="ft-email" type="email" name="EMAIL" required placeholder="you@example.com" autoComplete="email" />
      <button type="submit" className={s.submit}>Subscribe</button>
    </form>
  );
}
