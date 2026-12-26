import s from "./cover.module.scss";

// Anchored on the whole title, so a new course never picks up someone else's drawing by accident.
const BY_TITLE = {
  "system design": System,
  go: Go,
  rust: Rust,
  java: Java,
  "databases from first principles": Database,
  networking: Network,
  "machine learning": MachineLearning,
  "artificial intelligence": Ai,
  "backend engineering": Backend,
  devops: DevOps,
} as const;

function artFor(title: string) {
  const own = BY_TITLE[title.toLowerCase() as keyof typeof BY_TITLE];
  if (own) return own;
  if (/fine-?tun|train|lora|sft/i.test(title)) return Tune;
  if (/chain|agent|rag|prompt/i.test(title)) return Chain;
  return /python|code|program/i.test(title) ? Python : Generic;
}

/** A bespoke poster for a notebook: the title, plus a drawing of what the course is about. Colours come from the parent `data-tone`. */
export function CourseCover({ title }: { title: string }) {
  const Art = artFor(title);
  return (
    <span className={s.poster} aria-hidden="true">
      <span className={s.title}>{title}</span>
      <svg className={s.art} viewBox="0 0 400 220" fill="none" role="presentation">
        <Art />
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

/* Shared pieces for the drawings below. */
function Box({ x, y, w, h = 36, label, on = false }: { x: number; y: number; w: number; h?: number; label: string; on?: boolean }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="9" fill={on ? "var(--t)" : "var(--surface)"} stroke="var(--ti)" strokeWidth="2" />
      <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" className={on ? s.svgOn : s.svgLabel}>{label}</text>
    </>
  );
}

const Wire = ({ d, hot = false, dashed = false }: { d: string; hot?: boolean; dashed?: boolean }) => (
  <path d={d} stroke={hot ? "var(--t)" : "var(--ti)"} strokeOpacity={hot ? 1 : 0.45} strokeWidth={hot ? 3.5 : 2} strokeDasharray={dashed ? "5 5" : undefined} strokeLinecap="round" strokeLinejoin="round" fill="none" />
);

const Note = ({ x, y, children, mid = true }: { x: number; y: number; children: string; mid?: boolean }) => (
  <text x={x} y={y} textAnchor={mid ? "middle" : "start"} className={s.svgText}>{children}</text>
);

function System() {
  return (
    <>
      <Box x={0} y={88} w={70} label="Users" />
      <Wire d="M70 106h26" hot />
      <Box x={96} y={76} w={82} h={60} label="Balancer" on />
      <Wire d="M178 106L222 44M178 106h44M178 106l44 62" />
      {[26, 88, 150].map((y, i) => <Box key={y} x={222} y={y} w={84} label={`Server ${i + 1}`} />)}
      <Wire d="M306 44l30 40M306 106h30M306 168l30-40" />
      <Box x={336} y={84} w={64} h={44} label="Data" />
      <Note x={200} y={214}>one server down, the others carry on</Note>
    </>
  );
}

function Go() {
  return (
    <>
      <Box x={0} y={86} w={72} label="main" on />
      {[36, 104, 172].map((y, i) => (
        <g key={y}>
          <Wire d={`M72 104C110 104 100 ${y} 134 ${y}`} hot />
          <Box x={134} y={y - 18} w={122} label={`goroutine ${i + 1}`} />
          <Wire d={`M256 ${y}C290 ${y} 276 104 308 104`} />
        </g>
      ))}
      <Box x={308} y={82} w={92} h={44} label="channel" />
      <Note x={200} y={214}>go work()   many tasks at once</Note>
    </>
  );
}

function Rust() {
  return (
    <>
      <Box x={16} y={36} w={70} label="a" />
      <Box x={16} y={128} w={70} label="b" on />
      <Wire d="M86 54C150 54 170 80 236 92" dashed />
      <path d="M140 46l18 18M158 46l-18 18" stroke="var(--t)" strokeWidth="4" strokeLinecap="round" />
      <Wire d="M86 146C160 146 170 118 236 108" hot />
      <path d="M224 100l14 8-15 7" stroke="var(--t)" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Box x={244} y={74} w={150} h={56} label={'"hello"'} />
      <Note x={319} y={146}>heap: one owner</Note>
      <g className={s.code}><text x="16" y="200">{"let b = a;   // a is gone"}</text></g>
    </>
  );
}

function Java() {
  return (
    <>
      <Box x={0} y={30} w={104} label="Main.java" />
      <Wire d="M104 48h40" hot />
      <Note x={124} y={38}>javac</Note>
      <Box x={144} y={30} w={114} label="Main.class" on />
      <Wire d="M258 48h38" hot />
      <Box x={296} y={30} w={104} label="JVM" />
      <Wire d="M348 66v30H70v30M348 96H200v30M348 96v30" />
      {["Linux", "Windows", "macOS"].map((os, i) => <Box key={os} x={14 + i * 135} y={126} w={112} label={os} />)}
      <Note x={200} y={196}>compile once, run on every system</Note>
    </>
  );
}

function Database() {
  return (
    <>
      <Box x={166} y={10} w={68} label="40" on />
      <Wire d="M200 46v14H108v16" hot />
      <Wire d="M200 60h92v16" />
      <Box x={74} y={76} w={68} label="20" on />
      <Box x={258} y={76} w={68} label="60" />
      <Wire d="M108 112v14H52v20M292 112v14h-44v20M292 126h60v20" />
      <Wire d="M108 126h44v20" hot />
      {([[14, "5 11", false], [116, "27 33", true], [214, "45 52", false], [316, "70 88", false]] as const).map(([x, label, on]) => <Box key={label} x={x} y={146} w={72} label={label} on={on} />)}
      <Note x={200} y={210}>find 33: three steps, not a full scan</Note>
    </>
  );
}

function Network() {
  return (
    <>
      <Box x={0} y={84} w={72} h={44} label="You" on />
      <Box x={328} y={84} w={72} h={44} label="Server" />
      <Wire d="M72 106L150 46h100l78 60" hot />
      <Wire d="M72 106l78 60h100l78-60M150 46v120M250 46v120" />
      {([[150, 46], [250, 46], [150, 166], [250, 166]] as const).map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="14" fill="var(--surface)" stroke="var(--ti)" strokeWidth="2.5" />)}
      {([[104, 70, "1"], [200, 32, "2"], [190, 152, "3"]] as const).map(([x, y, n]) => (
        <g key={n}>
          <rect x={x} y={y} width="24" height="24" rx="5" fill="var(--t)" />
          <text x={x + 12} y={y + 17} textAnchor="middle" className={s.svgOn}>{n}</text>
        </g>
      ))}
      <Note x={200} y={212}>packets can take different paths</Note>
    </>
  );
}

