"use client";

import { type ListItem, ListPage } from "./WritingList";

export function ExplainerList({ items, adminHref }: { items: ListItem[]; adminHref?: string }) {
  return (
    <ListPage
      items={items}
      cfg={{
        unit: "papers",
        title: "Papers I read",
        accent: "closely.",
        desc: "Research papers explained in plain words, one idea at a time, with diagrams you can play with.",
        search: "Search papers",
        tone: "violet",
        stickers: [["laptop", 58, -8, 34, "7%"], ["codetag", 48, 11, 150, "18%"], ["chip", 42, -10, 76, "27%"]],
        adminHref,
      }}
    />
  );
}
