/** The derpx06 mark: a "d" on an accent tile. Takes its colour from `--acc`, so it follows the theme. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" role="img" aria-label="derpx06" focusable="false">
      <rect width="40" height="40" rx="11" fill="var(--acc, #7c3aed)" />
      <circle cx="17.5" cy="23" r="6.5" fill="none" stroke="#fff" strokeWidth="4.5" />
      <rect x="24" y="8.5" width="4.5" height="23" rx="2.25" fill="#fff" />
    </svg>
  );
}
