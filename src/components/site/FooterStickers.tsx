"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pixel, type PixelName } from "./Pixel";
import s from "./FooterStickers.module.scss";

type Item = { id: number; name: PixelName; size: number; rot: number; tone: string; x: number; y: number; z: number; sm?: boolean };

// name, size, tilt, tone, x%, y% across the whole footer body, `sm` = also shown on phones
const START: [PixelName, number, number, string, number, number, boolean?][] = [
  // top row
  ["terminal", 46, -6, "violet", 2, 4, true], ["err404", 48, -5, "rose", 13, 2], ["duck", 40, -10, "amber", 25, 6], ["bug", 38, -13, "teal", 36, 1, true],
  ["heart", 36, 11, "rose", 47, 5], ["database", 38, 8, "teal", 58, 1], ["cat", 40, -9, "amber", 69, 6], ["bolt", 34, 10, "amber", 80, 2], ["chip", 38, 7, "violet", 91, 5, true],
  // middle row: only the gaps beside and between the text blocks
  ["mug", 40, -6, "teal", 0, 36], ["star", 36, 6, "amber", 6, 60], ["cursor", 34, -13, "blue", 21, 64, true], ["book", 38, 8, "rose", 34, 60], ["key", 40, -7, "teal", 42, 38],
  ["cloud", 46, 5, "blue", 44, 58], ["trophy", 36, -9, "amber", 78, 60, true], ["disk", 36, 9, "blue", 85, 56], ["flag", 36, -8, "rose", 92, 40], ["coin", 32, 11, "amber", 95, 62, true],
  // bottom row
  ["rocket", 40, 9, "violet", 3, 76], ["git", 38, 12, "amber", 14, 82, true], ["codetag", 46, 5, "violet", 26, 76], ["laptop", 46, 6, "blue", 38, 82], ["padlock", 36, -7, "amber", 50, 76, true],
  ["ghost", 38, -8, "violet", 61, 82], ["octo", 40, 8, "violet", 72, 76], ["gem", 34, -6, "teal", 83, 82], ["sparkle", 30, 0, "violet", 93, 76, true],
];

const make = (): Item[] => START.map(([name, size, rot, tone, x, y, sm], id) => ({ id, name, size, rot, tone, x, y, z: id + 1, sm }));

type Box = { x: number; y: number; w: number; h: number };
const hit = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/**
 * Stickers scattered across the whole footer. Drag them anywhere; "shuffle" throws them about.
 * They measure every `[data-keep-clear]` block (headline, link columns, the shuffle button) and
 * stay off the text: on load, on resize, after shuffle and after you drop one.
 */
