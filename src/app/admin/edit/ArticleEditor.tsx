"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/slug";
import { splitBlocks } from "@/lib/mdx-blocks";
import { uploadImage } from "@/components/editor/upload";
import { previewArticle } from "./actions";
import { PLACEHOLDER, type EditMeta } from "./types";
import s from "./edit.module.scss";

/* ---------- mapping rendered text back to MDX source ---------- */

type Region = { el: HTMLElement; start: number; end: number; original: string; attr: boolean; code: boolean };

// Text the reader sees but that is not prose in the source (code, maths, widgets) stays read-only here; use "Edit source" for it.
const SKIP = "pre, .katex, svg, script, style, button, input, textarea, select, [data-noedit]";
const escapeRe = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Wraps each rendered text node that can be found (in order) in the source in an editable span. */
function mapRegions(root: HTMLElement, source: string): Region[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  const regions: Region[] = [];
  let cursor = 0;
  for (const node of nodes) {
    const parent = node.parentElement;
    const core = node.data.trim();
    if (!parent || parent.closest(SKIP) || core.length < 2) continue;
    const re = new RegExp(escapeRe(core).replace(/\s+/g, "\\s+"), "g");
    re.lastIndex = cursor;
    const m = re.exec(source);
    // ponytail: in-order text search; a short phrase can match early text, in which case later text just stays read-only.
    if (!m || m.index - cursor > 8000 || source[m.index - 1] === "<") continue;
    cursor = m.index + m[0].length;
    const lead = node.data.slice(0, node.data.length - node.data.trimStart().length);
    const trail = node.data.slice(node.data.trimEnd().length);
    const span = document.createElement("span");
    span.textContent = core;
    span.className = s.region;
    span.contentEditable = "plaintext-only";
    span.dataset.region = String(regions.length);
    node.replaceWith(...[lead && document.createTextNode(lead), span, trail && document.createTextNode(trail)].filter(Boolean) as Node[]);
    regions.push({
      el: span, start: m.index, end: cursor, original: core,
      attr: source[m.index - 1] === '"' && source[cursor] === '"',
      code: !!parent.closest("code"),
    });
  }
  return regions;
}

