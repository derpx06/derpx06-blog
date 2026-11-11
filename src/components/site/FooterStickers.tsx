"use client";

import { useRef, useState } from "react";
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

/** Stickers scattered across the whole footer. Drag them anywhere; "shuffle" throws them about. */
export function FooterStickers() {
  const [items, setItems] = useState<Item[]>(make);
  const [drag, setDrag] = useState<number | null>(null);
  const top = useRef(START.length + 1);
  const layerRef = useRef<HTMLDivElement>(null);
  const grab = useRef({ dx: 0, dy: 0 });

  const onDown = (e: React.PointerEvent, it: Item) => {
    const layer = layerRef.current;
    if (!layer) return;
    const r = layer.getBoundingClientRect();
    grab.current = { dx: e.clientX - (r.left + (it.x / 100) * r.width), dy: e.clientY - (r.top + (it.y / 100) * r.height) };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag(it.id);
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
  const shuffle = () =>
    setItems((all) => all.map((a) => ({ ...a, x: 1 + Math.random() * 94, y: Math.random() * 84, rot: Math.round(-14 + Math.random() * 28), z: ++top.current })));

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
            onPointerUp={() => setDrag(null)}
            onPointerCancel={() => setDrag(null)}
          >
            <Pixel name={it.name} size={it.size} tone={it.tone} die />
          </span>
        ))}
      </div>
      <button type="button" className={s.shuffle} onClick={shuffle} aria-label="Shuffle the stickers">shuffle ⟳</button>
    </>
  );
}
