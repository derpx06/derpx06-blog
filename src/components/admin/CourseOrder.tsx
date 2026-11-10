"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminIcon } from "./AdminIcon";

/** Up and down buttons for one row of the courses list. The home page and /learn show courses in this order. */
export function CourseOrder({ slugs, index }: { slugs: string[]; index: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const move = async (by: -1 | 1) => {
    const next = [...slugs];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setBusy(true);
    try {
      const response = await fetch("/api/admin/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slugs: next }),
      });
      if (response.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <span style={{ display: "inline-flex", gap: 4 }}>
      <button
        type="button"
        className="ds-admin-icon is-box"
        disabled={busy || index === 0}
        onClick={() => move(-1)}
        aria-label="Move up"
      >
        <AdminIcon name="up" size={13} />
      </button>
      <button
        type="button"
        className="ds-admin-icon is-box"
        disabled={busy || index === slugs.length - 1}
        onClick={() => move(1)}
        aria-label="Move down"
      >
        <AdminIcon name="down" size={13} />
      </button>
    </span>
  );
}
