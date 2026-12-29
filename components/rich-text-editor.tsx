"use client";

import "quill/dist/quill.snow.css";
import { useEffect, useRef } from "react";

const TOOLBAR = [
  [{ header: [1, 2, false] }, { font: [] }],
  ["bold", "italic", "underline", "strike"],
  ["blockquote", "code-block"],
  [{ align: [] }, { list: "ordered" }, { list: "bullet" }, { list: "check" }],
  ["link", { color: [] }, { background: [] }, "clean"],
];

/** Quill bound to a hidden input. The saved HTML is only rewritten once the user edits it. */
export function RichTextEditor({ name, defaultValue = "", label }: { name: string; defaultValue?: string; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const root = host.current!;
    let cancelled = false;

    // Quill touches `document` on import, so it can only load in the browser.
    import("quill").then(({ default: Quill }) => {
      if (cancelled) return;
      const quill = new Quill(root.appendChild(document.createElement("div")), {
        theme: "snow",
        placeholder: "Add details (optional)",
        modules: { toolbar: TOOLBAR },
      });
      quill.root.setAttribute("role", "textbox");
      quill.root.setAttribute("aria-multiline", "true");
      quill.root.setAttribute("aria-label", label);
      quill.setContents(quill.clipboard.convert({ html: defaultValue }), "silent");
      quill.history.clear();
      quill.on("text-change", () => {
        input.current!.value = quill.root.innerHTML;
      });
    });

    return () => {
      cancelled = true;
      root.replaceChildren();
    };
  }, [defaultValue, label]);

  return (
    <div className="task-editor min-h-[15rem]">
      <div ref={host} />
      <input ref={input} type="hidden" name={name} defaultValue={defaultValue} />
    </div>
  );
}
