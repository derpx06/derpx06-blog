"use client";

import { type ListItem, ListPage } from "./WritingList";

export function ExplainerList({ items, adminHref }: { items: ListItem[]; adminHref?: string }) {
  return (
    <ListPage
      items={items}
      cfg={{
        unit: "explainers",
        title: "How things",
        accent: "really work.",
        desc: "Plain-words guides to AI papers and the tools you use every day, like Git, Docker and DNS. One idea at a time, with diagrams you can play with.",
        search: "Search explainers",
        tone: "violet",
        stickers: [["laptop", 58, -8, 34, "7%"], ["codetag", 48, 11, 150, "18%"], ["chip", 42, -10, 76, "27%"]],
        adminHref,
      }}
    />
  );
}
