import type { SVGProps } from "react";

// 16x5 pixel grid: X frame (currentColor), L lens (accent), H glint.
const GRID = [
  "XXXXXXXXXXXXXXXX",
  "XLLLLLLXXLLLLLLX",
  "XLHHLLLXXLHHLLLX",
  ".XLLLLX..XLLLLX.",
  "..XXXX....XXXX..",
];

const RECTS = GRID.flatMap((row, y) =>
  [...row].flatMap((c, x) => (c === "." ? [] : [{ id: `${x}-${y}`, x, y, c }])),
);

/** The site's pixel-sunglasses mark, drawn as rects so it stays crisp at any size. */
export function PixelShades({ width = 160, ...rest }: { width?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 5" width={width} height={(width * 5) / 16} shapeRendering="crispEdges" aria-hidden="true" focusable="false" {...rest}>
      {RECTS.map(({ id, x, y, c }) => (
        <rect key={id} x={x} y={y} width="1" height="1" fill={c === "X" ? "currentColor" : c === "L" ? "var(--acc)" : "var(--on-dark)"} fillOpacity={c === "H" ? 0.55 : 1} />
      ))}
    </svg>
  );
}
