// A code editor with syntax highlighting (CodeMirror). The text lives in the
// editor, not in React: the parent hears about edits and may replace the text
// from outside (an undo, an agent's edit, the file changing on disk).
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { rust } from "@codemirror/lang-rust";
import { EditorState, Prec } from "@codemirror/state";
import { oneDark } from "@codemirror/theme-one-dark";
import { keymap } from "@codemirror/view";
import { basicSetup, EditorView } from "codemirror";
import { useEffect, useRef } from "react";

const LANGUAGES = {
  typescript: () => javascript({ typescript: true }),
  // No WGSL grammar is published for CodeMirror; Rust's is close (fn, let, struct, ->, // comments).
  wgsl: () => rust(),
};

const look = EditorView.theme({
  "&": { fontSize: "12.5px", backgroundColor: "var(--c-base)" },
  ".cm-scroller": { fontFamily: "var(--mono)", lineHeight: "1.5" },
  ".cm-gutters": { backgroundColor: "var(--c-base)", border: "none" },
  "&.cm-focused": { outline: "1px solid var(--c-select)" },
});

export function CodeField({ value, language, onChange, onApply, readOnly = false }: { value: string; language: keyof typeof LANGUAGES; onChange?: (text: string) => void; onApply?: () => void; readOnly?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const handlers = useRef({ onChange, onApply });
  handlers.current = { onChange, onApply };

  useEffect(() => {
    const view = new EditorView({
      parent: hostRef.current!,
      doc: value,
      extensions: [
        Prec.highest(
          keymap.of([
            {
              key: "Mod-Enter",
              run: () => {
                handlers.current.onApply?.();
                return true;
              },
            },
          ]),
        ),
        basicSetup,
        keymap.of([indentWithTab]),
        LANGUAGES[language](),
        oneDark,
        look,
        EditorView.lineWrapping,
        EditorState.readOnly.of(readOnly),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) handlers.current.onChange?.(update.state.doc.toString());
        }),
      ],
    });
    viewRef.current = view;
    return () => view.destroy();
    // The editor is made once; `value` is followed below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, readOnly]);

  useEffect(() => {
    const view = viewRef.current;
    if (view && view.state.doc.toString() !== value) view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } });
  }, [value]);

  // Keys typed here are the editor's: the canvas must not see them as shortcuts.
  return <div ref={hostRef} className="vn-code__editor" onKeyDown={(event) => event.stopPropagation()} onKeyUp={(event) => event.stopPropagation()} onPointerDown={(event) => event.stopPropagation()} />;
}