function escapeText(t: string, r: Region) {
  t = t.replace(/\s*\n\s*/g, " ");
  if (r.code) return t.replace(/`/g, "");
  t = t.replace(/</g, "&lt;").replace(/\{/g, "&#123;").replace(/\}/g, "&#125;");
  return r.attr ? t.replace(/"/g, "&quot;") : t;
}

/** Applies on-page text edits; `map` moves an offset in the old source to the same spot in the new one. */
function applyRegions(source: string, regions: Region[]) {
  const edits = regions
    .filter((r) => r.el.textContent !== r.original)
    .map((r) => ({ start: r.start, end: r.end, text: escapeText(r.el.textContent ?? "", r) }))
    .sort((a, b) => b.start - a.start);
  for (const e of edits) source = source.slice(0, e.start) + e.text + source.slice(e.end);
  const map = (pos: number) => pos + edits.filter((e) => e.end <= pos).reduce((d, e) => d + e.text.length - (e.end - e.start), 0);
  return { source, map };
}

/** Puts `text` in place of source[start, end) as its own block (blank lines around it). Empty text removes the range. */
function joinAt(base: string, start: number, end: number, text: string) {
  const before = base.slice(0, start).trimEnd(), after = base.slice(end).trimStart(), t = text.trim();
  const parts = [before, t, after].filter(Boolean);
  return { source: parts.join("\n\n") + "\n", at: before ? before.length + 2 : 0 };
}

/* ---------- blocks you can add ---------- */

const SNIPPETS: { label: string; hint: string; md: string }[] = [
  { label: "Paragraph", hint: "Plain text", md: "Write something here." },
  { label: "Heading", hint: "New section", md: "## New section" },
  { label: "Sub-heading", hint: "Smaller heading", md: "### Sub-heading" },
  { label: "Bullet list", hint: "Points", md: "- First point\n- Second point" },
  { label: "Numbered list", hint: "Steps", md: "1. First step\n2. Second step" },
  { label: "Quote", hint: "Pull quote", md: "> A sentence worth repeating." },
  { label: "Callout", hint: "<Feedback>", md: '<Feedback variant="info" title="Note">\n  Something the reader should not miss.\n</Feedback>' },
  { label: "Card", hint: "<Card> box", md: '<Card fillWidth direction="column" padding="24" radius="l" border="neutral-alpha-medium" gap="8">\n  <Text variant="label-strong-s">Card title</Text>\n  <Text variant="body-default-m">What goes in the card.</Text>\n</Card>' },
  { label: "Two cards", hint: "<Grid>", md: '<Grid columns="2" s={{ columns: 1 }} gap="16" fillWidth>\n  <Card direction="column" padding="20" radius="l" border="neutral-alpha-medium" gap="8">\n    <Text variant="label-strong-s">Left</Text>\n    <Text variant="body-default-s">First idea.</Text>\n  </Card>\n  <Card direction="column" padding="20" radius="l" border="neutral-alpha-medium" gap="8">\n    <Text variant="label-strong-s">Right</Text>\n    <Text variant="body-default-s">Second idea.</Text>\n  </Card>\n</Grid>' },
  { label: "Table", hint: "Rows & columns", md: "| Column | Column |\n| --- | --- |\n| Cell | Cell |" },
  { label: "Code", hint: "Code block", md: "```python\nprint(\"hello\")\n```" },
  { label: "Maths", hint: "LaTeX", md: "$$\nE = mc^2\n$$" },
  { label: "Divider", hint: "Line", md: "---" },
  { label: "Image", hint: "Upload", md: "" },
  { label: "Any component…", hint: "Write MDX", md: "" },
];

type Modal = { title: string; text: string; base: string; meta: EditMeta; start: number; end: number; insert: boolean; error?: string };
const today = () => new Date().toISOString().slice(0, 10);

export function ArticleEditor({ initialMeta, initialSource, initialPreview, initialError, storage, isNew }: {
  initialMeta: EditMeta; initialSource: string; initialPreview: ReactNode; initialError: string; storage?: "mongodb" | "mdx"; isNew: boolean;
}) {
  const router = useRouter();
  const [meta, setMeta] = useState(initialMeta);
  const [source, setSource] = useState(initialSource);
  const [preview, setPreview] = useState<{ node: ReactNode; key: number }>({ node: initialPreview, key: 0 });
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<"" | "render" | "save" | "upload">("");
  const [msg, setMsg] = useState<{ error?: boolean; text: string }>(initialError ? { error: true, text: initialError } : { text: "" });
  const [panel, setPanel] = useState(isNew);
  const [modal, setModal] = useState<Modal | null>(null);
  const [hover, setHover] = useState<{ i: number; top: number; left: number; width: number } | null>(null);
  const [menu, setMenu] = useState<number | null>(null);
  const [slugTouched, setSlugTouched] = useState(!isNew || !!initialMeta.slug);
  const [savedSlug, setSavedSlug] = useState(isNew ? "" : initialMeta.slug);

  const wrapRef = useRef<HTMLDivElement>(null);
  const regions = useRef<Region[]>([]);
  const blockEnds = useRef<{ start: number; end: number }[]>([]); // per top-level rendered block: its source block
  const focusAt = useRef<number | null>(null);
  const imageRef = useRef<HTMLInputElement>(null);
  const imageAt = useRef(0);

  const root = () => wrapRef.current?.querySelector<HTMLElement>("[data-edit-root]") ?? null;

  /* map rendered DOM to source after every render */
  useLayoutEffect(() => {
    const r = root();
    if (!r) return;
    regions.current = mapRegions(r, source);
    const blocks = splitBlocks(source);
    let last = -1;
    blockEnds.current = Array.from(r.children).map((el) => {
      const ends = regions.current.filter((g) => el.contains(g.el)).map((g) => g.start);
      let idx = ends.length ? blocks.findIndex((b) => b.start <= Math.max(...ends) && Math.max(...ends) < b.end) : -1;
      if (idx < 0) idx = Math.min(last + 1, blocks.length - 1); // no editable text (image, code): assume next block
      last = idx;
      return blocks[idx] ?? { start: source.length, end: source.length };
    });
    for (const key of ["title", "summary"] as const) {
      const el = wrapRef.current?.querySelector<HTMLElement>(`[data-edit="${key}"]`);
      if (!el) continue;
      el.contentEditable = "plaintext-only";
      el.classList.add(s.region);
      if (!meta[key]) el.classList.add(s.placeholder);
    }
    if (focusAt.current !== null) {
      const target = regions.current.find((g) => g.start >= focusAt.current!);
      focusAt.current = null;
      if (target) {
        target.el.focus();
        const range = document.createRange();
        range.selectNodeContents(target.el);
        getSelection()?.removeAllRanges();
        getSelection()?.addRange(range);
        target.el.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview.key]);

  /** Folds on-page text edits (body, title, summary) into source + meta. */
  const fold = useCallback(() => {
    const { source: next, map } = applyRegions(source, regions.current);
    const read = (key: "title" | "summary") => {
      const el = wrapRef.current?.querySelector<HTMLElement>(`[data-edit="${key}"]`);
      if (!el) return meta[key];
      const t = el.textContent?.trim() ?? "";
      return t === PLACEHOLDER[key] ? "" : t;
    };
    return { source: next, map, meta: { ...meta, title: read("title"), summary: read("summary") } };
  }, [source, meta]);

  const rerender = useCallback(async (nextSource: string, nextMeta: EditMeta) => {
    setBusy("render");
    const res = await previewArticle(nextMeta, nextSource).catch((e) => ({ error: e instanceof Error ? e.message : "Preview failed" }));
    setBusy("");
    if ("error" in res) return res.error;
    setSource(nextSource);
    setMeta(nextMeta);
    setPreview((p) => ({ node: res.node, key: p.key + 1 }));
    setHover(null);
    return "";
  }, []);

  /** Replace old-source range [start, end) with text, re-render, and focus what was added. */
  const splice = useCallback(async (start: number, end: number, text: string) => {
    const f = fold();
    const next = joinAt(f.source, f.map(start), f.map(end), text);
    focusAt.current = text.trim() ? next.at : null;
    const error = await rerender(next.source, f.meta);
    if (!error) setDirty(true);
    return error;
  }, [fold, rerender]);

  // Regions are offsets into `source`; folding first keeps them valid, so every structural change goes through fold().
  const blockAt = (i: number) => blockEnds.current[i] ?? { start: source.length, end: source.length };

  const addBelow = async (i: number | "end", snippet: (typeof SNIPPETS)[number]) => {
    setMenu(null);
    const pos = i === "end" ? source.length : blockAt(i).end;
    if (snippet.label === "Image") { imageAt.current = pos; imageRef.current?.click(); return; }
    if (snippet.label === "Any component…") {
      const f = fold();
      setModal({ title: "Add any component", text: '<Feedback variant="success" title="Tip">\n  Write the content here.\n</Feedback>', base: f.source, meta: f.meta, start: f.map(pos), end: f.map(pos), insert: true });
      return;
    }
    const err = await splice(pos, pos, snippet.md);
    if (err) setMsg({ error: true, text: err });
  };

  const editSource = (i: number) => {
    const f = fold();
    const b = blockAt(i);
    const start = f.map(b.start), end = f.map(b.end);
    setModal({ title: "Edit block source", text: f.source.slice(start, end), base: f.source, meta: f.meta, start, end, insert: false });
  };

  // The modal works on the snapshot taken when it opened, so Cancel leaves on-page edits untouched.
  const applyModal = async (remove = false) => {
    if (!modal) return;
    const next = joinAt(modal.base, modal.start, modal.end, remove ? "" : modal.text);
    focusAt.current = remove ? null : next.at;
    const error = await rerender(next.source, modal.meta);
    if (error) return setModal({ ...modal, error });
    setModal(null);
    setDirty(true);
  };

  const onImage = async (file?: File) => {
    if (!file) return;
    setBusy("upload");
    try {
      const url = await uploadImage(file);
      const err = await splice(imageAt.current, imageAt.current, `![${file.name.replace(/\.[^.]+$/, "")}](${url})`);
      if (err) setMsg({ error: true, text: err });
    } catch (e) {
      setMsg({ error: true, text: `${e instanceof Error ? e.message : "Upload failed"}. You can also paste an image URL with “Any component…”: ![alt](https://…)` });
    } finally {
      setBusy("");
      if (imageRef.current) imageRef.current.value = "";
    }
  };

  const save = useCallback(async (publish: boolean) => {
    const f = fold();
    if (!f.meta.title.trim()) { setPanel(true); return setMsg({ error: true, text: "Give the article a title first (click “Untitled article”)." }); }
    if (!f.source.trim()) return setMsg({ error: true, text: "Write something first." });
    setBusy("save");
    try {
      const res = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...f.meta, slug: f.meta.slug || slugify(f.meta.title), content: f.source, publish,
          ...(storage === "mongodb" && { storage }),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Save failed");
      const m = { ...f.meta, slug: data.slug, published: publish };
      await rerender(f.source, m);
      setDirty(false);
      setSlugTouched(true);
      setMsg({ text: `${publish ? (meta.published ? "Updated" : "Published") : "Saved"} · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` });
      if (data.slug !== savedSlug) { setSavedSlug(data.slug); router.replace(`/admin/edit?slug=${data.slug}&section=${m.section}`, { scroll: false }); }
    } catch (e) {
      setMsg({ error: true, text: e instanceof Error ? e.message : "Save failed" });
    } finally {
      setBusy("");
    }
  }, [fold, storage, rerender, meta.published, savedSlug, router]);

  /* typing, Enter, Ctrl+S, leaving with unsaved changes */
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const onInput = (e: Event) => {
      const t = e.target as HTMLElement;
      if (t.dataset.region || t.dataset.edit) setDirty(true);
      if (t.dataset.edit) t.classList.remove(s.placeholder);
      if (t.dataset.edit === "title" && !slugTouched) setMeta((m) => ({ ...m, slug: slugify(t.textContent ?? "") }));
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key !== "Enter" || e.shiftKey || !(t.dataset.region || t.dataset.edit)) return;
      e.preventDefault();
      if (t.dataset.edit) { t.blur(); return; }
      const r = root();
      const top = r && Array.from(r.children).findIndex((c) => c.contains(t));
      if (top !== null && top >= 0) void addBelow(top, SNIPPETS[0]);
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("[data-region],[data-edit]") && t.closest("a")) e.preventDefault(); // edit link text instead of following it
    };
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (t.dataset.edit && t.classList.contains(s.placeholder)) {
        const range = document.createRange();
        range.selectNodeContents(t);
        getSelection()?.removeAllRanges();
        getSelection()?.addRange(range);
      }
    };
    wrap.addEventListener("input", onInput);
    wrap.addEventListener("keydown", onKey);
    wrap.addEventListener("click", onClick, true);
    wrap.addEventListener("focusin", onFocusIn);
    return () => {
      wrap.removeEventListener("input", onInput);
      wrap.removeEventListener("keydown", onKey);
      wrap.removeEventListener("click", onClick, true);
      wrap.removeEventListener("focusin", onFocusIn);
    };
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (!busy) void save(meta.published); }
      if (e.key === "Escape") { setMenu(null); setModal(null); }
    };
    const onLeave = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("beforeunload", onLeave); };
  }, [save, busy, dirty, meta.published]);

  /* hover controls for the block under the pointer */
  const onMove = (e: React.MouseEvent) => {
    if (menu !== null || modal) return;
    const r = root();
    const wrap = wrapRef.current;
    if (!r || !wrap) return;
    let el = e.target as HTMLElement | null;
    while (el && el.parentElement !== r) el = el.parentElement;
    if (!el) return;
    const i = Array.from(r.children).indexOf(el);
    const box = el.getBoundingClientRect(), w = wrap.getBoundingClientRect();
    if (hover?.i !== i) setHover({ i, top: box.top - w.top, left: box.left - w.left, width: box.width });
  };

  const setField = <K extends keyof EditMeta>(k: K, v: EditMeta[K]) => { setMeta((m) => ({ ...m, [k]: v })); setDirty(true); };
  const refreshDetails = async () => { const f = fold(); const err = await rerender(f.source, { ...meta, title: f.meta.title, summary: f.meta.summary }); if (err) setMsg({ error: true, text: err }); };

  const empty = !source.trim();
  const status = busy === "save" ? "Saving…" : busy === "render" ? "Updating preview…" : busy === "upload" ? "Uploading…" : msg.text || (dirty ? "Unsaved changes" : meta.published ? "Published" : "Draft");

  return (
    <div className={s.page}>
      <div ref={wrapRef} className={s.canvas} onMouseMove={onMove} onMouseLeave={() => menu === null && setHover(null)}>
        <div key={preview.key}>{preview.node}</div>

        {hover && !modal && (
          <div className={s.blockBar} style={{ top: hover.top, left: hover.left + hover.width }} data-noedit>
            <button type="button" title="Add a block below" onClick={() => setMenu(menu === hover.i ? null : hover.i)}>＋</button>
            <button type="button" title="Edit this block's source" onClick={() => editSource(hover.i)}>&lt;/&gt;</button>
          </div>
        )}
        {menu !== null && hover && (
          <div className={s.menu} style={{ top: hover.top + 34, left: Math.max(8, hover.left + hover.width - 260) }} role="menu" data-noedit>
            {SNIPPETS.map((sn) => (
              <button key={sn.label} type="button" role="menuitem" onClick={() => addBelow(menu, sn)}>
                <b>{sn.label}</b><span>{sn.hint}</span>
              </button>
            ))}
          </div>
        )}
        {empty && (
          <div className={s.start}>
            <button type="button" className="btn btnPrimary" onClick={() => addBelow("end", SNIPPETS[0])}>Start writing</button>
          </div>
        )}
      </div>

      <input ref={imageRef} type="file" accept="image/*" hidden onChange={(e) => onImage(e.target.files?.[0])} />

      <div className={s.bar} role="toolbar" aria-label="Editor">
        <Link href="/admin" className={s.barLink}>← Dashboard</Link>
        <span className={`${s.status} ${msg.error ? s.error : ""}`} role="status" aria-live="polite" title={msg.text}>{status}</span>
        <button type="button" className="btn btnGhost btnSm" onClick={() => setPanel((v) => !v)} aria-expanded={panel}>Details</button>
        {meta.published && savedSlug && <a href={meta.href ?? `/${meta.section}/${savedSlug}`} target="_blank" rel="noopener" className="btn btnGhost btnSm">View live</a>}
        {meta.published ? (
          <button type="button" className="btn btnPrimary btnSm" disabled={!!busy} onClick={() => save(true)}>Update live</button>
        ) : (
          <>
            <button type="button" className="btn btnGhost btnSm" disabled={!!busy} onClick={() => save(false)}>Save draft</button>
            <button type="button" className="btn btnPrimary btnSm" disabled={!!busy} onClick={() => save(true)}>Publish</button>
          </>
        )}
      </div>

      {panel && (
        <aside className={s.panel} aria-label="Article details">
          <div className={s.panelHead}><b>Details</b><button type="button" onClick={() => { setPanel(false); void refreshDetails(); }} aria-label="Close details">×</button></div>
          <p className={s.help}>Title and summary are edited on the page itself. Click them.</p>
          <label className={s.field}>Slug
            <input value={meta.slug} onChange={(e) => { setSlugTouched(true); setField("slug", e.target.value); }} onBlur={() => setField("slug", slugify(meta.slug))} placeholder="auto-from-title" className={s.mono} readOnly={!!savedSlug || meta.section === "learn"} title={savedSlug ? "Fixed after the first save so links keep working" : undefined} />
          </label>
          <div className={s.two}>
            <label className={s.field}>Section
              <select value={meta.section} onChange={(e) => setField("section", e.target.value as EditMeta["section"])} disabled={!!savedSlug || meta.section === "learn"}>
                <option value="blog">Writing</option>
                <option value="explainers">Explainers</option>
                {meta.section === "learn" && <option value="learn">Notes</option>}
              </select>
            </label>
            <label className={s.field}>Date
              <input type="date" value={meta.publishedAt || today()} onChange={(e) => setField("publishedAt", e.target.value)} />
            </label>
          </div>
          <label className={s.field}>Tag
            <input value={meta.tag} onChange={(e) => setField("tag", e.target.value)} placeholder="LLM Systems" />
          </label>
          <label className={s.field}>Topics <small>comma separated</small>
            <input value={meta.topics.join(", ")} onChange={(e) => setField("topics", e.target.value.split(",").map((t) => t.trimStart()))} onBlur={() => setField("topics", meta.topics.map((t) => t.trim()).filter(Boolean))} placeholder="Transformers, Inference" />
          </label>
          <div className={s.field}>Cover image
            <div className={s.row}>
              <input value={meta.image} onChange={(e) => setField("image", e.target.value)} placeholder="/images/… or https://" className={s.mono} aria-label="Cover image URL" />
              <label className="btn btnGhost btnSm">
                {busy === "upload" ? "…" : "Upload"}
                <input type="file" accept="image/*" hidden onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setBusy("upload");
                  try { setField("image", await uploadImage(file)); } catch (err) { setMsg({ error: true, text: err instanceof Error ? err.message : "Upload failed" }); } finally { setBusy(""); }
                }} />
              </label>
            </div>
          </div>
          <div className={s.field}>Sources <small>listed at the end</small>
            {meta.sources.map((src, i) => {
              const set = (patch: Partial<typeof src>) => setField("sources", meta.sources.map((x, j) => (j === i ? { ...x, ...patch } : x)));
              return (
                <div key={i} className={s.source}>
                  <div className={s.row}>
                    <input value={src.title} placeholder="Title" aria-label={`Source ${i + 1} title`} onChange={(e) => set({ title: e.target.value })}
                      onPaste={(e) => { const t = e.clipboardData.getData("text").trim(); if (/^https?:\/\/\S+$/.test(t) && !src.url) { e.preventDefault(); set({ url: t }); } }} />
                    <button type="button" className={s.x} aria-label={`Remove source ${i + 1}`} onClick={() => setField("sources", meta.sources.filter((_, j) => j !== i))}>×</button>
                  </div>
                  <input value={src.url} placeholder="https://…" className={s.mono} aria-label={`Source ${i + 1} URL`} onChange={(e) => set({ url: e.target.value })} />
                  <div className={s.two}>
                    <input value={src.authors ?? ""} placeholder="Authors" aria-label={`Source ${i + 1} authors`} onChange={(e) => set({ authors: e.target.value })} />
                    <input value={src.year ?? ""} placeholder="Year" aria-label={`Source ${i + 1} year`} onChange={(e) => set({ year: e.target.value })} />
                  </div>
                </div>
              );
            })}
            <button type="button" className="btn btnGhost btnSm" onClick={() => setField("sources", [...meta.sources, { title: "", url: "" }])}>+ Add source</button>
          </div>
          <button type="button" className="btn btnPrimary btnSm" onClick={refreshDetails} disabled={!!busy}>Show changes on the page</button>
        </aside>
      )}

      {modal && (
        <div className={s.overlay} role="dialog" aria-modal="true" aria-label={modal.title} onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className={s.dialog}>
            <b>{modal.title}</b>
            <p className={s.help}>Markdown and components like <code>&lt;Card&gt;</code>, <code>&lt;Feedback&gt;</code>, <code>&lt;Grid&gt;</code> work here. The page updates when you apply.</p>
            <textarea className={s.code} value={modal.text} onChange={(e) => setModal({ ...modal, text: e.target.value, error: undefined })} spellCheck={false} autoFocus />
            {modal.error && <p className={s.error}>{modal.error}</p>}
            <div className={s.row}>
              <button type="button" className="btn btnPrimary btnSm" disabled={busy === "render"} onClick={() => applyModal()}>{busy === "render" ? "Rendering…" : modal.insert ? "Add" : "Apply"}</button>
              {!modal.insert && <button type="button" className={`btn btnGhost btnSm ${s.danger}`} disabled={busy === "render"} onClick={() => applyModal(true)}>Delete block</button>}
              <button type="button" className="btn btnGhost btnSm" onClick={() => setModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
