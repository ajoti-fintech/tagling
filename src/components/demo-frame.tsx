"use client";

import { useEffect, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";

/** Build a complete sandbox-ready document from lesson demo parts. */
export function buildSrcDoc(html: string, css?: string, js?: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
:root { color-scheme: light; }
body { margin: 0; padding: 16px; font-family: ui-sans-serif, system-ui, sans-serif; color: #13211d; background: #fffdf7; }
${css ?? ""}
</style>
</head>
<body>
${html}
${js ? `<script>\n${js}\n</script>` : ""}
</body>
</html>`;
}

/**
 * Renders untrusted HTML/CSS/JS in a tightly sandboxed iframe:
 * scripts may run, but the frame lives in an opaque origin with no
 * access to the app's storage, cookies, or DOM.
 */
export function DemoFrame({
  html,
  css,
  js,
  height = 200,
  title,
  srcDoc,
  plain,
}: {
  html?: string;
  css?: string;
  js?: string;
  height?: number;
  title: string;
  /** Pre-built srcdoc (used by the playground). */
  srcDoc?: string;
  /** Render the document as-is without adding the demo base styles. */
  plain?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [doc, setDoc] = useState(srcDoc ?? "");

  useEffect(() => {
    if (srcDoc !== undefined) {
      setDoc(srcDoc);
      return;
    }
    if (plain) {
      setDoc(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>${html ?? ""}</body></html>`);
      return;
    }
    setDoc(buildSrcDoc(html ?? "", css, js));
  }, [html, css, js, srcDoc, plain]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [expanded]);

  return (
    <div className={expanded ? "demo-frame is-expanded" : "demo-frame"}>
      <div className="demo-bar">
        <span className="demo-bar-label">
          <span className="demo-live-dot" aria-hidden />
          Live preview
        </span>
        <button
          type="button"
          className="demo-expand"
          onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? "Shrink preview" : "Expand preview"}
          aria-pressed={expanded}
        >
          {expanded ? <Minimize2 size={14} aria-hidden /> : <Maximize2 size={14} aria-hidden />}
          <span>{expanded ? "Shrink" : "Expand"}</span>
        </button>
      </div>
      <iframe
        title={title}
        sandbox="allow-scripts"
        srcDoc={doc}
        style={{ height: expanded ? undefined : height }}
        className="demo-iframe"
      />
    </div>
  );
}
