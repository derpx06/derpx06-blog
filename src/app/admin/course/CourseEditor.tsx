"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { slugify } from "@/lib/slug";
import s from "./course.module.scss";

type Lesson = { title: string; slug: string; postSlugs: string[] };
type Topic = { title: string; links: Lesson[] };
type CourseForm = { slug: string; title: string; description: string; topics: Topic[] };

function move<T>(list: T[], i: number, by: number): T[] {
  const j = i + by;
  if (j < 0 || j >= list.length) return list;
  const out = [...list];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

export function CourseEditor({ initial, status, taken, builtIn, mongo }: {
  initial: CourseForm; status: Record<string, "published" | "draft">; taken: string[]; builtIn: boolean; mongo: boolean;
}) {
  const router = useRouter();
  const [c, setC] = useState(initial);
  const [savedSlug, setSavedSlug] = useState(initial.slug);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ text: "", error: false });
  const [adding, setAdding] = useState<Record<number, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const update = (fn: (c: CourseForm) => CourseForm) => { setC(fn); setDirty(true); };
  const setTopic = (ti: number, fn: (t: Topic) => Topic) => update((c) => ({ ...c, topics: c.topics.map((t, i) => (i === ti ? fn(t) : t)) }));

  const save = useCallback(async (): Promise<string | null> => {
    if (!c.title.trim()) { setMsg({ error: true, text: "Give the course a title first." }); return null; }
    setBusy(true);
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...c, slug: savedSlug || slugify(c.title), isNew: !savedSlug }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Save failed");
      setDirty(false);
      setMsg({ text: `Saved · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`, error: false });
      if (data.slug !== savedSlug) { setSavedSlug(data.slug); router.replace(`/admin/course?slug=${data.slug}`, { scroll: false }); }
      return data.slug;
    } catch (e) {
      setMsg({ error: true, text: e instanceof Error ? e.message : "Save failed" });
      return null;
    } finally {
      setBusy(false);
    }
  }, [c, savedSlug, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); void save(); } };
    const onLeave = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("beforeunload", onLeave); };
  }, [save, dirty]);

  function addLesson(ti: number) {
    const title = (adding[ti] ?? "").trim();
    if (!title) return;
    const slug = slugify(title);
    if (!slug) return;
    if (c.topics.some((t) => t.links.some((l) => l.slug === slug))) return setMsg({ error: true, text: `This course already has a lesson called “${title}”.` });
    // content is keyed by slug across all courses; prefix with the course when another course already owns it
    const post = taken.includes(slug) ? `${savedSlug || slugify(c.title)}-${slug}` : slug;
    setTopic(ti, (t) => ({ ...t, links: [...t.links, { title, slug, postSlugs: [post] }] }));
    setAdding((a) => ({ ...a, [ti]: "" }));
  }

  // lesson content opens in the page editor; unsaved outline changes are saved first so the lesson exists
  async function openLesson(l: Lesson) {
    const slug = dirty || !savedSlug ? await save() : savedSlug;
    if (slug) router.push(`/admin/edit?section=learn&lesson=${slug}/${l.slug}`);
  }

  async function remove() {
    setBusy(true);
    const res = await fetch(`/api/courses?slug=${savedSlug}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) return setMsg({ error: true, text: (await res.json().catch(() => ({}))).message || "Delete failed" });
    if (builtIn) location.reload();
    else router.push("/admin");
  }

  let n = 0;
  return (
    <div className={`wrap ${s.page}`}>
      <div className={s.bar}>
        <Link href="/admin" className={s.barLink}>← Dashboard</Link>
        <span className={`${s.msg} ${msg.error ? s.error : ""}`} role="status" aria-live="polite">{msg.text || (dirty ? "Unsaved changes" : "")}</span>
        {savedSlug && <a href={`/learn/${savedSlug}`} target="_blank" rel="noopener" className="btn btnGhost btnSm">View course</a>}
        <button type="button" className="btn btnPrimary btnSm" onClick={() => void save()} disabled={busy || !mongo}>{busy ? "Saving…" : savedSlug ? "Save" : "Create course"}</button>
      </div>

      {!mongo && <p className={s.warn}>Course editing needs MongoDB. Set <code>USE_MONGODB=true</code>.</p>}

      <span className="eyebrow">{savedSlug ? `Course · /learn/${savedSlug}` : "New course"}</span>
      <input className={s.title} value={c.title} onChange={(e) => update((c) => ({ ...c, title: e.target.value }))} placeholder="Course title" aria-label="Course title" />
      <textarea className={s.desc} value={c.description} rows={2} onChange={(e) => update((c) => ({ ...c, description: e.target.value }))} placeholder="One or two lines on what this course covers." aria-label="Course description" />

      <ol className={s.parts}>
        {c.topics.map((t, ti) => (
          <li key={ti} className={`card ${s.part}`}>
            <div className={s.partHead}>
              <span className={s.partNo}>Part {ti + 1}</span>
              <input className={s.partTitle} value={t.title} onChange={(e) => setTopic(ti, (t) => ({ ...t, title: e.target.value }))} placeholder="Section name" aria-label={`Part ${ti + 1} name`} />
              <span className={s.tools}>
                <button type="button" onClick={() => update((c) => ({ ...c, topics: move(c.topics, ti, -1) }))} disabled={ti === 0} aria-label="Move section up">↑</button>
                <button type="button" onClick={() => update((c) => ({ ...c, topics: move(c.topics, ti, 1) }))} disabled={ti === c.topics.length - 1} aria-label="Move section down">↓</button>
                <button type="button" onClick={() => { if (!t.links.length || confirm(`Remove “${t.title}” and its ${t.links.length} lesson(s) from the course? Their content stays in the dashboard.`)) update((c) => ({ ...c, topics: c.topics.filter((_, i) => i !== ti) })); }} aria-label="Remove section">✕</button>
              </span>
            </div>
            <ul className={s.lessons}>
              {t.links.map((l, li) => {
                const st = status[l.postSlugs[0]];
                return (
                  <li key={l.slug} className={s.lesson}>
                    <span className={s.lessonNo}>{String(++n).padStart(2, "0")}</span>
                    <input value={l.title} onChange={(e) => setTopic(ti, (t) => ({ ...t, links: t.links.map((x, i) => (i === li ? { ...x, title: e.target.value } : x)) }))} aria-label="Lesson title" />
                    <span className={`${s.pill} ${st === "published" ? s.live : st ? "" : s.empty}`}>{st === "published" ? "Live" : st ? "Draft" : "Not written"}</span>
                    <button type="button" className="btn btnGhost btnSm" onClick={() => void openLesson(l)} disabled={busy || !mongo}>{st ? "Edit" : "Write"}</button>
                    <span className={s.tools}>
                      <button type="button" onClick={() => setTopic(ti, (t) => ({ ...t, links: move(t.links, li, -1) }))} disabled={li === 0} aria-label="Move lesson up">↑</button>
                      <button type="button" onClick={() => setTopic(ti, (t) => ({ ...t, links: move(t.links, li, 1) }))} disabled={li === t.links.length - 1} aria-label="Move lesson down">↓</button>
                      <button type="button" onClick={() => setTopic(ti, (t) => ({ ...t, links: t.links.filter((_, i) => i !== li) }))} aria-label="Remove lesson">✕</button>
                    </span>
                  </li>
                );
              })}
            </ul>
            <form className={s.add} onSubmit={(e) => { e.preventDefault(); addLesson(ti); }}>
              <input value={adding[ti] ?? ""} onChange={(e) => setAdding((a) => ({ ...a, [ti]: e.target.value }))} placeholder="New lesson title" aria-label={`New lesson in part ${ti + 1}`} />
              <button type="submit" className="btn btnGhost btnSm">+ Add lesson</button>
            </form>
          </li>
        ))}
      </ol>
      <button type="button" className={`btn btnGhost ${s.addPart}`} onClick={() => update((c) => ({ ...c, topics: [...c.topics, { title: `Part ${c.topics.length + 1}`, links: [] }] }))}>+ Add section</button>

      {savedSlug && mongo && (
        <div className={s.danger}>
          {confirmDelete ? (
            <>
              <span>{builtIn ? "Throw away your changes and restore the original outline?" : "Delete this course? Lesson content stays in the dashboard."}</span>
              <button type="button" className={`btn btnSm ${s.dangerBtn}`} onClick={() => void remove()} disabled={busy}>{builtIn ? "Reset" : "Delete"}</button>
              <button type="button" className="btn btnGhost btnSm" onClick={() => setConfirmDelete(false)}>Cancel</button>
            </>
          ) : (
            <button type="button" className="btn btnGhost btnSm" onClick={() => setConfirmDelete(true)}>{builtIn ? "Reset to original" : "Delete course"}</button>
          )}
        </div>
      )}
    </div>
  );
}
