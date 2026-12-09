/**
 * The single declaration of every custom component an MDX body may use.
 *
 * Three consumers read this: the render map in `src/components/mdx.tsx` (typed
 * as `Record<MdxBlockName, …>`, so a missing implementation is a compile
 * error), the insert palette in `src/components/admin/palette.ts`, and the
 * WYSIWYG editor's component descriptors.
 *
 * Adding a component means adding one entry here plus its implementation.
 * Pure data on purpose — no React, no `next/*` — so a client bundle can import it.
 */

export type MdxPropSpec = {
  name: string;
  /** "string" → prop="v"; "expression" → prop={…}; "boolean" → bare prop */
  type: "string" | "expression" | "boolean";
  /** Fixed choices — the editor renders these as a <select>. */
  options?: readonly string[];
  required?: boolean;
  hint?: string;
};

export type MdxBlockSpec = {
  /** The JSX name a body writes. Must match the key in mdx.tsx's map. */
  name: string;
  label: string;
  hint: string;
  /** MDXEditor descriptor kind: "flow" = block, "text" = inline. */
  kind: "flow" | "text";
  hasChildren: boolean;
  props: readonly MdxPropSpec[];
  group: "Structure" | "Callouts" | "Code" | "Layout" | "Media" | "Data" | "Diagrams" | "Inline";
  /** Props pre-filled when inserted from the menu. */
  defaults?: Readonly<Record<string, string>>;
  /** Renders, but must not be offered — see `Heading`. */
  deprecated?: boolean;
};

/** Languages shiki is loaded with — mirrors `LANGS` in `src/lib/highlight.ts`. */
export const CODE_LANGUAGES = [
  "bash",
  "c",
  "cpp",
  "csharp",
  "css",
  "diff",
  "docker",
  "go",
  "graphql",
  "html",
  "ini",
  "java",
  "javascript",
  "json",
  "jsx",
  "kotlin",
  "lua",
  "markdown",
  "php",
  "python",
  "ruby",
  "rust",
  "scss",
  "shell",
  "sql",
  "swift",
  "toml",
  "tsx",
  "typescript",
  "xml",
  "yaml",
] as const;

/** Icon names `mdx-kit`'s `ICONS` map resolves; anything else falls back to `info`. */
export const ICON_NAMES = [
  "sparkle",
  "sparkles",
  "info",
  "warning",
  "danger",
  "close",
  "check",
  "checkCircle",
  "chevronLeft",
  "chevronRight",
  "arrowRight",
  "arrowUpRight",
  "openLink",
] as const;

const ICON_SIZES = ["xs", "s", "m", "l", "xl"] as const;

/** `variantStyle()` splits this as family-weight-size. */
const TEXT_VARIANTS: readonly string[] = ["display", "heading", "body", "label"].flatMap((family) =>
  ["default", "strong"].flatMap((weight) =>
    ["xs", "s", "m", "l", "xl"].map((size) => `${family}-${weight}-${size}`),
  ),
);

/** `variantStyle()` splits this as group-tone; only `neutral` honours the tone. */
const ON_BACKGROUND = [
  "neutral-weak",
  "neutral-medium",
  "neutral-strong",
  "accent-strong",
  "danger-strong",
  "warning-strong",
  "success-strong",
] as const;

const ALIGN = ["center", "start", "end", "between", "around"] as const;

/** The `BoxProps` every layout component in `mdx-kit.tsx` spreads into a style. */
const BOX_PROPS = [
  { name: "gap", type: "string", hint: "px" },
  { name: "padding", type: "string", hint: "px" },
  { name: "paddingX", type: "string", hint: "px" },
  { name: "paddingY", type: "string", hint: "px" },
  { name: "marginTop", type: "string", hint: "px" },
  { name: "marginBottom", type: "string", hint: "px" },
] as const satisfies readonly MdxPropSpec[];

