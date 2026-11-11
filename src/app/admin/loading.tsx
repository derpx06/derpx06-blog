/** Shown while any admin page streams in: the shell stays, the content area holds its shape. */
export default function AdminLoading() {
  return (
    <div role="status" aria-label="Loading">
      <div className="skeleton" style={{ width: 220, height: 32, marginBottom: 12 }} />
      <div className="skeleton" style={{ width: 360, maxWidth: "100%", height: 16, marginBottom: 32 }} />
      <div className="adm-card">
        {["a", "b", "c", "d", "e", "f", "g"].map((id) => (
          <div key={id} className="adm-skel-row">
            <div className="skeleton" style={{ flex: 1, height: 14 }} />
            <div className="skeleton" style={{ width: 72, height: 22, borderRadius: 999 }} />
            <div className="skeleton" style={{ width: 80, height: 14 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
