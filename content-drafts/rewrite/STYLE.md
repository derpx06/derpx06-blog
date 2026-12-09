# House style for the rewrite

Voice model: `content-drafts/rewrite/blog/bloom-filters.mdx`. Read it first.

- Talk to one friend. Short sentences. Everyday words. A little casual ("Hold on.", "Nope.", "Here's the wild part"), never forced slang. A few emoji at most.
- Open with a scene or a question the reader cares about. Then: problem, idea, how it works (one concrete example carried all the way through), where it breaks, what to remember.
- Show before you tell. Every piece needs at least 2 visuals or interactive blocks that teach something; about one per 200-300 words. Never decoration.
- Explain each technical word once, when it first appears.
- Never invent personal experiences, quotes, numbers or events. Imagined scenes must be clearly imagined ("Picture this", "Say you..."). Every fact must be true and checked.
- Quality over length: 600-1100 words for articles and lessons; explainers may be longer. Cut anything dull or repeated.

## Visual blocks (use only these; check props in src/lib/mdx-registry.ts and src/components/site/mdx-*.tsx)
Stepper (click-through diagram), Packets (animated requests), ServerSlider, KeyShuffle, Latency (animated race bars),
Quiz, Tabs/Tab, Flow, Loop, Layers, Bars, BeforeAfter, Compare/Pros/Cons, Tokens, Stats/Stat, Steps, Analogy,
Definition, Accordion, Takeaways, ```mermaid diagrams, tables. In string attributes "|" and ":" are separators.

## Rules per section
- blog: NO "## Sources" section and no reference lists. Naming a paper or report in a sentence is fine.
- explainers: only research papers. Keep a "## Sources" section last, a markdown list with a link per paper. Keep the <Definition term="Paper"> block near the top.
- learn: Python lessons. Every code block must run on Python 3 and print what the comments say. End with a small "Try it" exercise or a Quiz.

## Files
Keep each file's frontmatter keys, slug, image and publishedAt. You may improve title and summary.
Write only inside content-drafts/rewrite/. Do not touch the database, run content:import, git, or edit src/.
