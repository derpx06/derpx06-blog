"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";

/**
 * Fades + lifts its children in once, the first time they scroll into view.
 * CSS (`[data-reveal]` in theme.css) owns the motion and turns it off under
 * prefers-reduced-motion; content stays visible if JS never runs.
 */
export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className,
}: {
  children: ReactNode;
  delay?: number;
  as?: "div" | "section" | "li" | "article";
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-js", "");
    const node = ref.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) {
      node.setAttribute("data-in", "true");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-in", "true");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      data-reveal=""
      className={className}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
