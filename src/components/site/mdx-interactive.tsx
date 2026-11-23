"use client";

import { useEffect, useId, useRef, useState } from "react";
import { modPlace, movedKeys, ringPlace } from "@/lib/placement";
import { TONES, list } from "./mdx-extras";
import s from "./mdx-interactive.module.scss";

/** Interactive, animated article blocks. Props are plain strings so the editor form can fill them. */

const tone = (i: number) => s[TONES[i % TONES.length]];
const num = (v: string | number | undefined, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) && v !== "" && v !== undefined ? n : d;
};
const Caption = ({ text }: { text?: string }) => (text ? <figcaption>{text}</figcaption> : null);

/** Requests travelling through a row of boxes: nodes="A | B | C" drop="1" (link index that loses packets). */
export function Packets({ nodes, caption, drop, speed = "1" }: { nodes: string; caption?: string; drop?: string; speed?: string }) {
  const [paused, setPaused] = useState(false);
  const names = list(nodes);
  const dropAt = drop === undefined || drop === "" ? -1 : num(drop, -1);
  const dur = 3 / Math.max(0.2, num(speed, 1));
  return (
    <figure className={s.fig}>
      <div className={`${s.packets} ${paused ? s.paused : ""}`} style={{ "--dur": `${dur}s` } as React.CSSProperties}>
        {names.map((name, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: names can repeat
          <div key={`${i}-${name}`} className={s.pItem}>
            <div className={`${s.node} ${tone(i)}`}>{name}</div>
            {i < names.length - 1 && (
              <div className={s.link} aria-hidden="true">
                {[0, 1, 2].map((j) => (
                  <i key={j} className={`${s.dot} ${i === dropAt && j === 2 ? s.lost : ""}`} style={{ "--j": j, "--p": (j + 0.5) / 3 } as React.CSSProperties}>
                    {i === dropAt && j === 2 ? "×" : ""}
                  </i>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className={s.controls}>
        <button type="button" className={`${s.btn} ${s.motion}`} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? "Play" : "Pause"}
        </button>
      </div>
      <Caption text={caption} />
    </figure>
  );
}

/** Step-through diagram: steps="Client sends a query: 0 | Proxy hashes the key: 1 | Proxy picks: 1,3". */
export function Stepper({ nodes, steps, caption }: { nodes: string; steps: string; caption?: string }) {
  const names = list(nodes);
  const parsed = list(steps).map((r) => {
    const i = r.lastIndexOf(":");
    const hasIdx = i >= 0 && /^[\d,\s]*$/.test(r.slice(i + 1));
    return { text: hasIdx ? r.slice(0, i).trim() : r, on: hasIdx ? r.slice(i + 1).split(",").map((x) => Number.parseInt(x, 10)).filter((x) => x >= 0) : [] };
  });
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(false);
  const last = parsed.length - 1;
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setAt((a) => (a >= last ? 0 : a + 1)), 2000);
    return () => clearInterval(t);
  }, [auto, last]);
  if (!parsed.length) return null;
  const go = (n: number) => setAt(Math.min(last, Math.max(0, n)));
  const cur = parsed[Math.min(at, last)];
  return (
    <figure className={s.fig}>
      {/* biome-ignore lint/a11y/useSemanticElements: a focusable group so the arrow keys work anywhere inside the stepper */}
      <div
        role="group"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users reach the arrow-key handler by focusing the diagram
        tabIndex={0}
        aria-label="Step-by-step diagram. Use the left and right arrow keys to change step."
        className={s.stepper}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); }
        }}
      >
        <div className={s.row}>
          {names.map((name, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: names can repeat
            <div key={`${i}-${name}`} className={`${s.node} ${tone(i)} ${cur.on.includes(i) ? s.on : ""} ${s.rowNode}`}>{name}</div>
          ))}
        </div>
        <p className={s.stepText} aria-live="polite">{cur.text}</p>
      </div>
      <div className={s.controls}>
        <button type="button" className={s.btn} onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous step">Prev</button>
        <button type="button" className={s.btn} onClick={() => go(at + 1)} disabled={at >= last} aria-label="Next step">Next</button>
        <button type="button" className={s.btn} aria-pressed={auto} onClick={() => setAuto((a) => !a)}>{auto ? "Stop" : "Play"}</button>
        <span className={s.dots}>
          {parsed.map((p, i) => (
            <button key={p.text} type="button" className={`${s.stepDot} ${i === at ? s.dotOn : ""}`} aria-label={`Go to step ${i + 1}`} aria-current={i === at} onClick={() => go(i)} />
          ))}
        </span>
        <span className={s.counter}>Step {at + 1} of {parsed.length}</span>
      </div>
      <Caption text={caption} />
    </figure>
  );
}

