import s from "./skeletons.module.scss";

const sk = (extra = "") => `skeleton ${extra}`;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Cards({ n = 6 }: { n?: number }) {
  return (
    <div className={s.grid}>
      {range(n).map((i) => (
        <div key={i} className={`card ${s.cardSk}`}>
          <div className={sk(s.thumb)} />
          <div className={sk(s.line)} style={{ width: "40%" }} />
          <div className={sk(s.lineL)} />
          <div className={sk(s.line)} style={{ width: "75%" }} />
        </div>
      ))}
    </div>
  );
}

function Shell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <main id="main" className="wrap" aria-busy="true" aria-label={label}>
      <div className={s.page}>{children}</div>
    </main>
  );
}

/** Writing / Explainers: big heading + intro + search bar + card grid. */
export function ListingSkeleton() {
  return (
    <Shell label="Loading articles">
      <div className={s.head}>
        <div className={sk(s.badge)} />
        <div className={sk(s.h1)} />
        <div className={sk(s.line)} style={{ width: "min(52ch, 100%)" }} />
        <div className={sk(s.line)} style={{ width: "min(40ch, 80%)" }} />
        <div className={sk(s.search)} />
      </div>
      <Cards />
    </Shell>
  );
}

/** Notes: notebook cards. */
export function NotesSkeleton() {
  return (
    <Shell label="Loading notebooks">
      <div className={s.head}>
        <div className={sk(s.h1)} />
        <div className={sk(s.line)} style={{ width: "min(48ch, 100%)" }} />
      </div>
      <Cards n={3} />
    </Shell>
  );
}

/** One notebook: cover + title, then an ordered lesson list. */
export function CourseSkeleton() {
  return (
    <Shell label="Loading notebook">
      <div className={s.course}>
        <div className={sk(s.cover)} />
        <div className={s.head}>
          <div className={sk(s.h1)} />
          <div className={sk(s.line)} style={{ width: "min(52ch, 100%)" }} />
          <div className={sk(s.btn)} />
        </div>
      </div>
      <div className={s.rows}>
        {range(8).map((i) => (
          <div key={i} className={sk(s.row)} />
        ))}
      </div>
    </Shell>
  );
}

export function AboutSkeleton() {
  return (
    <Shell label="Loading about page">
      <div className={s.about}>
        <div className={sk(s.avatar)} />
        <div className={s.head}>
          <div className={sk(s.h1)} />
          <div className={sk(s.line)} style={{ width: "min(52ch, 100%)" }} />
          <div className={sk(s.line)} style={{ width: "min(44ch, 85%)" }} />
        </div>
      </div>
      <div className={s.cols}>
        {range(2).map((c) => (
          <div key={c} className={s.rows}>
            {range(3).map((i) => (
              <div key={i} className={sk(s.rowTall)} />
            ))}
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function SavedSkeleton() {
  return (
    <div className={s.grid} role="status" aria-busy="true" aria-label="Loading saved pieces">
      {range(3).map((i) => (
        <div key={i} className={`card ${s.cardSk}`}>
          <div className={sk(s.line)} style={{ width: "30%" }} />
          <div className={sk(s.lineL)} />
          <div className={sk(s.line)} style={{ width: "55%" }} />
        </div>
      ))}
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <main id="main" className="wrap" aria-busy="true" aria-label="Loading admin">
      <div className={s.page}>
        <div className={sk(s.h1)} style={{ maxWidth: 320 }} />
        <div className={s.rows} style={{ marginTop: 28 }}>
          {range(7).map((i) => (
            <div key={i} className={sk(s.row)} />
          ))}
        </div>
      </div>
    </main>
  );
}

export function SavedPageSkeleton() {
  return (
    <main id="main" className="wrap" aria-busy="true" aria-label="Loading saved pieces">
      <div className={s.page}>
        <div className={s.head}>
          <div className={sk(s.h1)} style={{ maxWidth: 280 }} />
          <div className={sk(s.line)} style={{ width: "min(40ch, 80%)" }} />
        </div>
        <SavedSkeleton />
      </div>
    </main>
  );
}
