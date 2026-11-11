"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AdminIcon, type ICONS } from "./AdminIcon";

export type MenuItem =
  | { type: "sep" }
  | {
      label: string;
      icon?: keyof typeof ICONS;
      href?: string;
      external?: boolean;
      danger?: boolean;
      onSelect?: () => void;
    };

/**
 * An overflow "…" menu. The panel is position:fixed so the table's scroll
 * container can never clip it; it closes on Esc, outside click, scroll, resize
 * and Tab, and arrow keys / Home / End move between items.
 */
export function RowMenu({ label, items, disabled }: { label: string; items: MenuItem[]; disabled?: boolean }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const open = pos !== null;

  const close = useCallback((refocus = false) => {
    setPos(null);
    if (refocus) button.current?.focus();
  }, []);

  const toggle = () => {
    if (open) return close();
    const r = button.current?.getBoundingClientRect();
    if (!r) return;
    // flip above when there is no room below (menu is ~260px tall at most)
    const below = window.innerHeight - r.bottom;
    const top = below < 280 ? Math.max(8, r.top - 8 - items.length * 36) : r.bottom + 6;
    setPos({ top, right: Math.max(8, window.innerWidth - r.right) });
  };

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const away = (e: Event) => {
      if (!panel.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node)) close();
    };
    const dismiss = () => close();
    document.addEventListener("pointerdown", away);
    window.addEventListener("resize", dismiss);
    window.addEventListener("scroll", dismiss, true);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("resize", dismiss);
      window.removeEventListener("scroll", dismiss, true);
    };
  }, [open, close]);

  const onKey = (e: React.KeyboardEvent) => {
    const els = [...(panel.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const i = els.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => {
      e.preventDefault();
      els[(n + els.length) % els.length]?.focus();
    };
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(els.length - 1);
    else if (e.key === "Tab") close();
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className="adm-iconbtn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={label}
        disabled={disabled}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            toggle();
          }
        }}
      >
        <AdminIcon name="more" size={18} />
      </button>
      {open && (
        // biome-ignore lint/a11y/useSemanticElements: ARIA menu pattern; keyboard handled in onKey
        // biome-ignore lint/a11y/noNoninteractiveElementInteractions: key events bubble from the menu items
        <div ref={panel} id={id} role="menu" aria-label={label} className="adm-menu" style={{ top: pos.top, right: pos.right }} onKeyDown={onKey}>
          {items.map((item) => {
            if ("type" in item) return <hr key={`sep-${items.indexOf(item)}`} className="adm-menu-sep" />;
            const content = (
              <>
                {item.icon && <AdminIcon name={item.icon} size={15} />}
                {item.label}
              </>
            );
            const cls = `adm-menu-item${item.danger ? " is-danger" : ""}`;
            return item.href ? (
              <Link
                key={item.label}
                href={item.href}
                role="menuitem"
                className={cls}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                prefetch={false}
                onClick={() => close()}
              >
                {content}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                className={cls}
                onClick={() => {
                  close();
                  item.onSelect?.();
                }}
              >
                {content}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
