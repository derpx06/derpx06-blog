# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Fellow learners: students and early-career engineers studying system design, distributed systems, databases and LLMs. They arrive to read one essay or explainer, or to follow a notebook course in order, and may come back to continue where they stopped. A secondary audience (peers, hiring managers) checks credibility through the same writing and the About page, but does not drive decisions.

## Product Purpose

derpx06.dev is Manas Khairnar's learning-in-public engineering notebook (Pune, India). It publishes what he is studying: essays that start from something he got wrong, explainers that walk through one paper or idea slowly, and ordered notebook courses with lessons. Success is a reader who understands one thing better after reading, and can pick up a notebook where they left off.

## Positioning

A student's notebook, not an expert's authority page: the writing is organised around mistakes and slow walk-throughs ("what I got wrong, and what finally made it click"), with notebooks that track the reader's place and saved pieces. A polished-expert blog could not truthfully claim that stance.

## Operating Context

Content lives in MongoDB and is authored through a private `/admin` CMS (live MDX component editing, drafts, publish/unpublish, preview links, course and lesson builder). Readers are anonymous by default; optional email+password reader accounts store saved pieces and reading/lesson progress. Public routes: Home, Writing (`/blog`), Explainers, Notes (`/learn` notebooks and lessons), About, Saved, sign-in.

## Capabilities and Constraints

- Next.js App Router site (Next 16, React 19), SCSS modules, MongoDB-only content via `src/lib/site-data.ts`; pages never query Mongo directly.
- Light and dark themes, responsive down to phone width, `prefers-reduced-motion` respected.
- Real content at time of writing: 33 articles, 13 paper explainers, 3 notebooks (Finetuning an LLM, LangChain Mastery, Python Overview), 88 lessons.
- Not live yet: the weekly email letter (signup shows "Coming soon") and any view/"most read" counts. Neither may be presented as real until built.
- Terminology: "Writing" = essays, "Explainers" = paper/idea walk-throughs, "Notes" = notebooks and lessons.

## Brand Commitments

Name: derpx06 (derpx06.dev; canonical origin derpx06.online). Voice: first-person, plain, candid about mistakes. Pixel-art sunglasses avatar/logo is the site mark. Nav labels fixed: Writing · Explainers · Notes · About.

## Evidence on Hand

Real articles with diagrams and cover images, three real courses, social profiles (GitHub derpx06, LinkedIn, Hugging Face Manas200, LeetCode manas1511). Absent and not to be fabricated: newsletter subscriber numbers, view counts, testimonials.

## Product Principles

1. Honest about being a learner: never imply authority, subscribers, popularity or features that do not exist.
2. Reading comes first: nothing competes with the article; the chrome stays quiet.
3. Keep the reader's place: saved pieces and progress should make returning effortless.
4. Content is real, never placeholder: every card, count and label comes from the actual data.

## Accessibility & Inclusion

No formal standard stated. Working baseline: WCAG AA text contrast in both themes, real buttons/links/labels, keyboard operable, reduced-motion respected.