export function FooterStickers() {
  const [items, setItems] = useState<Item[]>(make);
  const [drag, setDrag] = useState<number | null>(null);
  const top = useRef(START.length + 1);
  const layerRef = useRef<HTMLDivElement>(null);
  const grab = useRef({ dx: 0, dy: 0 });
  const touched = useRef(new Set<number>());

  const measure = useCallback(() => {
    const layer = layerRef.current;
    if (!layer) return null;
    const L = layer.getBoundingClientRect();
    const clears: Box[] = Array.from(layer.parentElement?.querySelectorAll("[data-keep-clear]") ?? []).map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - L.left - 14, y: r.top - L.top - 12, w: r.width + 28, h: r.height + 24 };
    });
    return { L, clears };
  }, []);

  /** Put `it` somewhere free: keep its spot if clear, otherwise search; `others` are already-placed stickers. */
  const place = useCallback((it: Item, others: Item[], force: boolean): Item => {
    const m = measure();
    if (!m) return it;
    const { L, clears } = m;
    const box = (x: number, y: number): Box => ({ x, y, w: it.size, h: it.size });
    const free = (x: number, y: number) => {
      const b = box(x, y);
      if (x < -4 || y < -8 || x + it.size > L.width + 4 || y + it.size > L.height + 4) return false;
      if (clears.some((c) => hit(b, c))) return false;
      return others.every((o) => Math.hypot(o.x / 100 * L.width - x, o.y / 100 * L.height - y) > Math.max(o.size, it.size) * 0.85);
    };
    const cx = (it.x / 100) * L.width;
    const cy = (it.y / 100) * L.height;
    if (!force && free(cx, cy)) return it;
    for (let i = 0; i < 160; i++) {
      const x = Math.random() * (L.width - it.size);
      const y = Math.random() * (L.height - it.size);
      if (free(x, y)) return { ...it, x: (x / L.width) * 100, y: (y / L.height) * 100 };
    }
    return it;
  }, [measure]);

  const settle = useCallback((force: boolean, skipTouched: boolean) => {
    setItems((all) => {
      const placed: Item[] = [];
      for (const it of all) {
        const next = skipTouched && touched.current.has(it.id) ? it : place(it, placed, force);
        placed.push(next);
      }
      return placed;
    });
  }, [place]);

  useLayoutEffect(() => { settle(false, false); }, [settle]);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = () => { clearTimeout(t); t = setTimeout(() => settle(false, false), 160); };
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("resize", on); clearTimeout(t); };
  }, [settle]);

  const onDown = (e: React.PointerEvent, it: Item) => {
    const layer = layerRef.current;
    if (!layer) return;
    const r = layer.getBoundingClientRect();
    grab.current = { dx: e.clientX - (r.left + (it.x / 100) * r.width), dy: e.clientY - (r.top + (it.y / 100) * r.height) };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag(it.id);
    touched.current.add(it.id);
    setItems((all) => all.map((a) => (a.id === it.id ? { ...a, z: ++top.current } : a)));
  };
  const onMove = (e: React.PointerEvent, it: Item) => {
    if (drag !== it.id) return;
    const layer = layerRef.current;
    if (!layer) return;
    const r = layer.getBoundingClientRect();
    const x = Math.min(97, Math.max(-1, ((e.clientX - grab.current.dx - r.left) / r.width) * 100));
    const y = Math.min(88, Math.max(-4, ((e.clientY - grab.current.dy - r.top) / r.height) * 100));
    setItems((all) => all.map((a) => (a.id === it.id ? { ...a, x, y } : a)));
  };
  /** On drop, slide the sticker out of any text block it landed on (smallest move). */
  const onUp = (it: Item) => {
    setDrag(null);
    const m = measure();
    if (!m) return;
    const { L, clears } = m;
    setItems((all) => all.map((a) => {
      if (a.id !== it.id) return a;
      let x = (a.x / 100) * L.width;
      let y = (a.y / 100) * L.height;
      for (const c of clears) {
        if (!hit({ x, y, w: a.size, h: a.size }, c)) continue;
        const moves = [
          { x: c.x - a.size, y }, { x: c.x + c.w, y }, { x, y: c.y - a.size }, { x, y: c.y + c.h },
        ].sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y));
        const best = moves.find((mv) => mv.x >= -4 && mv.y >= -8 && mv.x + a.size <= L.width + 4 && mv.y + a.size <= L.height + 4) ?? moves[0];
        x = best.x; y = best.y;
      }
      return { ...a, x: (x / L.width) * 100, y: (y / L.height) * 100 };
    }));
  };

  const shuffle = () => {
    touched.current.clear();
    setItems((all) => {
      const placed: Item[] = [];
      for (const it of all) {
        const spun = { ...it, rot: Math.round(-14 + Math.random() * 28), z: ++top.current };
        placed.push(place(spun, placed, true));
      }
      return placed;
    });
  };

  return (
    <>
      <div ref={layerRef} className={s.layer} aria-hidden="true">
        {items.map((it) => (
          <span
            key={it.id}
            className={`${s.item} ${it.sm ? "" : s.hideSm} ${drag === it.id ? s.dragging : ""}`}
            style={{ left: `${it.x}%`, top: `${it.y}%`, zIndex: it.z, "--rot": `${it.rot}deg` } as React.CSSProperties}
            onPointerDown={(e) => onDown(e, it)}
            onPointerMove={(e) => onMove(e, it)}
            onPointerUp={() => onUp(it)}
            onPointerCancel={() => setDrag(null)}
          >
            <Pixel name={it.name} size={it.size} tone={it.tone} die />
          </span>
        ))}
      </div>
      <button type="button" data-keep-clear className={s.shuffle} onClick={shuffle} aria-label="Shuffle the stickers">shuffle ⟳</button>
    </>
  );
}
