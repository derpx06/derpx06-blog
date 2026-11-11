import type { CSSProperties, SVGProps } from "react";

/**
 * Pixel-art sprites drawn as <rect>s so they stay crisp at any size.
 * Palette: k outline, a tone, s shade, h highlight, w white, y gold, r red, g green, b blue.
 * Tone colours follow `--t` (set by [data-tone] or inline), falling back to the accent.
 */
const PALETTE: Record<string, string> = {
  k: "#17141f",
  a: "var(--t, var(--acc))",
  s: "color-mix(in oklab, var(--t, var(--acc)) 66%, #000)",
  h: "color-mix(in oklab, var(--t, var(--acc)) 38%, #fff)",
  w: "#ffffff",
  y: "#ffc83d",
  r: "#ff5d73",
  g: "#35d07f",
  b: "#4aa3ff",
  o: "#ff8a3d",
  c: "#22d3ee",
  p: "#8b5cf6",
  n: "#262238",
  d: "#3d3856",
  l: "#dcd9e8",
  m: "#9aa0b4",
  G: "#7cf0a6",
};

const SPRITES = {
  heart: [".kkk.kkk.", "kaaakaaak", "kahaaaaak", "kaaaaaaak", ".kaaaaak.", "..kaaak..", "...kak...", "....k...."],
  star: ["....k....", "...kyk...", "...kyk...", "kkkkykkkk", "kyyyhyyyk", ".kyyyyyk.", "..kyyyk..", ".kyykyyk.", ".kkk.kkk."],
  sparkle: ["...a...", "...a...", "..aaa..", "aaahaaa", "..aaa..", "...a...", "...a..."],
  disk: ["kkkkkkkkk.", "kakkkkkaak", "kakwwwkaak", "kakwwwkaak", "kakkkkkaak", "kaaaaaaaak", "kaahhhhaak", "kaahkkhaak", "kaahhhhaak", "kkkkkkkkkk"],
  gem: ["..kkkkk..", ".kahhaak.", "kaahaaaak", "kkkkkkkkk", ".kaaaaak.", "..kaaak..", "...kak...", "....k...."],
  cloud: ["....kkkk....", "..kkwwwwkk..", ".kwwwwwwwwk.", "kwwwwwwwwwwk", "kwwwwwwwwwwk", ".kkkkkkkkkk."],
  bolt: ["...kkk.", "..kyyk.", ".kyyk..", "kyyk...", "kyyyyyk", ".kkyyk.", "...kyk.", "..kyk..", "..kk...", "..k...."],
  book: [".kkkkkkkk.", "kaaaaaaaak", "kahhhhaaak", "kaaaaaaaak", "kahhhaaaak", "kaaaaaaaak", "kkkkkkkkkk", "kwwwwwwwwk", ".kkkkkkkk."],
  chip: ["..k.k.k.k..", ".kkkkkkkkk.", "kkaaaaaaakk", ".kahhhhhak.", "kkahkkkhakk", ".kahkhkhak.", "kkahkkkhakk", ".kahhhhhak.", "kkaaaaaaakk", ".kkkkkkkkk.", "..k.k.k.k.."],
  cursor: ["k........", "kk.......", "kwk......", "kwwk.....", "kwwwk....", "kwwwwk...", "kwwwwwk..", "kwwwwwwk.", "kwwwkkkkk", "kwkwwk...", "kk.kwwk..", "k..kwwk..", "....kk..."],
  coin: ["..kkkkk..", ".kyyyyyk.", "kyyhhyyyk", "kyhyyyyyk", "kyhyyyyyk", "kyyyyyyyk", "kyyyyyyyk", ".kyyyyyk.", "..kkkkk.."],
  ghost: ["..kkkkk..", ".kwwwwwk.", "kwwwwwwwk", "kwkwwwkwk", "kwkwwwkwk", "kwwwwwwwk", "kwwwwwwwk", "kwkwwkwwk", ".k.kk.k.k"],
  bug: ["k.......k", ".k.kkk.k.", "..kgggk..", ".kgkggkgk", "kkgggggkk", ".kgggggk.", "kkgkgkgkk", "k.kgggk.k", "...k.k..."],
  mug: [".k.k.k....", "..k.k.k...", ".kkkkkkk..", "kwwwwwwkkk", "kwwwwwwk.k", "kwwwwwwk.k", "kwwwwwwkkk", ".kwwwwwk..", "..kkkkk..."],
  rocket: ["...kk...", "..kwwk..", ".kwbbwk.", ".kwbbwk.", ".kwwwwk.", ".kwwwwk.", "kkwwwwkk", "krwwwwrk", "kr.kk.rk", "...rr...", "...y...."],
  planet: ["...kkkkk...", ".kkaaahaakk.", "kaaaaaaaaaak", "kkkkkkkkkkkk", ".kaaaaaaaak.", "..kkkkkkkk.."],
  key: ["..kkk.......", ".kyyyk......", "kyykyyk.....", "kyk.kyk.....", "kyyyyykkkkkk", ".kyyyk.kyyyk", "..kkk..kkkyk", "........k.kk"],
  flag: ["kkkkkkk..", "kaaaaaakk", "kahaaaaak", "kaaaaaakk", "kaaaakk..", "kkkkk....", "k........", "k........", "k........", "k........"],
  cat: ["k.k...k.k", "kkk...kkk", "kaakkkaak", "kakaakaak", "kaaaaaaak", "kawkaawka" , "kaaakkaak", ".kaaaaak.", "..kkkkk.."],
  smile: ["..kkkkk..", ".kyyyyyk.", "kyyyyyyyk", "kykyyykyk", "kyyyyyyyk", "kykyyyyky", "kyykkkyyk", ".kyyyyyk.", "..kkkkk.."],
  pizza: ["kkkkkkkkk", "kyyyyyyyk", ".kyrykyk.", ".kyyyyyk.", "..kyrykk.", "..kyyyk..", "...kyk...", "....k...."],
  trophy: ["kkkkkkkkk", "kyyhyyyyk", "kyyhyyyyk", ".kyyyyyk.", "..kyyyk..", "...kyk...", "...kyk...", "..kkkkk..", ".kyyyyyk."],
  terminal: ["kkkkkkkkkkkkkk", "kddddddddddddk", "kdrdydgddddddk", "kkkkkkkkkkkkkk", "knnnnnnnnnnnnk", "kngnnnnnnnnnnk", "knngnnnnnnnnnk", "kngnngggnnnnnk", "knnnnnnnnnnnnk", "kkkkkkkkkkkkkk"],
  codetag: [".kkkkkkkkkkkk.", "kppppppppppppk", "kpppwpppwpwppk", "kppwppppwppwpk", "kpwppppwppppwk", "kppwppwppppwpk", "kpppwpwpppwppk", "kppppppppppppk", ".kkkkkkkkkkkk."],
  err404: [".kkkkkkkkkkkkk.", "krrrrrrrrrrrrrk", "krwrwrwwwrwrwrk", "krwrwrwrwrwrwrk", "krwwwrwrwrwwwrk", "krrrwrwrwrrrwrk", "krrrwrwwwrrrwrk", "krrrrrrrrrrrrrk", ".kkkkkkkkkkkkk."],
  padlock: ["..kkkkk..", ".kmmmmmk.", "kmmkkkmmk", "kmk...kmk", "kmk...kmk", "kkkkkkkkk", "kyyyyyyyk", "kyyykyyyk", "kyyykyyyk", "kyyyyyyyk", "kkkkkkkkk"],
  database: ["..kkkkkk..", ".khhhhhhk.", "kaaaaaaaak", ".kkkkkkkk.", "kaaaaaaaak", "kaaaaaaaak", ".kkkkkkkk.", "kaaaaaaaak", "kaaaaaaaak", ".kkkkkkkk."],
  laptop: [".kkkkkkkkkkk.", "kdddddddddddk", "kdgdddddddddk", "kddgddyyydddk", "kdgdddddddddk", "kdddbbbbddddk", "kdddddddddddk", "kkkkkkkkkkkkk", "klllllllllllk", ".kkkkkkkkkkk."],
  duck: ["...kkkk.....", "..kyyyyk....", ".kyyykyyk...", ".kyyyyyyoook", "..kyyyyyykkk", ".kyyyyyyyyk.", "kyyhyyyyyyyk", "kyyyyyyyyyyk", ".kyyyyyyyyk.", "..kkkkkkkk.."],
  git: [".....k.....", "....kok....", "...koooko..", "..kooookook", ".kooowoooook", "kooowwwwoook", ".kooowoooook", "..kooookook", "...koooko..", "....kok....", ".....k....."],
  octo: ["..k.....k..", ".kak...kak.", ".kaakkkaak.", "kaaaaaaaaak", "kawkaaawkak", "kaaaaaaaaak", ".kaaaaaaak.", "..kakakak..", ".kak.k.kak."],
  aibadge: [".kkkkkkkkk.", "kpppppppppk", "kppwppwwwpk", "kpwpwppwppk", "kpwwwppwppk", "kpwpwppwppk", "kpwpwpwwwpk", "kpppppppppk", ".kkkkkkkkk."],
  apibadge: [".kkkkkkkkk.", "koooooooook", "koowwowwook", "koowooowook", "kowwooowwok", "koowooowook", "koowwowwook", "koooooooook", ".kkkkkkkkk."],
  sudo: [".kkkkkkkkkkkkkkkkk.", "krrrrrrrrrrrrrrrrrk", "krwwwrwrwrrrwrwwwrk", "krwrrrwrwrrrwrwrwrk", "krwwwrwrwrwwwrwrwrk", "krrrwrwrwrwrwrwrwrk", "krwwwrwwwrwwwrwwwrk", "krrrrrrrrrrrrrrrrrk", ".kkkkkkkkkkkkkkkkk."],
  lgtm: [".kkkkkkkkkkkkkkkkk.", "kgggggggggggggggggk", "kgwgggwwwgwwwgwgwgk", "kgwgggwggggwggwwwgk", "kgwgggwgwggwggwwwgk", "kgwgggwgwggwggwgwgk", "kgwwwgwwwggwggwgwgk", "kgggggggggggggggggk", ".kkkkkkkkkkkkkkkkk."],
  todo: [".kkkkkkkkkkkkkkkkk.", "kyyyyyyyyyyyyyyyyyk", "kywwwywwwywwyywwwyk", "kyywyywywywywywywyk", "kyywyywywywywywywyk", "kyywyywywywywywywyk", "kyywyywwwywwyywwwyk", "kyyyyyyyyyyyyyyyyyk", ".kkkkkkkkkkkkkkkkk."],
  robot: [".....k.....", ".....r.....", ".kkkkkkkkk.", "kccccccccck", "kcwncccwnck", "kcwwcccwwck", "kccccccccck", "kcckkkkkcck", ".kkkkkkkkk."],
  server: ["kkkkkkkkkk", "kddddddddk", "kdgdmmmmdk", "kddddddddk", "kkkkkkkkkk", "kddddddddk", "kdrdmmmmdk", "kddddddddk", "kkkkkkkkkk", "kddddddddk", "kdgdmmmmdk", "kddddddddk", "kkkkkkkkkk"],
  pipeline: [".kkk...kkk...kkk.", "kgggk.kbbbk.kyyyk", "kgwgkkkbwbkkkywyk", "kgggk.kbbbk.kyyyk", ".kkk...kkk...kkk."],
  helm: ["....kkk....", "..kkbwbkk..", ".kwbbwbbwk.", ".kbwbwbwbk.", "kbbbwwwbbbk", "kwwwwwwwwwk", "kbbbwwwbbbk", ".kbwbwbwbk.", ".kwbbwbbwk.", "..kkbwbkk..", "....kkk...."],
  container: ["kkkkkkkkkkkk", "kohohohohohk", "kohohohohohk", "kohohohohohk", "kohohohohohk", "kohohohohohk", "kohohohohohk", "kkkkkkkkkkkk"],
  semicolon: [".kkkkkkk.", "kyyyyyyyk", "kyyykyyyk", "kyyykyyyk", "kyyyyyyyk", "kyyykyyyk", "kyyykyyyk", "kyykyyyyk", ".kkkkkkk."],
} as const;

