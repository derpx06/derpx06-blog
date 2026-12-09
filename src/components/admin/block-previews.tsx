"use client";

import type { ComponentType, ReactNode } from "react";
import { Quiz } from "@/components/site/Quiz";
import { Analogy, Bars, BeforeAfter, Layers, Loop, Tokens, Badge, Checklist, Compare, Cons, Definition, Flow, Gallery, Kbd, LinkCard, Pros, PullQuote, Sources, Stat, Stats, Steps, Takeaways, Video } from "@/components/site/mdx-extras";
import { BloomDemo } from "@/components/site/BloomDemo";
import { BpeDemo } from "@/components/site/BpeDemo";
import { CrdtDemo } from "@/components/site/CrdtDemo";
import { FloatDemo } from "@/components/site/FloatDemo";
import { RaftDemo } from "@/components/site/RaftDemo";
import { RetryDemo } from "@/components/site/RetryDemo";
import { KeyShuffle, Latency, Packets, ServerSlider, Stepper } from "@/components/site/mdx-interactive";
import { Button, Card, Column, Feedback, Grid, Icon, InlineCode, Line, Media, Row, Text } from "@/components/site/mdx-kit";

/**
 * The real article components, drawn inside the editor canvas so a block looks
 * exactly as it will when published. Anything not listed here (Image, CodeBlock,
 * Table, Timeline: they read files or take `{…}` data) falls back to the field form.
 */

// biome-ignore lint/suspicious/noExplicitAny: props come straight from MDX attributes
type Any = ComponentType<any>;

/** Shown open in the editor, otherwise its contents could not be edited. */
function OpenAccordion({ title, children }: { title?: ReactNode; children?: ReactNode }) {
  return (
    <details className="ds-accordion" open>
      <summary>{title || "Details"}</summary>
      <div>{children}</div>
    </details>
  );
}

/** In the editor a tab is shown as a labelled panel; the reader's tab strip needs real <Tab> children, which the canvas does not have. */
function EditorTab({ label, children }: { label?: string; children?: ReactNode }) {
  return (
    <div className="ds-tab-preview">
      <b>{label || "Tab"}</b>
      {children}
    </div>
  );
}

export const PREVIEWS: Record<string, Any> = {
  Feedback, Card, Grid, Row, Column, Text, Button, Icon, InlineCode, Line, Media,
  Accordion: OpenAccordion,
  AccordionGroup: ({ children }: { children?: ReactNode }) => <div className="ds-accordion-group">{children}</div>,
  Steps, Takeaways, Definition, PullQuote, Compare, Pros, Cons, Stats, Stat, Flow, Kbd, Quiz, Analogy, Bars, Layers, Tokens, BeforeAfter, Loop, Packets, Stepper, ServerSlider, KeyShuffle, Latency, BloomDemo, BpeDemo, RetryDemo, RaftDemo, CrdtDemo, FloatDemo,
  Tab: EditorTab, Video, Gallery, LinkCard, Checklist, Sources, Badge,
};

/** Components whose children are not shown in place (Quiz reveals them after an answer), so the editor puts them below. */
export const CHILDREN_BELOW: Record<string, string> = { Quiz: "Explanation, shown after the reader answers" };
