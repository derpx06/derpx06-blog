import { Sticker } from "@/components/site/Sticker";
import type { PixelName } from "@/components/site/Pixel";
import { AdminIcon, type ICONS } from "./AdminIcon";

/** Status chip with a leading dot: the one status vocabulary used on every admin screen. */
export function StatusBadge({ status }: { status: string }) {
  return <span className={`adm-badge is-${status}`}>{status}</span>;
}

/** An empty state teaches the next step instead of saying "nothing here". */
export function EmptyState({
  icon = "inbox",
  sticker,
  title,
  children,
  actions,
  compact,
}: {
  icon?: keyof typeof ICONS;
  sticker?: PixelName;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`adm-empty${compact ? " is-compact" : ""}`}>
      {sticker ? (
        <Sticker name={sticker} size={44} rotate={-6} tone="amber" />
      ) : (
        <span className="adm-empty-icon">
          <AdminIcon name={icon} size={20} />
        </span>
      )}
      <b>{title}</b>
      {children && <p>{children}</p>}
      {actions && <div className="adm-actions">{actions}</div>}
    </div>
  );
}
