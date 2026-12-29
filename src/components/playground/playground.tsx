"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bug,
  Check,
  Copy,
  Download,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
  WandSparkles,
} from "lucide-react";
import { highlightCode } from "@/lib/highlight";
import { Button } from "@/components/ui";
import { PLAYGROUND_LOAD_KEY } from "@/components/code-block";
import { cn } from "@/lib/utils";

type Lang = "html" | "css" | "js";
type CodeState = Record<Lang, string>;

interface Starter {
  id: string;
  label: string;
  hint: string;
  code: CodeState;
}

const STARTERS: Starter[] = [
  {
    id: "sandbox",
    label: "Sandbox hello",
    hint: "A small page, some styles, and one click handler",
    code: {
      html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>My sandbox</title>
</head>
<body>
  <main class="hello">
    <h1>Sandbox away</h1>
    <p>Break things freely — nothing here can touch your progress.</p>
    <button id="btn">Click me</button>
  </main>
</body>
</html>`,
      css: `body {
  margin: 0;
  padding: 1.5rem;
  background: #eff2ea;
  color: #0d2420;
  font-family: system-ui, sans-serif;
}
.hello {
  padding: 1.5rem;
  border: 2px solid #0d2420;
  border-radius: 16px;
  background: #fffdf7;
  box-shadow: 5px 5px 0 #0d2420;
}
h1 {
  margin: 0 0 0.4rem;
  font-size: 2.4rem;
  line-height: 0.95;
  text-transform: uppercase;
}
button {
  padding: 0.55rem 1rem;
  border: 2px solid #0d2420;
  border-radius: 10px;
  background: #ff5a36;
  color: #fffdf7;
  font-weight: 700;
  cursor: pointer;
}`,
      js: `const btn = document.getElementById("btn");
btn.addEventListener("click", () => {
  console.log("Button clicked — check the console panel!");
  btn.textContent = "Clicked!";
});`,
    },
  },
  {
    id: "tag-stamp",
    label: "Tag stamp",
    hint: "Big type, one hover, zero dependencies",
    code: {
      html: `<main class="stamp">
  <p class="kicker">you are here</p>
  <h1>&lt;<span>tagling</span>&gt;</h1>
  <p class="sub">A tiny creature living between tags.</p>
</main>`,
      css: `body {
  margin: 0;
  display: grid;
  place-items: center;
  min-height: 100vh;
  background: #0d2420;
  color: #eff2ea;
  font-family: system-ui, sans-serif;
}
.stamp {
  padding: 2rem 2.4rem;
  border: 2px solid #eff2ea;
  border-radius: 18px;
  background: #17332d;
  text-align: center;
  transition: transform 0.2s ease;
}
.stamp:hover {
  transform: rotate(-2deg) translateY(-4px);
}
.kicker {
  margin: 0;
  color: #f5c84c;
  font-family: ui-monospace, monospace;
  font-size: 0.8rem;
}
h1 {
  margin: 0.4rem 0;
  color: #ff5a36;
  font-size: 4rem;
  line-height: 0.9;
  letter-spacing: -0.02em;
}
h1 span {
  color: #a9d5f5;
}
.sub {
  margin: 0;
  color: #c8d2ca;
}`,
      js: `console.log("Stamp rendered at", new Date().toLocaleTimeString());`,
    },
  },
  {
    id: "counter",
    label: "Click counter",
    hint: "State in a variable, DOM updates on click",
    code: {
      html: `<main class="counter">
  <p class="label">clicks so far</p>
  <output id="count">0</output>
  <div class="row">
    <button id="dec" aria-label="Decrease">−</button>
    <button id="inc" aria-label="Increase">+</button>
  </div>
</main>`,
      css: `body {
  margin: 0;
  display: grid;
  place-items: center;
  min-height: 100vh;
  background: #a9d5f5;
  font-family: system-ui, sans-serif;
  color: #0d2420;
}
.counter {
  padding: 1.6rem 2.2rem;
  border: 2px solid #0d2420;
  border-radius: 16px;
  background: #fffdf7;
  box-shadow: 5px 5px 0 #0d2420;
  text-align: center;
}
.label {
  margin: 0;
  font-family: ui-monospace, monospace;
  font-size: 0.8rem;
}
#count {
  display: block;
  font-size: 4rem;
  font-weight: 800;
  line-height: 1;
}
.row {
  display: flex;
  justify-content: center;
  gap: 0.6rem;
  margin-top: 0.8rem;
}
button {
  width: 3rem;
  height: 3rem;
  border: 2px solid #0d2420;
  border-radius: 12px;
  background: #f5c84c;
  color: #0d2420;
  font-size: 1.4rem;
  font-weight: 800;
  cursor: pointer;
}
button:active {
  transform: translate(2px, 2px);
}`,
      js: `let count = 0;
const out = document.getElementById("count");
function render() {
  out.textContent = String(count);
}
document.getElementById("inc").addEventListener("click", () => {
  count += 1;
  render();
});
document.getElementById("dec").addEventListener("click", () => {
  count -= 1;
  render();
});`,
    },
  },
  {
    id: "grid-cards",
    label: "Colour grid",
    hint: "CSS grid with a responsive auto-fit track",
    code: {
      html: `<main class="board">
  <article class="tile a"><span>ink</span></article>
  <article class="tile b"><span>paper</span></article>
  <article class="tile c"><span>vermilion</span></article>
  <article class="tile d"><span>butter</span></article>
  <article class="tile e"><span>sky</span></article>
</main>`,
      css: `body {
  margin: 0;
  padding: 1.5rem;
  background: #eff2ea;
  font-family: system-ui, sans-serif;
  color: #0d2420;
}
.board {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 0.8rem;
}
.tile {
  display: grid;
  place-items: end start;
  min-height: 120px;
  padding: 0.8rem;
  border: 2px solid #0d2420;
  border-radius: 14px;
  box-shadow: 4px 4px 0 #0d2420;
  font-weight: 800;
  text-transform: uppercase;
}
.a { background: #0d2420; color: #eff2ea; }
.b { background: #fffdf7; }
.c { background: #ff5a36; color: #fffdf7; }
.d { background: #f5c84c; }
.e { background: #a9d5f5; }`,
      js: `console.log("Grid uses auto-fit — resize the preview to watch it wrap.");`,
    },
  },
  {
    id: "blank",
    label: "Blank page",
    hint: "Start from nothing",
    code: {
      html: `<!-- Your markup here -->
<main>
  <h1>Start here</h1>
</main>`,
      css: `body {
  font-family: system-ui, sans-serif;
  padding: 1.5rem;
}`,
      js: `// Your script here`,
    },
  },
];

const CONSOLE_HOOK = `<script>
(function () {
  function send(level, args) {
    try {
      parent.postMessage({
        __tagling_console: true,
        level: level,
        text: args.map(function (a) {
          if (typeof a === "object" && a !== null) {
            try { return JSON.stringify(a); } catch (e) { return String(a); }
          }
          return String(a);
        }).join(' ')
      }, '*');
    } catch (e) {}
  }
  ['log', 'warn', 'error', 'info'].forEach(function (level) {
    var orig = console[level];
    console[level] = function () {
      send(level, Array.prototype.slice.call(arguments));
      if (orig) orig.apply(console, arguments);
    };
  });
  window.addEventListener('error', function (e) {
    send('error', [e.message + (e.lineno ? ' (line ' + e.lineno + ')' : '')]);
  });
  window.addEventListener('unhandledrejection', function (e) {
    var reason = e.reason;
    send('error', ['Unhandled promise rejection: ' + (reason && reason.message ? reason.message : String(reason))]);
  });
})();
</script>`;

function buildDocument(html: string, css: string, js: string, withHook: boolean): string {
  const hasFullDoc = /<!doctype|<html[\s>]/i.test(html);
  const styleTag = `<style>\n${css}\n</style>`;
  const hook = withHook ? CONSOLE_HOOK : "";
  const scriptTag = `<script>\n${js}\n</script>`;
  if (hasFullDoc) {
    let out = html;
    if (/<\/head>/i.test(out)) {
      out = out.replace(/<\/head>/i, `${styleTag}\n${hook}\n</head>`);
    } else {
      out = `${styleTag}\n${hook}\n${out}`;
    }
    if (/<\/body>/i.test(out)) {
      out = out.replace(/<\/body>/i, `${scriptTag}\n</body>`);
    } else {
      out = `${out}\n${scriptTag}`;
    }
    return out;
  }
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
${css}
</style>
${hook}
</head>
<body>
${html}
${scriptTag}
</body>
</html>`;
}

interface ConsoleEntry {
  id: number;
  level: "log" | "warn" | "error" | "info" | "system";
  text: string;
}

/** Simple, honest re-indenter for the active editor (not a full parser). */
function basicFormat(code: string, lang: Lang): string {
  const lines = code.split("\n").map((l) => l.trim());
  let depth = 0;
  const out: string[] = [];
  const closePattern = lang === "html" ? /^<\// : /^[})\]]/;
  const openPattern =
    lang === "html"
      ? /<([a-zA-Z][\w-]*)(\s[^>]*)?>$|<([a-zA-Z][\w-]*)(\s[^>]*)?>\s*[^<]*$/
      : /[{([]\s*$/;
  for (const line of lines) {
    if (!line) {
      out.push("");
      continue;
    }
    const closes = closePattern.test(line) || (lang === "html" && /^<\/|^-->/.test(line));
    if (closes) depth = Math.max(0, depth - 1);
    out.push("  ".repeat(depth) + line);
    if (lang === "html") {
      const selfClosing = /\/>$|^<(meta|link|img|br|hr|input|source|track|area|base|col|embed|wbr)\b/i.test(line);
      const openAndClose = /^<([a-zA-Z][\w-]*)[^>]*>.*<\/\1>\s*$/i.test(line) || /^<!/.test(line);
      if (/^<[a-zA-Z!]/.test(line) && !selfClosing && !openAndClose && !closes) depth++;
    } else if (openPattern.test(line) && !closes) {
      depth++;
    }
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
}

function CodeEditor({
  lang,
  value,
  onChange,
  onRun,
}: {
  lang: Lang;
  value: string;
  onChange: (v: string) => void;
  onRun: () => void;
}) {
  const preRef = useRef<HTMLPreElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const highlighted = useMemo(() => highlightCode(value, lang) + "\n", [value, lang]);

  function syncScroll() {
    if (preRef.current && taRef.current) {
      preRef.current.scrollTop = taRef.current.scrollTop;
      preRef.current.scrollLeft = taRef.current.scrollLeft;
    }
  }

  return (
    <div className="pg-editor-wrap">
      <pre ref={preRef} className="pg-editor-pre" aria-hidden="true">
        <code dangerouslySetInnerHTML={{ __html: highlighted }} />
      </pre>
      <textarea
        ref={taRef}
        className="pg-editor-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={syncScroll}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
            e.preventDefault();
            onRun();
          }
        }}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        wrap="off"
        aria-label={`${lang === "js" ? "JavaScript" : lang.toUpperCase()} editor`}
      />
    </div>
  );
}

const TABS: { id: Lang; label: string; dot: string }[] = [
  { id: "html", label: "index.html", dot: "pg-dot-html" },
  { id: "css", label: "styles.css", dot: "pg-dot-css" },
  { id: "js", label: "script.js", dot: "pg-dot-js" },
];

export function Playground() {
  const [starter, setStarter] = useState<CodeState>(STARTERS[0].code);
  const [starterLabel, setStarterLabel] = useState(STARTERS[0].label);
  const [code, setCode] = useState<CodeState>(STARTERS[0].code);
  const [activeTab, setActiveTab] = useState<Lang>("html");
  const [srcDoc, setSrcDoc] = useState<string>(() =>
    buildDocument(STARTERS[0].code.html, STARTERS[0].code.css, STARTERS[0].code.js, true),
  );
  const [entries, setEntries] = useState<ConsoleEntry[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loadedNote, setLoadedNote] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const consoleId = useRef(0);
  const stateRef = useRef(code);
  stateRef.current = code;

  const systemEntry = useCallback((text: string): ConsoleEntry => {
    consoleId.current += 1;
    return { id: consoleId.current, level: "system", text };
  }, []);

  const runWith = useCallback(
    (next: CodeState, note = "Preview reloaded — console output and errors will appear here.") => {
      setEntries([systemEntry(note)]);
      setSrcDoc(buildDocument(next.html, next.css, next.js, true));
    },
    [systemEntry],
  );

  // Load hand-offs from lessons, exercises, glossary examples, and the review bench.
  useEffect(() => {
    let loaded: { html?: string; css?: string; js?: string } | null = null;
    try {
      const raw = sessionStorage.getItem(PLAYGROUND_LOAD_KEY);
      if (raw) {
        sessionStorage.removeItem(PLAYGROUND_LOAD_KEY);
        const parsed = JSON.parse(raw) as Partial<Record<Lang, string>>;
        if (parsed && typeof parsed === "object") {
          loaded = {
            html: typeof parsed.html === "string" ? parsed.html : "",
            css: typeof parsed.css === "string" ? parsed.css : "",
            js: typeof parsed.js === "string" ? parsed.js : "",
          };
        }
      }
    } catch {
      loaded = null;
    }
    if (loaded && (loaded.html || loaded.css || loaded.js)) {
      const next: CodeState = {
        html: loaded.html ?? "",
        css: loaded.css ?? "",
        js: loaded.js ?? "",
      };
      setStarter(next);
      setStarterLabel("Handed-off snippet");
      setCode(next);
      setLoadedNote("Loaded the snippet you sent from another page. Tweak it and press Run to refresh the preview.");
      if (next.html && next.css) setActiveTab("html");
      else if (next.css) setActiveTab("css");
      else if (next.html) setActiveTab("html");
      else setActiveTab("js");
      runWith(next, "Loaded handed-off snippet — output will appear here.");
    } else {
      setEntries([systemEntry("Preview ready — console output and errors from your code will appear here.")]);
    }
  }, [runWith, systemEntry]);

  // Console bridge from the sandboxed iframe.
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return;
      const data = e.data as { __tagling_console?: boolean; level?: string; text?: string } | null;
      if (!data || data.__tagling_console !== true || typeof data.text !== "string") return;
      const level: ConsoleEntry["level"] =
        data.level === "warn" || data.level === "error" || data.level === "info" ? data.level : "log";
      consoleId.current += 1;
      const entry: ConsoleEntry = {
        id: consoleId.current,
        level,
        text: data.text.slice(0, 2000) || "(empty)",
      };
      setEntries((prev) => [...prev.slice(-119), entry]);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Escape closes the expanded preview.
  useEffect(() => {
    if (!expanded) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setExpanded(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [expanded]);

  function update(value: string) {
    setCode((c) => ({ ...c, [activeTab]: value }));
  }

  function run() {
    runWith(stateRef.current);
  }

  function applyStarter(s: Starter) {
    const next = { ...s.code };
    setStarter(next);
    setStarterLabel(s.label);
    setCode(next);
    setLoadedNote(null);
    runWith(next, `Loaded starter: ${s.label}.`);
  }

  function reset() {
    const next = { ...starter };
    setCode(next);
    setLoadedNote(null);
    runWith(next, "Restored the starter content.");
  }

  function formatActive() {
    setCode((c) => ({ ...c, [activeTab]: basicFormat(c[activeTab], activeTab) }));
  }

  async function copyActive() {
    try {
      await navigator.clipboard.writeText(code[activeTab]);
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = code[activeTab];
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      } catch {
        /* clipboard unavailable */
      }
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const doc = buildDocument(code.html, code.css, code.js, false);
    const blob = new Blob([doc], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tagling-playground.html";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const activeLabel = TABS.find((t) => t.id === activeTab)?.label ?? "index.html";
  const errorCount = entries.filter((e) => e.level === "error").length;

  return (
    <>
      <div className="pg-layout">
        {/* ------------------------------ Editor panel ------------------------------ */}
        <section className="pg-panel" aria-label="Code editor">
          <div className="pg-tabs" role="tablist" aria-label="Files">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeTab === t.id}
                className={cn("pg-tab", activeTab === t.id && "is-active")}
                onClick={() => setActiveTab(t.id)}
              >
                <span className={cn("pg-tab-dot", t.dot)} aria-hidden="true" />
                {t.label}
                {code[t.id].trim() && activeTab !== t.id ? (
                  <span className="pg-tab-has" aria-label="has code">●</span>
                ) : null}
              </button>
            ))}
          </div>

          <CodeEditor lang={activeTab} value={code[activeTab]} onChange={update} onRun={run} />

          <div className="pg-toolbar">
            <Button onClick={run} title="Run (Ctrl/⌘ + Enter)">
              <Play size={15} aria-hidden />
              Run
            </Button>
            <Button variant="outline" size="sm" onClick={formatActive} title="Re-indent the active file (basic formatter)">
              <WandSparkles size={14} aria-hidden />
              Format
            </Button>
            <Button variant="outline" size="sm" onClick={() => void copyActive()} title={`Copy ${activeLabel}`}>
              {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button variant="outline" size="sm" onClick={download} title="Download a single HTML file">
              <Download size={14} aria-hidden />
              Download
            </Button>
            <span className="pg-toolbar-spacer" />
            <Button variant="ghost" size="sm" onClick={reset} title={`Restore: ${starterLabel}`}>
              <RotateCcw size={14} aria-hidden />
              Reset
            </Button>
          </div>

          <details className="pg-starters">
            <summary>Load a starter ({STARTERS.length} snippets)</summary>
            <div className="pg-starters-body">
              {STARTERS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={cn("chip", starterLabel === s.label && "is-active")}
                  onClick={() => applyStarter(s)}
                  title={s.hint}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </details>
        </section>

        {/* ------------------------------ Preview + console ------------------------------ */}
        <div className="pg-right">
          <section className={cn("pg-panel", expanded && "is-expanded")} aria-label="Live preview">
            <div className="pg-preview-bar">
              <span className="pg-preview-label">
                <span className="demo-live-dot" aria-hidden="true" />
                iframe · sandbox=&quot;allow-scripts&quot;
              </span>
              <div className="inline-row" style={{ gap: 6 }}>
                {loadedNote ? <span className="gloss-count">{starterLabel}</span> : null}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setExpanded((v) => !v)}
                  aria-pressed={expanded}
                  title={expanded ? "Exit expanded preview (Esc)" : "Expand preview"}
                >
                  {expanded ? <Minimize2 size={14} aria-hidden /> : <Maximize2 size={14} aria-hidden />}
                  {expanded ? "Exit" : "Expand"}
                </Button>
              </div>
            </div>
            <iframe
              ref={iframeRef}
              title="Playground preview"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              className="pg-preview-frame"
            />

            <div className="pg-console-head">
              <span className="inline-row" style={{ gap: 6 }}>
                <Terminal size={14} aria-hidden />
                console
                {errorCount > 0 ? (
                  <span className="badge badge-bad" style={{ fontSize: 10, padding: "0 6px" }}>
                    {errorCount} error{errorCount === 1 ? "" : "s"}
                  </span>
                ) : null}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setEntries([])}
                disabled={entries.length === 0}
                title="Clear console"
              >
                <Trash2 size={13} aria-hidden />
                Clear
              </button>
            </div>
            <ol className="pg-console-body" role="log" aria-live="polite" aria-label="Console output">
              {entries.length === 0 ? (
                <li className="pg-console-empty">Nothing logged yet. Use console.log() in script.js and press Run.</li>
              ) : (
                entries.map((entry) => (
                  <li key={entry.id} className={cn("pg-log", `is-${entry.level}`)}>
                    <span>
                      {entry.level !== "log" && entry.level !== "system" ? (
                        <span className="sr-only">{entry.level}: </span>
                      ) : null}
                      {entry.text}
                    </span>
                  </li>
                ))
              )}
            </ol>
          </section>
        </div>
      </div>

      {loadedNote ? (
        <p className="tool-note" role="status" style={{ marginTop: 14 }}>
          <Check size={14} aria-hidden />
          <span>{loadedNote}</span>
        </p>
      ) : null}

      <div className="pg-links">
        <span>
          The preview runs in a sandboxed iframe: scripts work, but it can&apos;t read this site&apos;s storage,
          cookies, or DOM. Handy ones from lessons, the glossary, and the review bench land here automatically.
        </span>
        <Link href="/review?tab=debug" className="text-link" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <Bug size={14} aria-hidden />
          Stuck? Debug with Pip
        </Link>
        <Link href="/challenges" className="text-link">
          Practice with challenges
        </Link>
      </div>
    </>
  );
}