const FLEX_PROPS = [
  { name: "vertical", type: "string", options: ALIGN },
  { name: "horizontal", type: "string", options: ALIGN },
  ...BOX_PROPS,
] as const satisfies readonly MdxPropSpec[];

export const MDX_BLOCKS = [
  /* ------------------------------------------------------------- structure */
  {
    name: "Heading",
    label: "Heading",
    hint: "use ## instead — a JSX heading never reaches the contents rail",
    kind: "flow",
    hasChildren: true,
    group: "Structure",
    deprecated: true,
    props: [
      { name: "as", type: "string", options: ["h1", "h2", "h3", "h4", "h5", "h6"] },
      { name: "variant", type: "string", options: TEXT_VARIANTS },
      { name: "onBackground", type: "string", options: ON_BACKGROUND },
      ...BOX_PROPS,
    ],
  },
  {
    name: "Line",
    label: "Rule",
    hint: "horizontal rule, or vert for a divider",
    kind: "flow",
    hasChildren: false,
    group: "Structure",
    props: [{ name: "vert", type: "boolean", hint: "vertical divider" }],
  },

  /* -------------------------------------------------------------- callouts */
  {
    name: "Feedback",
    label: "Callout",
    hint: "<Feedback variant title>",
    kind: "flow",
    hasChildren: true,
    group: "Callouts",
    defaults: { variant: "info", title: "" },
    props: [
      {
        name: "variant",
        type: "string",
        options: ["info", "success", "warning", "danger"],
      },
      { name: "title", type: "string" },
      { name: "description", type: "string" },
      ...BOX_PROPS,
    ],
  },

  /* ------------------------------------------------------------------ code */
  {
    name: "CodeBlock",
    label: "Code block, tabbed",
    hint: "<CodeBlock codes={…}>",
    kind: "flow",
    hasChildren: false,
    group: "Code",
    defaults: { codes: '[{ language: "python", label: "Python", code: `` }]' },
    props: [
      {
        name: "codes",
        type: "expression",
        required: true,
        hint: "[{ language, label, code }] or [{ file, language }]",
      },
      {
        name: "language",
        type: "string",
        options: CODE_LANGUAGES,
        hint: "per entry in `codes`, or the fence's language — anything else degrades to plaintext",
      },
      { name: "showOutput", type: "boolean", hint: "notebook cells, with their output" },
    ],
  },
  {
    name: "InlineCode",
    label: "Inline code",
    hint: "<InlineCode> — `backticks` do the same",
    kind: "text",
    hasChildren: true,
    group: "Code",
    props: [],
  },

  /* ---------------------------------------------------------------- layout */
  {
    name: "Card",
    label: "Card",
    hint: "<Card>",
    kind: "flow",
    hasChildren: true,
    group: "Layout",
    defaults: { padding: "20", gap: "8" },
    props: [{ name: "direction", type: "string", options: ["row", "column"] }, ...BOX_PROPS],
  },
  {
    name: "Grid",
    label: "Grid",
    hint: "<Grid columns={2}>",
    kind: "flow",
    hasChildren: true,
    group: "Layout",
    defaults: { columns: "2", gap: "16" },
    props: [
      { name: "columns", type: "expression", hint: "a maximum — the grid collapses when narrow" },
      ...BOX_PROPS,
    ],
  },
  {
    name: "Row",
    label: "Row",
    hint: "side by side",
    kind: "flow",
    hasChildren: true,
    group: "Layout",
    defaults: { gap: "16", vertical: "center" },
    props: FLEX_PROPS,
  },
  {
    name: "Column",
    label: "Column",
    hint: "stacked",
    kind: "flow",
    hasChildren: true,
    group: "Layout",
    defaults: { gap: "8" },
    props: FLEX_PROPS,
  },
  {
    name: "Accordion",
    label: "Accordion",
    hint: "collapsible",
    kind: "flow",
    hasChildren: true,
    group: "Layout",
    defaults: { title: "" },
    props: [{ name: "title", type: "string" }],
  },
  {
    name: "AccordionGroup",
    label: "Accordion group",
    hint: "several at once",
    kind: "flow",
    // `items` wins; nested <Accordion> children are the fallback.
    hasChildren: false,
    group: "Layout",
    defaults: { items: '[{ title: "", content: "" }]' },
    props: [
      { name: "items", type: "expression", hint: "[{ title, content }] — or nest Accordions" },
    ],
  },

  /* ----------------------------------------------------------------- media */
  {
    name: "Image",
    label: "Image",
    hint: "<Image src alt> — ![alt](/path) does the same",
    kind: "flow",
    hasChildren: false,
    group: "Media",
    defaults: { src: "/images/", alt: "" },
    props: [
      { name: "src", type: "string", required: true, hint: "must exist in public/" },
      { name: "alt", type: "string", hint: "also the caption" },
      { name: "width", type: "expression", hint: "defaults to 1200" },
      { name: "height", type: "expression", hint: "defaults to 675" },
    ],
  },
  {
    name: "Media",
    label: "Figure",
    hint: "<Media src alt>",
    kind: "flow",
    hasChildren: false,
    group: "Media",
    defaults: { src: "/images/", alt: "" },
    props: [
      { name: "src", type: "string", required: true, hint: "must exist in public/" },
      { name: "alt", type: "string", hint: "also the caption" },
      { name: "aspectRatio", type: "string", hint: "e.g. 16 / 9" },
      { name: "width", type: "expression", hint: "defaults to 1200" },
      { name: "height", type: "expression", hint: "defaults to 675" },
    ],
  },

  /* ------------------------------------------------------------------ data */
  {
    name: "Table",
    label: "Table, from data",
    hint: "<Table data={…}> — a markdown table does the same",
    kind: "flow",
    // Markdown-table children also render, but that path goes through the `table`
    // override; as JSX it is prop-driven.
    hasChildren: false,
    group: "Data",
    defaults: { data: '{ headers: ["", ""], rows: [["", ""]] }' },
    props: [
      { name: "data", type: "expression", hint: "{ headers, rows }" },
      { name: "headers", type: "expression", hint: "instead of data" },
      { name: "rows", type: "expression", hint: "instead of data" },
    ],
  },
  {
    name: "Timeline",
    label: "Timeline",
    hint: "<Timeline items={…}>",
    kind: "flow",
    hasChildren: false,
    group: "Data",
    defaults: { items: '[{ year: "", title: "", desc: "" }]' },
    props: [
      {
        name: "items",
        type: "expression",
        required: true,
        hint: "[{ year, title, desc, icon? }]",
      },
    ],
  },

  /* ---------------------------------------------------------------- inline */
  {
    name: "Text",
    label: "Styled text",
    hint: "<Text variant>",
    kind: "text",
    hasChildren: true,
    group: "Inline",
    defaults: { variant: "body-strong-m" },
    props: [
      { name: "variant", type: "string", options: TEXT_VARIANTS },
      { name: "onBackground", type: "string", options: ON_BACKGROUND },
      ...BOX_PROPS,
    ],
  },
  {
    name: "Button",
    label: "Button",
    hint: "<Button href label>",
    kind: "text",
    hasChildren: false,
    group: "Inline",
    defaults: { href: "", label: "", variant: "primary" },
    props: [
      { name: "href", type: "string", hint: "omit for a plain button" },
      { name: "label", type: "string", hint: "children work too" },
      {
        name: "variant",
        type: "string",
        options: ["primary", "secondary"],
        hint: "only primary is filled",
      },
      { name: "prefixIcon", type: "string", options: ICON_NAMES },
      { name: "suffixIcon", type: "string", options: ICON_NAMES },
      ...BOX_PROPS,
    ],
  },
  {
    name: "Icon",
    label: "Icon",
    hint: "<Icon name>",
    kind: "text",
    hasChildren: false,
    group: "Inline",
    defaults: { name: "", size: "m" },
    props: [
      { name: "name", type: "string", options: ICON_NAMES, required: true },
      { name: "size", type: "string", options: ICON_SIZES },
    ],
  },
  {
    name: "SmartLink",
    label: "Link",
    hint: "<SmartLink href> — [text](url) does the same",
    kind: "text",
    hasChildren: true,
    group: "Inline",
    defaults: { href: "" },
    props: [
      { name: "href", type: "string", required: true, hint: "external links open in a new tab" },
    ],
  },
  /* ---------------------------------------------------------- premade blocks */
  { name: "Steps", label: "Steps", hint: "<Steps> around a numbered list", kind: "flow", hasChildren: true, group: "Structure", props: [] },
  { name: "Takeaways", label: "Key takeaways", hint: "<Takeaways> around a list", kind: "flow", hasChildren: true, group: "Callouts", defaults: { title: "Key takeaways" }, props: [{ name: "title", type: "string" }] },
  { name: "Definition", label: "Definition", hint: "<Definition term>", kind: "flow", hasChildren: true, group: "Callouts", defaults: { term: "" }, props: [{ name: "term", type: "string", required: true }] },
  { name: "PullQuote", label: "Pull quote", hint: "<PullQuote by>", kind: "flow", hasChildren: true, group: "Callouts", defaults: { by: "" }, props: [{ name: "by", type: "string" }] },
  { name: "Compare", label: "Compare", hint: "<Compare> holding <Pros> and <Cons>", kind: "flow", hasChildren: true, group: "Layout", props: [] },
  { name: "Pros", label: "Pros", hint: "<Pros title> green box", kind: "flow", hasChildren: true, group: "Callouts", defaults: { title: "Pros" }, props: [{ name: "title", type: "string" }] },
  { name: "Cons", label: "Cons", hint: "<Cons title> red box", kind: "flow", hasChildren: true, group: "Callouts", defaults: { title: "Cons" }, props: [{ name: "title", type: "string" }] },
  { name: "Stats", label: "Stats row", hint: "<Stats> holding <Stat>s", kind: "flow", hasChildren: true, group: "Data", props: [] },
  { name: "Stat", label: "Stat", hint: "<Stat value label tone>", kind: "flow", hasChildren: false, group: "Data", defaults: { value: "", label: "" }, props: [{ name: "value", type: "string", required: true }, { name: "label", type: "string", required: true }, { name: "tone", type: "string", options: ["violet", "blue", "green", "amber", "pink"] }] },
  { name: "Flow", label: "Flow", hint: "steps=\"A -> B -> C\" coloured pipeline", kind: "flow", hasChildren: false, group: "Diagrams", defaults: { steps: "" }, props: [{ name: "steps", type: "string", required: true, hint: "Input -> Embed -> Retrieve -> Answer" }, { name: "caption", type: "string" }] },
  { name: "Quiz", label: "Quiz question (MCQ)", hint: "options=\"A | B | C\" answer=\"2\"", kind: "flow", hasChildren: true, group: "Callouts", defaults: { question: "", options: "First option | Second option | Third option", answer: "1" }, props: [{ name: "question", type: "string", required: true }, { name: "options", type: "string", required: true, hint: "separate with |" }, { name: "answer", type: "string", required: true, hint: "1-based, e.g. 2 or 1,3" }] },
  { name: "Tabs", label: "Tabs", hint: "<Tabs> holding <Tab label>s", kind: "flow", hasChildren: true, group: "Layout", props: [] },
  { name: "Tab", label: "Tab", hint: "<Tab label> inside <Tabs>", kind: "flow", hasChildren: true, group: "Layout", defaults: { label: "" }, props: [{ name: "label", type: "string", required: true }] },
  { name: "Video", label: "Video", hint: "YouTube or Vimeo link", kind: "flow", hasChildren: false, group: "Media", defaults: { src: "", title: "" }, props: [{ name: "src", type: "string", required: true, hint: "https://youtu.be/… or https://vimeo.com/…" }, { name: "title", type: "string", required: true, hint: "describes the video for screen readers" }, { name: "caption", type: "string" }] },
  { name: "Gallery", label: "Image gallery", hint: "images=\"/a.png | /b.png\"", kind: "flow", hasChildren: false, group: "Media", defaults: { images: "" }, props: [{ name: "images", type: "string", required: true, hint: "separate with |" }, { name: "caption", type: "string" }] },
  { name: "LinkCard", label: "Link card", hint: "<LinkCard href title description>", kind: "flow", hasChildren: false, group: "Callouts", defaults: { href: "", title: "" }, props: [{ name: "href", type: "string", required: true }, { name: "title", type: "string", required: true }, { name: "description", type: "string" }] },
  { name: "Checklist", label: "Checklist", hint: "<Checklist> around a bullet list", kind: "flow", hasChildren: true, group: "Structure", props: [] },
  { name: "Sources", label: "Sources", hint: "<Sources> around a numbered list", kind: "flow", hasChildren: true, group: "Structure", defaults: { title: "Sources" }, props: [{ name: "title", type: "string" }] },
  { name: "Badge", label: "Badge", hint: "<Badge tone>New</Badge>", kind: "text", hasChildren: true, group: "Inline", props: [{ name: "tone", type: "string", options: ["violet", "blue", "green", "amber", "pink"] }] },
  { name: "Analogy", label: "Everyday comparison", hint: "<Analogy title> explains with a familiar thing", kind: "flow", hasChildren: true, group: "Callouts", defaults: { title: "Think of it like this" }, props: [{ name: "title", type: "string" }] },
  { name: "Bars", label: "Bar chart", hint: "data=\"Small: 40 | Big: 80\"", kind: "flow", hasChildren: false, group: "Data", defaults: { data: "Small model: 40 | Big model: 80" }, props: [{ name: "data", type: "string", required: true, hint: "Label: number | Label: number" }, { name: "unit", type: "string", hint: "e.g. % or ms" }, { name: "caption", type: "string" }] },
  { name: "Layers", label: "Stacked layers", hint: "items=\"Top | Middle | Bottom\"", kind: "flow", hasChildren: false, group: "Diagrams", defaults: { items: "Your app | Library | Operating system" }, props: [{ name: "items", type: "string", required: true, hint: "separate with |, top to bottom" }, { name: "caption", type: "string" }] },
  { name: "Tokens", label: "Text pieces", hint: "text=\"un | believ | able\"", kind: "flow", hasChildren: false, group: "Diagrams", defaults: { text: "un | believ | able" }, props: [{ name: "text", type: "string", required: true, hint: "separate the pieces with |" }, { name: "caption", type: "string" }] },
  { name: "BeforeAfter", label: "Before and after", hint: "<BeforeAfter before after>", kind: "flow", hasChildren: false, group: "Diagrams", defaults: { before: "", after: "" }, props: [{ name: "before", type: "string", required: true }, { name: "after", type: "string", required: true }, { name: "beforeLabel", type: "string" }, { name: "afterLabel", type: "string" }, { name: "caption", type: "string" }] },
  { name: "Loop", label: "Repeating loop", hint: "steps=\"Guess -> Check -> Fix\"", kind: "flow", hasChildren: false, group: "Diagrams", defaults: { steps: "Guess -> Check -> Fix" }, props: [{ name: "steps", type: "string", required: true, hint: "A -> B -> C; it loops back to the start" }, { name: "caption", type: "string" }] },
  { name: "Packets", label: "Moving requests", hint: "nodes=\"Browser | Server | Database\"", kind: "flow", hasChildren: false, group: "Diagrams", defaults: { nodes: "Browser | Load balancer | Server | Database" }, props: [{ name: "nodes", type: "string", required: true, hint: "separate with |" }, { name: "drop", type: "string", hint: "link number (from 0) where packets get lost" }, { name: "speed", type: "string", hint: "1 is normal" }, { name: "caption", type: "string" }] },
  { name: "Stepper", label: "Step-through diagram", hint: "nodes=\"A | B\" steps=\"Text: 0 | Text: 1\"", kind: "flow", hasChildren: false, group: "Diagrams", defaults: { nodes: "Client | Proxy | Shard 1 | Shard 2", steps: "Client sends a query: 0 | Proxy hashes the key: 1 | Proxy picks the shard: 1,2 | Shard answers: 2" }, props: [{ name: "nodes", type: "string", required: true, hint: "separate with |" }, { name: "steps", type: "string", required: true, hint: "text: node numbers (from 0), separated by |" }, { name: "caption", type: "string" }] },
  { name: "ServerSlider", label: "Server count slider", hint: "min=\"1\" max=\"12\" requests=\"24\"", kind: "flow", hasChildren: false, group: "Diagrams", defaults: { min: "1", max: "12", unit: "servers", requests: "24" }, props: [{ name: "min", type: "string" }, { name: "max", type: "string", hint: "up to 24" }, { name: "unit", type: "string" }, { name: "requests", type: "string", hint: "total requests to share out" }, { name: "caption", type: "string" }] },
  { name: "KeyShuffle", label: "Key shuffle (hashing)", hint: "keys=\"12\" from=\"3\" to=\"4\"", kind: "flow", hasChildren: false, group: "Diagrams", defaults: { keys: "12", from: "3", to: "4" }, props: [{ name: "keys", type: "string", hint: "how many keys, up to 60" }, { name: "from", type: "string", hint: "servers before" }, { name: "to", type: "string", hint: "servers after" }, { name: "caption", type: "string" }] },
  { name: "Latency", label: "Latency race", hint: "steps=\"Cache: 1 | SSD: 100000\" unit=\"ns\"", kind: "flow", hasChildren: false, group: "Diagrams", defaults: { steps: "Cache: 1 | Memory: 100 | SSD: 100000 | Network: 10000000", unit: "ns" }, props: [{ name: "steps", type: "string", required: true, hint: "name: number, separated by |" }, { name: "unit", type: "string" }, { name: "caption", type: "string" }] },
  { name: "BloomDemo", label: "Bloom filter demo", hint: "a playable Bloom filter", kind: "flow", hasChildren: false, group: "Diagrams", defaults: {}, props: [] },
  { name: "BpeDemo", label: "Tokenizer demo", hint: "watch pairs of letters merge", kind: "flow", hasChildren: false, group: "Diagrams", defaults: {}, props: [] },
  { name: "RetryDemo", label: "Retry demo", hint: "a payment retried with and without an ID", kind: "flow", hasChildren: false, group: "Diagrams", defaults: {}, props: [] },
  { name: "RaftDemo", label: "Leader election demo", hint: "crash servers and watch a new leader", kind: "flow", hasChildren: false, group: "Diagrams", defaults: {}, props: [] },
  { name: "CrdtDemo", label: "Offline sync demo", hint: "two phones count, then merge", kind: "flow", hasChildren: false, group: "Diagrams", defaults: {}, props: [] },
  { name: "FloatDemo", label: "Decimal drift demo", hint: "adding 0.1 again and again", kind: "flow", hasChildren: false, group: "Diagrams", defaults: {}, props: [] },
  { name: "Kbd", label: "Key", hint: "<Kbd>Ctrl</Kbd>", kind: "text", hasChildren: true, group: "Inline", props: [] },
] as const satisfies readonly MdxBlockSpec[];

export type MdxBlockName = (typeof MDX_BLOCKS)[number]["name"];
