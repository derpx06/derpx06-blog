"use client";

import { type ReactNode, useState } from "react";
import s from "./mdx-extras.module.scss";

/**
 * A multiple-choice question. Plain string props so the editor shows them as
 * fields: options="A | B | C", answer="2" (1-based; "1,3" for several right
 * answers). The children are the explanation, revealed once the reader answers.
 */
export function Quiz({ question, options, answer, children }: { question: string; options: string; answer: string; children?: ReactNode }) {
  const choices = options.split("|").map((o) => o.trim()).filter(Boolean);
  const right = new Set(answer.split(/[,\s]+/).map((n) => Number(n) - 1).filter((n) => n >= 0 && n < choices.length));
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  const correct = done && right.has(picked);

  return (
    <section className={s.quiz} aria-label={question}>
      <span className={s.kicker}>Quick check</span>
      <p className={s.quizQ}>{question}</p>
      <div className={s.quizOptions}>
        {choices.map((choice, i) => {
          const state = !done ? "" : right.has(i) ? s.quizRight : i === picked ? s.quizWrong : s.quizDim;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: two options may share text; position is the identity
            <button key={`${i}-${choice}`} type="button" className={`${s.quizOption} ${state}`} onClick={() => setPicked(i)} disabled={done} aria-pressed={picked === i}>
              <span className={s.quizLetter}>{String.fromCharCode(65 + i)}</span>
              {choice}
            </button>
          );
        })}
      </div>
      {done && (
        <div className={s.quizResult} role="status">
          <b className={correct ? s.quizYes : s.quizNo}>{correct ? "Correct!" : `Not quite. The answer is ${[...right].map((i) => String.fromCharCode(65 + i)).join(", ")}.`}</b>
          {children}
          <button type="button" className={s.quizRetry} onClick={() => setPicked(null)}>Try again</button>
        </div>
      )}
    </section>
  );
}
