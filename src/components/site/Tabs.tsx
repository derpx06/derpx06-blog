"use client";

import { Children, isValidElement, type ReactNode, useId, useState } from "react";
import s from "./mdx-extras.module.scss";

/**
 * One panel of <Tabs>. It lives in this client file on purpose: a server component
 * would be rendered to plain markup before <Tabs> sees it, and the label prop with it.
 */
export function Tab({ children }: { label: string; children?: ReactNode }) {
  return <div>{children}</div>;
}

/** <Tabs><Tab label="Python">…</Tab><Tab label="Go">…</Tab></Tabs>. Every panel is rendered, so search and print still see them. */
export function Tabs({ children }: { children?: ReactNode }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = Children.toArray(children).filter(isValidElement) as React.ReactElement<{ label?: string }>[];
  if (tabs.length === 0) return null;
  const current = Math.min(active, tabs.length - 1);

  return (
    <div className={s.tabs}>
      <div className={s.tabList} role="tablist">
        {tabs.map((tab, i) => (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: two tabs may share a label; position is the identity
            key={i}
            type="button"
            role="tab"
            id={`${id}-t${i}`}
            aria-selected={i === current}
            aria-controls={`${id}-p${i}`}
            tabIndex={i === current ? 0 : -1}
            className={i === current ? s.tabOn : s.tab}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") setActive((current + 1) % tabs.length);
              if (e.key === "ArrowLeft") setActive((current - 1 + tabs.length) % tabs.length);
            }}
          >
            {tab.props.label || `Tab ${i + 1}`}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: position is the identity
          key={i}
          role="tabpanel"
          id={`${id}-p${i}`}
          aria-labelledby={`${id}-t${i}`}
          hidden={i !== current}
          className={s.tabPanel}
        >
          {tab}
        </div>
      ))}
    </div>
  );
}
