import type { CSSProperties } from "react";
import { Pixel, type PixelName } from "./Pixel";
import s from "./sticker.module.scss";

/** A die-cut pixel sticker: the sprite itself gets a white edge, no tile behind it. Tilts, wiggles on hover. Decorative. */
export function Sticker({
  name, size = 44, rotate = 0, tone, className, style, float = false,
}: {
  name: PixelName; size?: number; rotate?: number; tone?: string; className?: string; style?: CSSProperties; float?: boolean;
}) {
  return (
    <span aria-hidden="true" className={`${s.sticker} ${float ? s.float : ""} ${className ?? ""}`} style={{ "--rot": `${rotate}deg`, ...style } as CSSProperties}>
      <Pixel name={name} size={size} tone={tone} die />
    </span>
  );
}
