"use client";

import { type CodeBlockEditorDescriptor, type CodeBlockEditorProps, useCodeBlockEditorContext } from "@mdxeditor/editor";
import { useDeferredValue, useState } from "react";
import { Mermaid } from "@/components/site/Mermaid";

/** A ```mermaid fence in the canvas: the diagram as readers see it, with its text editable underneath. */
function MermaidBlockEditor({ code }: CodeBlockEditorProps) {
  const { setCode, parentEditor, lexicalNode } = useCodeBlockEditorContext();
  const [text, setText] = useState(code);
  const shown = useDeferredValue(text); // re-draw after typing pauses, not on every key
  const [editing, setEditing] = useState(!code.trim());

  return (
    <div className="ds-mdxlive">
      <div className="ds-mdxlive-bar" contentEditable={false}>
        <span className="ds-mdxblock-name">Diagram</span>
        <button type="button" className="ds-mdxlive-btn" onClick={() => setEditing((v) => !v)} aria-expanded={editing}>
          {editing ? "Done" : "✎ Edit diagram"}
        </button>
        <button type="button" className="ds-mdxlive-btn ds-mdxlive-danger" onClick={() => parentEditor.update(() => lexicalNode.remove())} aria-label="Remove diagram">
          ✕
        </button>
      </div>
      <Mermaid chart={shown} />
      {editing && (
        <textarea
          className="ds-mdxlive-code"
          value={text}
          spellCheck={false}
          rows={Math.max(4, text.split("\n").length + 1)}
          onChange={(e) => { setText(e.target.value); setCode(e.target.value); }}
          // keep the canvas from treating these keys as edits to the surrounding document
          onKeyDown={(e) => e.stopPropagation()}
          onPaste={(e) => e.stopPropagation()}
          aria-label="Diagram source (mermaid)"
        />
      )}
    </div>
  );
}

export const MERMAID_DESCRIPTOR: CodeBlockEditorDescriptor = {
  priority: 10, // above codeMirrorPlugin's catch-all
  match: (language) => language === "mermaid",
  Editor: MermaidBlockEditor,
};