function MachineLearning() {
  const points = [[44, 156], [74, 150], [96, 122], [128, 128], [150, 98], [182, 104], [206, 76], [232, 72]];
  return (
    <>
      <path d="M22 20v160h240" stroke="var(--ti)" strokeWidth="2" strokeLinecap="round" fill="none" />
      <Wire d="M34 168L250 56" hot />
      <g fill="var(--surface)" stroke="var(--ti)" strokeWidth="2">{points.map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" />)}</g>
      <Note x={142} y={202}>each dot is one example</Note>
      <Box x={290} y={50} w={110} label="examples" />
      <Wire d="M345 86v34" hot />
      <path d="M338 112l7 9 7-9" stroke="var(--t)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Box x={290} y={124} w={110} label="a rule" on />
    </>
  );
}

function Ai() {
  return (
    <>
      <rect x="0" y="22" width="168" height="54" rx="14" fill="var(--surface)" stroke="var(--ti)" strokeWidth="2.5" />
      <text x="84" y="54" textAnchor="middle" className={s.svgLabel}>The sky is ___</text>
      <Wire d="M84 76v36h40" hot />
      <Box x={124} y={94} w={76} label="Model" on />
      <Wire d="M200 112h24" hot />
      {([["blue", 132, 44], ["clear", 52, 100], ["green", 20, 156]] as const).map(([word, w, y], i) => (
        <g key={word}>
          <text x="236" y={y + 4} className={s.svgLabel}>{word}</text>
          <rect x="236" y={y + 12} width={w} height="14" rx="7" fill={i ? "var(--ti)" : "var(--t)"} opacity={i ? 0.35 : 1} />
        </g>
      ))}
      <Note x={100} y={204}>guesses the next word</Note>
    </>
  );
}

function Backend() {
  return (
    <>
      <rect x="4" y="34" width="70" height="128" rx="14" fill="var(--surface)" stroke="var(--ti)" strokeWidth="2.5" />
      <Note x={39} y={102}>app</Note>
      <Wire d="M74 70h62" hot />
      <Note x={105} y={60}>request</Note>
      <Wire d="M136 136H74" dashed />
      <Note x={105} y={154}>reply</Note>
      <rect x="136" y="14" width="150" height="176" rx="16" fill="none" stroke="var(--ti)" strokeOpacity=".4" strokeWidth="2" strokeDasharray="5 6" />
      {["Check", "Decide", "Save"].map((step, i) => <Box key={step} x={156} y={30 + i * 56} w={110} label={step} on={i === 1} />)}
      <Wire d="M211 66v20M211 122v20" />
      <Wire d="M266 160h46" hot />
      <path d="M312 130v52c0 16 84 16 84 0v-52" fill="var(--surface)" stroke="var(--ti)" strokeWidth="2.5" />
      <ellipse cx="354" cy="130" rx="42" ry="12" fill="var(--surface)" stroke="var(--ti)" strokeWidth="2.5" />
      <text x="354" y="168" textAnchor="middle" className={s.svgLabel}>Data</text>
    </>
  );
}

function DevOps() {
  return (
    <>
      {["Code", "Test", "Ship"].map((step, i) => <Box key={step} x={14 + i * 145} y={36} w={82} label={step} on={i === 2} />)}
      <Wire d="M96 54h63M241 54h63" hot />
      <Wire d="M345 72v66" hot />
      <Box x={304} y={138} w={82} label="Run" />
      <Box x={159} y={138} w={82} label="Watch" />
      <Wire d="M304 156h-63" hot />
      <Wire d="M159 156H55V72" hot />
      <path d="M47 84l8-11 8 11" stroke="var(--t)" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Note x={200} y={208}>what you learn goes back into the code</Note>
    </>
  );
}
