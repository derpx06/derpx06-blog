import { AdminIcon, type ICONS } from "./AdminIcon";

/** Status chip with a leading dot: the one status vocabulary used on every admin screen. */
export function StatusBadge({ status }: { status: string }) {
  return <span className={`adm-badge is-${status}`}>{status}</span>;
}

/** An empty state teaches the next step instead of saying "nothing here". */
export function EmptyState({
  icon = "inbox",
  title,
  children,
  actions,
  compact,
}: {
  icon?: keyof typeof ICONS;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`adm-empty${compact ? " is-compact" : ""}`}>
      <span className="adm-empty-icon">
        <AdminIcon name={icon} size={20} />
      </span>
      <b>{title}</b>
      {children && <p>{children}</p>}
      {actions && <div className="adm-actions">{actions}</div>}
    </div>
  );
}
