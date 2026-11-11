/** The derpx06 mark: the yellow pixel face, same as the favicon. Pixelated scaling keeps the edges crisp. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    // biome-ignore lint/performance/noImgElement: tiny pixel-art mark that must stay unfiltered
    <img src="/icon.png" alt="derpx06" width={size} height={size} className={className} style={{ imageRendering: "pixelated" }} />
  );
}