export type PixelName = keyof typeof SPRITES;
export const PIXEL_NAMES = Object.keys(SPRITES) as PixelName[];

function rects(rows: readonly string[]) {
  const out: { id: string; x: number; y: number; w: number; c: string }[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      if (c === ".") { x++; continue; }
      let w = 1;
      while (row[x + w] === c) w++;
      out.push({ id: `${x}-${y}`, x, y, w, c });
      x += w;
    }
  });
  return out;
}

const CACHE = new Map<PixelName, ReturnType<typeof rects>>();

/** Cells just outside the sprite (8-neighbourhood): drawn white behind it for the die-cut sticker edge. */
function outline(rows: readonly string[]) {
  const filled = (x: number, y: number) => rows[y]?.[x] !== undefined && rows[y][x] !== ".";
  const w = Math.max(...rows.map((row) => row.length));
  const cells: { id: string; x: number; y: number }[] = [];
  for (let y = -1; y <= rows.length; y++) {
    for (let x = -1; x <= w; x++) {
      if (filled(x, y)) continue;
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (filled(x + dx, y + dy)) { near = true; break; }
      if (near) cells.push({ id: `o${x}-${y}`, x, y });
    }
  }
  return cells;
}

export function Pixel({
  name, size = 48, tone, label, die = false, ...rest
}: { name: PixelName; size?: number; tone?: string; label?: string; die?: boolean } & Omit<SVGProps<SVGSVGElement>, "name">) {
  const rows = SPRITES[name];
  let r = CACHE.get(name);
  if (!r) { r = rects(rows); CACHE.set(name, r); }
  const w0 = Math.max(...rows.map((row) => row.length));
  const h0 = rows.length;
  const pad = die ? 1 : 0;
  const w = w0 + pad * 2;
  const h = h0 + pad * 2;
  const edge = die ? outline(rows) : [];
  const style: CSSProperties = tone ? ({ "--t": `var(--${tone})` } as CSSProperties) : {};
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${w} ${h}`}
      width={size}
      height={Math.round((size * h) / w)}
      shapeRendering="crispEdges"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      style={{ ...style, ...rest.style }}
      {...rest}
    >
      {edge.map(({ id, x, y }) => (
        <rect key={id} x={x} y={y} width="1" height="1" fill="#fff" />
      ))}
      {r.map(({ id, x, y, w: rw, c }) => (
        <rect key={id} x={x} y={y} width={rw} height="1" fill={PALETTE[c]} />
      ))}
    </svg>
  );
}
