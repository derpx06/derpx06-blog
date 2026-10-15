import type { ContentSection } from "@/types/content.types";

// Starting body for a new page. Every line is placeholder text you click and replace; delete any block you don't need.
const ARTICLE = `Open with the one thing this piece is about, and why the reader should care. Two or three sentences.

## The problem

Describe the situation or question. What goes wrong, or what is confusing, without this?

## How it works

Explain the core idea step by step.

1. First step
2. Second step
3. Third step

<Feedback variant="info" title="Key idea">
  The single sentence you want the reader to remember.
</Feedback>

## An example

Walk through a concrete case.

\`\`\`python
print("replace with your example")
\`\`\`

## Trade-offs

- When this works well
- When it doesn't
- What to use instead

## Takeaways

- First takeaway
- Second takeaway
- Third takeaway
`;

const EXPLAINER = `One paragraph: what the paper or idea is, who it's from, and the result that made it matter.

## The question it answers

What problem were the authors trying to solve, and why was it hard?

## The core idea

Explain the mechanism in plain words first, then add detail.

<Feedback variant="info" title="In one line">
  The whole idea, compressed to a sentence.
</Feedback>

## How it works

1. First stage
2. Second stage
3. Third stage

## Results

| Setting | Before | After |
| --- | --- | --- |
| Benchmark | 0.0 | 0.0 |

## Why it matters

What changed because of this, and what it doesn't solve.

## Takeaways

- First takeaway
- Second takeaway
`;

const LESSON = `In this lesson you'll learn what this topic is, why it matters, and how to use it. One or two sentences.

## Why this matters

Connect the topic to something the reader already knows, or to the previous lesson.

## The core idea

Explain the concept in plain words.

<Feedback variant="info" title="Remember">
  The one rule or definition to keep in mind.
</Feedback>

## Example

\`\`\`python
print("replace with a small runnable example")
\`\`\`

Explain what the example does, line by line if needed.

## Common mistakes

- A mistake people make, and how to avoid it
- Another one

## Recap

- What you learned
- What comes next
`;

export const TEMPLATES: Record<ContentSection, string> = { blog: ARTICLE, explainers: EXPLAINER, learn: LESSON, work: ARTICLE };