/** Drag the number of servers; see the load per server. */
export function ServerSlider({ min = "1", max = "12", unit = "servers", requests = "24", caption }: { min?: string; max?: string; unit?: string; requests?: string; caption?: string }) {
  const lo = Math.max(1, Math.floor(num(min, 1)));
  const hi = Math.min(24, Math.max(lo, Math.floor(num(max, 12))));
  const reqs = Math.max(1, num(requests, 24));
  const [n, setN] = useState(Math.min(hi, Math.max(lo, 3)));
  const [killed, setKilled] = useState(false);
  const dead = killed && n > 1 ? Math.floor(n / 2) : -1;
  const alive = n - (dead >= 0 ? 1 : 0);
  const each = Math.round((reqs / alive) * 10) / 10;
  const rows = Math.ceil(hi / 6);
  const id = useId();
  return (
    <figure className={s.fig}>
      <div className={s.sliderRow}>
        <label htmlFor={id}>Number of {unit}</label>
        <input id={id} type="range" min={lo} max={hi} value={n} onChange={(e) => setN(Number(e.target.value))} aria-valuetext={`${n} ${unit}`} />
        <output className={s.big}>{n}</output>
      </div>
      <div className={s.servers} style={{ "--rows": rows } as React.CSSProperties}>
        {Array.from({ length: n }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a server is its position
          <div key={i} className={`${s.server} ${tone(i)} ${i === dead ? s.dead : ""}`} title={i === dead ? "Down" : `${each} requests`}>
            <span className={s.fill} style={{ "--f": i === dead ? 0 : each / reqs } as React.CSSProperties} />
            <b>{i === dead ? "×" : each}</b>
          </div>
        ))}
      </div>
      <p className={s.readout} aria-live="polite">
        {reqs} requests ÷ {alive} {unit} = <b>{each}</b>. Each server handles {each} requests.
      </p>
      <div className={s.controls}>
        <button type="button" className={s.btn} disabled={n < 2} aria-pressed={dead >= 0} onClick={() => setKilled((k) => !k)}>
          {dead >= 0 ? "Bring it back" : "If one server dies"}
        </button>
      </div>
      <Caption text={caption} />
    </figure>
  );
}

/** Consistent-hashing toy: keys="12" from="3" to="4". */
export function KeyShuffle({ keys = "12", from = "3", to = "4", caption }: { keys?: string; from?: string; to?: string; caption?: string }) {
  const K = Math.min(60, Math.max(1, Math.floor(num(keys, 12))));
  const a = Math.min(12, Math.max(1, Math.floor(num(from, 3))));
  const b = Math.min(12, Math.max(a + 1, Math.floor(num(to, 4))));
  const [added, setAdded] = useState(false);
  const [ring, setRing] = useState(false);
  const place = ring ? ringPlace : modPlace;
  const n = added ? b : a;
  const moved = new Set(added ? movedKeys(K, a, b, place) : []);
  const seen: number[] = Array(b).fill(0);
  const where = Array.from({ length: K }, (_, k) => {
    const bucket = place(k, n);
    return { k, bucket, row: seen[bucket]++ };
  });
  const rows = Math.max(
    ...[a, b].flatMap((m) => [modPlace, ringPlace].map((p) => {
      const c: number[] = Array(m).fill(0);
      for (let k = 0; k < K; k++) c[p(k, m)]++;
      return Math.max(...c);
    })),
  );
  return (
    <figure className={s.fig}>
      <div className={s.controls}>
        <button type="button" className={s.btn} role="switch" aria-checked={added} onClick={() => setAdded((v) => !v)}>Add a server</button>
        <button type="button" className={s.btn} role="switch" aria-checked={ring} onClick={() => setRing((v) => !v)}>Use a ring (consistent hashing)</button>
      </div>
      <div className={s.shuffle} style={{ "--n": n, "--rows": rows } as React.CSSProperties}>
        {Array.from({ length: n }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a bucket is its position
          <div key={i} className={`${s.bucket} ${tone(i)} ${added && i >= a ? s.newBucket : ""}`} style={{ "--b": i } as React.CSSProperties}>S{i}</div>
        ))}
        {where.map(({ k, bucket, row }) => (
          <span key={k} className={`${s.chip} ${moved.has(k) ? s.moved : ""}`} style={{ "--b": bucket, "--r": row } as React.CSSProperties}>{k}</span>
        ))}
      </div>
      <p className={s.readout} aria-live="polite">
        {ring ? "Ring placement" : `Key mod ${n}`}: {added ? <><b>{moved.size}</b> of {K} keys moved.</> : `${K} keys on ${a} servers. Add a server to see what moves.`}
      </p>
      <Caption text={caption} />
    </figure>
  );
}

/** A log-scale race: steps="Cache: 1 | Memory: 100 | SSD: 100000" unit="ns". */
export function Latency({ steps, unit = "", caption }: { steps: string; unit?: string; caption?: string }) {
  const rows = list(steps).map((r) => {
    const i = r.lastIndexOf(":");
    return { label: i < 0 ? r : r.slice(0, i).trim(), value: i < 0 ? 0 : Number.parseFloat(r.slice(i + 1).replace(/[,_\s]/g, "")) || 0 };
  });
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setSeen(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const top = Math.log10(Math.max(1, ...rows.map((r) => r.value))) + 1;
  return (
    <figure ref={ref} className={`${s.fig} ${seen ? s.seen : ""}`}>
      {rows.map((r, i) => (
        <div key={r.label} className={`${s.latRow} ${tone(i)}`}>
          <span className={s.latLabel}>{r.label}</span>
          <b className={s.latValue}>{r.value.toLocaleString("en-US")} {unit}</b>
          <span className={s.latTrack}><i style={{ "--w": Math.max(0.02, (Math.log10(Math.max(1, r.value)) + 1) / top), "--i": i } as React.CSSProperties} /></span>
        </div>
      ))}
      <Caption text={caption ? `${caption} Bars use a log scale.` : "Bars use a log scale."} />
    </figure>
  );
}
