import s from "./cover.module.scss";

type Kind = "tune" | "chain" | "python" | "generic";

const kindOf = (title: string): Kind =>
  /fine-?tun|train|lora|sft/i.test(title) ? "tune" : /chain|agent|rag|prompt/i.test(title) ? "chain" : /python|code|program/i.test(title) ? "python" : "generic";

/** A bespoke poster for a notebook: the title, plus a drawing of what the course is about. Colours come from the parent `data-tone`. */
export function CourseCover({ title }: { title: string }) {
  const kind = kindOf(title);
  return (
    <span className={s.poster} aria-hidden="true">
      <span className={s.title}>{title}</span>
      <svg className={s.art} viewBox="0 0 400 220" fill="none" role="presentation">
        {kind === "tune" && <Tune />}
        {kind === "chain" && <Chain />}
        {kind === "python" && <Python />}
        {kind === "generic" && <Generic />}
      </svg>
    </span>
  );
}

function Tune() {
  const cols = [60, 130, 200];
  const rows = [50, 100, 150];
  return (
    <>
      <g stroke="var(--ti)" strokeOpacity=".28" strokeWidth="1.5">
        {cols.slice(0, -1).flatMap((x, ci) => rows.flatMap((y1) => rows.map((y2) => <line key={`${ci}-${y1}-${y2}`} x1={x} y1={y1} x2={cols[ci + 1]} y2={y2} />)))}
      </g>
      {cols.map((x) => rows.map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="11" fill="var(--surface)" stroke="var(--ti)" strokeWidth="2" />))}
      <g fill="var(--t)">
        <circle cx="130" cy="100" r="11" />
        <rect x="116" y="170" width="28" height="12" rx="6" />
      </g>
      <text x="130" y="200" textAnchor="middle" className={s.svgText}>adapter</text>
      <path d="M270 40v140h110" stroke="var(--ti)" strokeWidth="2" strokeLinecap="round" />
      <path d="M278 60C310 62 320 130 345 150S372 160 380 160" stroke="var(--t)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="380" cy="160" r="6" fill="var(--t)" />
      <text x="275" y="32" className={s.svgText}>loss ↓</text>
    </>
  );
}

function Chain() {
  const nodes = [["Prompt", 12], ["Model", 112], ["Parser", 212], ["Answer", 312]] as const;
  return (
    <>
      {nodes.slice(0, -1).map(([, x]) => (
        <g key={x} stroke="var(--t)" strokeWidth="5" fill="none">
          <rect x={x + 78} y="92" width="34" height="18" rx="9" />
          <rect x={x + 92} y="92" width="34" height="18" rx="9" opacity=".55" />
        </g>
      ))}
      {nodes.map(([label, x], i) => (
        <g key={label}>
          <rect x={x} y="70" width="76" height="62" rx="14" fill={i === 3 ? "var(--t)" : "var(--surface)"} stroke="var(--ti)" strokeWidth="2.5" />
          <text x={x + 38} y="106" textAnchor="middle" className={i === 3 ? s.svgOn : s.svgLabel}>{label}</text>
        </g>
      ))}
      <path d="M50 70V40h300v30" stroke="var(--ti)" strokeOpacity=".4" strokeWidth="2" strokeDasharray="5 6" fill="none" />
      <text x="200" y="30" textAnchor="middle" className={s.svgText}>each step hands its result to the next</text>
      <g fill="var(--ti)" opacity=".5">{[60, 150, 240, 330].map((x) => <circle key={x} cx={x} cy="175" r="4" />)}</g>
    </>
  );
}

function Python() {
  return (
    <>
      <rect x="10" y="20" width="250" height="170" rx="14" fill="var(--surface)" stroke="var(--ti)" strokeWidth="2.5" />
      <g fill="var(--t)"><circle cx="30" cy="40" r="5" /><circle cx="48" cy="40" r="5" opacity=".6" /><circle cx="66" cy="40" r="5" opacity=".3" /></g>
      <g className={s.code}>
        <text x="28" y="82">for step in notebook:</text>
        <text x="52" y="110">learn(step)</text>
        <text x="52" y="138">practise(step)</text>
        <text x="28" y="170">print("done")</text>
      </g>
      <path d="M300 30c50 0 60 30 20 45s-40 40 10 50 30 50-20 62" stroke="var(--t)" strokeWidth="16" strokeLinecap="round" fill="none" />
      <circle cx="312" cy="32" r="3.5" fill="var(--surface)" />
    </>
  );
}

function Generic() {
  return (
    <>
      <g fill="var(--ti)" opacity=".35">{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={30 + (i % 10) * 38} cy={30 + Math.floor(i / 10) * 48} r="4" />)}</g>
      <rect x="130" y="60" width="140" height="100" rx="16" fill="var(--t)" />
    </>
  );
}
