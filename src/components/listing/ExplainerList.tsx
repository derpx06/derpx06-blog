"use client";

import { type ListItem, ListPage } from "./WritingList";

export function ExplainerList({ items, adminHref }: { items: ListItem[]; adminHref?: string }) {
  return (
    <ListPage
      items={items}
      cfg={{
        eyebrow: "Explainers",
        unit: "papers",
        title: "Papers I read",
        accent: "closely.",
        desc: "Papers I've read closely, written up the way I wish someone had explained them to me.",
        search: "Search papers",
        note: "Read it twice, redraw every figure, then explain it in plain words.",
        tone: "violet",
        adminHref,
      }}
    />
  );
}
