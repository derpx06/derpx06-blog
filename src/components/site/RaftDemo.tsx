"use client";

import { useState } from "react";
import { electLeader } from "@/lib/demo-logic";
import { Pixel } from "./Pixel";
import s from "./demo.module.scss";

const NAMES = ["A", "B", "C", "D", "E"];

/** Crash servers and watch the group pick a new leader, or give up. */
export function RaftDemo() {
  const [alive, setAlive] = useState([true, true, true, true, true]);
  const [leader, setLeader] = useState(0);
  const [term, setTerm] = useState(1);
  const living = alive.filter(Boolean).length;

  const toggle = (i: number) => {
    const next = alive.map((a, j) => (j === i ? !a : a));
    setAlive(next);
    if (leader >= 0 && next[leader]) return; // the leader is fine: nothing to elect
    const winner = electLeader(next, leader < 0 ? i : leader);
    setLeader(winner);
    if (winner >= 0) setTerm(term + 1);
  };

  const says = leader < 0
    ? `Only ${living} of 5 are running. Nobody can get 3 votes, so the group stops taking orders.`
    : living === 5 && term === 1
      ? "A is the leader. Click it to crash it."
      : `${NAMES[leader]} is the leader. It had the votes: ${living} of 5 are running, and 3 are enough.`;

  return (
    <figure className={s.demo}>
      <p className={s.title}>Click a server to crash it. Click again to bring it back.</p>
      <div className={s.servers}>
        {NAMES.map((name, i) => (
          <button
            key={name}
            type="button"
            className={`${s.server} ${i === leader ? s.leader : ""} ${alive[i] ? "" : s.down}`}
            aria-label={`Server ${name}, ${!alive[i] ? "crashed" : i === leader ? "leader" : "follower"}`}
            onClick={() => toggle(i)}
          >
            <Pixel name="server" size={40} tone={i === leader ? "amber" : "blue"} />
            <b>{name}</b>
            <small>{!alive[i] ? "crashed" : i === leader ? "leader" : "follower"}</small>
          </button>
        ))}
      </div>
      <p className={s.says} aria-live="polite">{says}</p>
      <p className={s.note}>Election number: {term}</p>
    </figure>
  );
}
