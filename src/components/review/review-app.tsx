"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Brain,
  Bug,
  Check,
  ClipboardCopy,
  Code2,
  FlaskConical,
  Info,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { CodeBlock, PLAYGROUND_LOAD_KEY } from "@/components/code-block";
import { Markdown } from "@/components/markdown";
import { Pip, splitMood, type PipMood } from "@/components/pip";
import { PipOrb } from "@/components/pip-orb";
import { apiErrorMessage, apiUrl } from "@/lib/api";
import { guessCodeLanguage, playgroundBucket } from "@/lib/lang";
import type { CodeLanguage } from "@/lib/highlight";
import { cn } from "@/lib/utils";

type Tab = "review" | "debug";
type Focus = "html" | "css" | "javascript" | "react" | "sql" | "mixed";

const FOCUSES: { id: Focus; label: string }[] = [
  { id: "html", label: "HTML" },
  { id: "css", label: "CSS" },
  { id: "javascript", label: "JavaScript" },
  { id: "react", label: "React" },
  { id: "sql", label: "SQL" },
  { id: "mixed", label: "Mixed" },
];

const AI_DOWN = "Pip can't reach the AI right now. Nothing you pasted was lost — try again in a moment.";

/* --------------------------- analysis parsing --------------------------- */

interface ParsedSection {
  title: string;
  prose: string;
  code: string | null;
  bullets: string[] | null;
}

interface ParsedAnalysis {
  mood: PipMood;
  intro: string;
  sections: ParsedSection[];
  text: string;
}

/**
 * Some AI providers HTML-escape quotes inside fenced code (`&#39;`, `&quot;`).
 * Left as-is, copied snippets and Playground handoffs would contain literal
 * entities instead of valid code. Decode only quote entities so intentional
 * HTML entities in markup (like &lt;) are left untouched.
 */
function decodeAiCode(code: string): string {
  return code
    .replace(/&#0*39;|&#x0*27;|&apos;/gi, "'")
    .replace(/&#0*34;|&#x0*22;|&quot;/gi, '"');
}

function buildSection(title: string, lines: string[]): ParsedSection {
  const raw = lines.join("\n").trim();
  const codeMatch = raw.match(/```[a-zA-Z0-9+#-]*[^\n]*\n([\s\S]*?)```/);
  const code = codeMatch ? decodeAiCode(codeMatch[1].trim()) : null;
  const prose = (codeMatch ? raw.replace(codeMatch[0], "") : raw).trim();
  const bulletLines = prose
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const allBullets =
    bulletLines.length > 0 &&
    bulletLines.every((l) => /^([-*•]|\d+[.)])\s+/.test(l)) === true;
  const bullets = allBullets ? bulletLines.map((l) => l.replace(/^([-*•]|\d+[.)])\s+/, "")) : null;
  return { title, prose, code, bullets };
}

function parseAnalysis(raw: string): ParsedAnalysis {
  const { mood, text } = splitMood(raw);
  const introLines: string[] = [];
  const sections: ParsedSection[] = [];
  let current: { title: string; lines: string[] } | null = null;

  for (const line of text.split("\n")) {
    const heading = line.match(/^#{2,3}\s+(.+?)\s*#*$/);
    if (heading) {
      if (current) sections.push(buildSection(current.title, current.lines));
      current = { title: heading[1].trim(), lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      introLines.push(line);
    }
  }
  if (current) sections.push(buildSection(current.title, current.lines));

  return { mood, intro: introLines.join("\n").trim(), sections, text };
}

function isCodeSection(title: string): boolean {
  return /corrected code|improved version|fixed code|solution/i.test(title);
}

function isPositiveSection(title: string): boolean {
  return /what'?s working|what works|good|strengths/i.test(title);
}

function findFixCode(parsed: ParsedAnalysis): { code: string; language: CodeLanguage } | null {
  const preferred =
    parsed.sections.find((s) => isCodeSection(s.title) && s.code) ??
    parsed.sections.find((s) => s.code);
  if (preferred?.code) {
    return { code: preferred.code, language: guessCodeLanguage(preferred.code) };
  }
  // Fall back to any fenced block in the whole reply (e.g. no headings returned).
  const match = parsed.text.match(/```([a-zA-Z0-9+#-]*)\n([\s\S]*?)```/);
  if (match && match[2].trim()) {
    const code = decodeAiCode(match[2].trim());
    return { code, language: guessCodeLanguage(code) };
  }
  return null;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/* --------------------------- result rendering --------------------------- */

function AnalysisResult({ parsed, kind }: { parsed: ParsedAnalysis; kind: Tab }) {
  const router = useRouter();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fix = findFixCode(parsed);
  const fixBucket = fix ? playgroundBucket(fix.language) : null;
  const canRunFix = Boolean(fix && (fix.language === "html" || fix.language === "css" || fix.language === "js"));

  async function copy(key: string, text: string) {
    const ok = await copyText(text);
    if (!ok) {
      setNotice("Your browser blocked clipboard access. Select the text and copy it manually.");
      return;
    }
    setNotice(null);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1600);
  }

  function openInPlayground() {
    if (!fix || !fixBucket || !canRunFix) return;
    const payload = {
      html: fixBucket === "html" ? fix.code : "",
      css: fixBucket === "css" ? fix.code : "",
      js: fixBucket === "js" ? fix.code : "",
    };
    try {
      sessionStorage.setItem(PLAYGROUND_LOAD_KEY, JSON.stringify(payload));
    } catch {
      /* storage unavailable — playground still opens with its starter */
    }
    router.push("/playground");
  }

  return (
    <>
      <div className="rv-result-head">
        <div className="inline-row" style={{ gap: 8 }}>
          <span className="rv-empty-art" style={{ width: 44, height: 44, borderRadius: 12, background: "var(--butter)" }}>
            <Pip mood={parsed.mood} size={46} />
          </span>
          <div>
            <Badge tone="accent">{kind === "review" ? "AI code review" : "AI debugging session"}</Badge>
            <p className="tool-note" style={{ margin: "3px 0 0" }}>
              <span>Advisory only — not an automated test suite.</span>
            </p>
          </div>
        </div>
        <Button size="sm" variant="ghost" onClick={() => void copy("all", parsed.text)}>
          {copiedKey === "all" ? <Check size={14} aria-hidden /> : <ClipboardCopy size={14} aria-hidden />}
          {copiedKey === "all" ? "Copied" : "Copy reply"}
        </Button>
      </div>

      {notice ? (
        <p className="tool-note" role="status" style={{ margin: 0 }}>
          <Info size={14} aria-hidden />
          <span>{notice}</span>
        </p>
      ) : null}

      {parsed.intro ? <Markdown text={parsed.intro} /> : null}

      {parsed.sections.length === 0 ? (
        <Markdown text={parsed.text} />
      ) : (
        parsed.sections.map((section, i) => {
          const codeBlock = isCodeSection(section.title) && section.code;
          const positive = isPositiveSection(section.title);
          return (
            <section key={`${section.title}-${i}`} aria-label={section.title}>
              <h3 className="rv-section-title">
                {codeBlock ? <Code2 size={14} aria-hidden /> : positive ? <Check size={14} aria-hidden /> : <Info size={14} aria-hidden />}
                {section.title}
              </h3>

              {codeBlock && section.code ? (
                <>
                  <div className="rv-fix-head" style={{ marginTop: 8 }}>
                    <span className="eyebrow" style={{ margin: 0 }}>copy · run · compare</span>
                    <div className="inline-row" style={{ gap: 6 }}>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void copy(`code-${i}`, section.code!)}
                      >
                        {copiedKey === `code-${i}` ? <Check size={14} aria-hidden /> : <ClipboardCopy size={14} aria-hidden />}
                        {copiedKey === `code-${i}` ? "Copied" : "Copy code"}
                      </Button>
                      {canRunFix ? (
                        <Button size="sm" variant="ink" onClick={openInPlayground}>
                          <FlaskConical size={14} aria-hidden />
                          Open in Playground
                        </Button>
                      ) : (
                        <span className="tool-note" style={{ margin: 0 }}>
                          <span>
                            {section.code ? guessCodeLanguage(section.code).toUpperCase() : ""} runs outside the browser playground —
                            copy it into your editor.
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <CodeBlock
                      code={section.code}
                      language={guessCodeLanguage(section.code)}
                      title="Corrected code"
                    />
                  </div>
                  {section.prose ? <Markdown text={section.prose} /> : null}
                </>
              ) : section.bullets && section.bullets.length > 0 ? (
                <ul className={cn("rv-list", !positive && "is-warn")} style={{ marginTop: 8 }}>
                  {section.bullets.map((b, j) => (
                    <li key={j} className={cn(!positive && "is-warn")}>
                      {positive ? <Check size={15} aria-hidden /> : <Info size={15} aria-hidden />}
                      <div style={{ minWidth: 0 }}>
                        <Markdown text={b} />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : section.prose ? (
                <Markdown text={section.prose} />
              ) : (
                <p className="ch-brief-desc" style={{ marginTop: 6 }}>Nothing to add in this section.</p>
              )}
            </section>
          );
        })
      )}

      {fix ? (
        <p className="tool-note" style={{ margin: 0 }}>
          <ShieldCheck size={14} aria-hidden />
          <span>
            Treat AI suggestions as a second opinion: read each change, test it yourself, and keep what you
            understand.
          </span>
        </p>
      ) : null}
    </>
  );
}

/* --------------------------- Reviewer --------------------------- */

function Reviewer() {
  const params = useSearchParams();
  const initialFocus = (() => {
    const f = params.get("focus");
    return FOCUSES.some((x) => x.id === f) ? (f as Focus) : "html";
  })();
  const [code, setCode] = useState("");
  const [focus, setFocus] = useState<Focus>(initialFocus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [raw, setRaw] = useState<string | null>(null);
  const requestRef = useRef(0);

  const parsed = raw ? parseAnalysis(raw) : null;
  const tooShort = code.trim().length < 10;

  async function submit() {
    if (loading || tooShort) return;
    const requestId = ++requestRef.current;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl("/api/ai/review"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, focus }),
      });
      const data = (await res.json().catch(() => ({}))) as { review?: string };
      if (!res.ok || typeof data.review !== "string" || !data.review.trim()) {
        throw new Error(apiErrorMessage(data, "The review didn't come back. Try again in a moment."));
      }
      if (requestId !== requestRef.current) return;
      setRaw(data.review);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      setError(err instanceof Error && err.message && !/fetch|network|load failed/i.test(err.message) ? err.message : AI_DOWN);
    } finally {
      if (requestId === requestRef.current) setLoading(false);
    }
  }

  function clearAll() {
    setCode("");
    setRaw(null);
    setError(null);
  }

  return (
    <div className="rv-layout">
      <div className="rv-form">
        <div>
          <p className="eyebrow" style={{ margin: 0 }}>step 1 · paste your code</p>
          <h2 className="section-title" style={{ fontSize: "clamp(1.7rem, 2.8vw, 2.2rem)", marginTop: 8 }}>
            What should Pip look at?
          </h2>
        </div>

        <div>
          <span className="field-label" id="rv-focus-label" style={{ marginBottom: 6 }}>focus</span>
          <div className="rv-focus" role="group" aria-labelledby="rv-focus-label">
            {FOCUSES.map((f) => (
              <button
                key={f.id}
                type="button"
                className={cn("chip", focus === f.id && "is-active")}
                aria-pressed={focus === f.id}
                onClick={() => setFocus(f.id)}
                disabled={loading}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="editor-box">
          <div className="editor-bar">
            <span className="editor-bar-label">
              <span className="codeblock-dots" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              your-code · {focus}
            </span>
            <span className="editor-hint">{code.trim().length.toLocaleString()} / 12,000 chars</span>
          </div>
          <label htmlFor="review-code" className="sr-only">Your code to review</label>
          <textarea
            id="review-code"
            className="editor-textarea"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            rows={15}
            maxLength={12000}
            placeholder={
              focus === "css"
                ? ".card {\n  display: flex;\n}"
                : focus === "javascript"
                  ? "const total = items.reduce((sum, item) => sum + item.price, 0);"
                  : focus === "react"
                    ? "function Counter() {\n  const [count, setCount] = useState(0);\n  return <button onClick={() => setCount(count + 1)}>{count}</button>;\n}"
                    : focus === "sql"
                      ? "SELECT u.name, COUNT(o.id) AS orders\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id\nGROUP BY u.name;"
                      : "<!DOCTYPE html>\n<html lang=\"en\">\n  …\n</html>"
            }
          />
        </div>

        <div className="rv-actions">
          <Button onClick={() => void submit()} loading={loading} disabled={tooShort}>
            <Brain size={16} aria-hidden />
            {loading ? "Reviewing…" : "Review my code"}
          </Button>
          {raw || code ? (
            <Button variant="ghost" onClick={clearAll} disabled={loading}>
              <RotateCcw size={15} aria-hidden />
              Clear
            </Button>
          ) : null}
          {tooShort && code.length > 0 ? (
            <span className="gloss-count">Paste at least a few lines ({code.trim().length}/10 characters).</span>
          ) : null}
        </div>

        {error ? (
          <div className="rv-error-note" role="alert">
            <TriangleAlert size={16} aria-hidden style={{ flex: "none", marginTop: 2 }} />
            <span style={{ flex: "1 1 auto" }}>{error}</span>
            <Button size="sm" variant="outline" onClick={() => void submit()} disabled={tooShort}>
              Retry
            </Button>
          </div>
        ) : null}

        <p className="tool-note" style={{ margin: 0 }}>
          <ShieldCheck size={14} aria-hidden />
          <span>
            Your code is sent through Tagling&apos;s API to the AI provider to write the review. Tagling doesn&apos;t
            store it, and the reply is advice — never a claim that code &ldquo;passes tests&rdquo;.
          </span>
        </p>
      </div>

      <div className="rv-result" aria-live="polite">
        {loading ? (
          <div className="rv-empty" role="status">
            <div className="rv-empty-art" style={{ background: "var(--card-2)" }}>
              <PipOrb size={84} />
            </div>
            <strong style={{ color: "var(--ink)", fontSize: 16 }}>Pip is reading your code…</strong>
            <span>Structured feedback usually takes 10–30 seconds.</span>
          </div>
        ) : error && !parsed ? (
          <div className="rv-empty" role="alert">
            <div className="rv-empty-art" style={{ background: "var(--butter)" }}>
              <Pip mood="oops" size={102} />
            </div>
            <strong style={{ color: "var(--ink)", fontSize: 16 }}>That review didn&apos;t come back</strong>
            <span>{error}</span>
            <Button size="sm" variant="outline" onClick={() => void submit()} disabled={tooShort}>
              Try again
            </Button>
          </div>
        ) : parsed ? (
          <AnalysisResult parsed={parsed} kind="review" />
        ) : (
          <div className="rv-empty">
            <div className="rv-empty-art">
              <Pip mood="listen" size={104} />
            </div>
            <strong style={{ color: "var(--ink)", fontSize: 16 }}>Your review will land here</strong>
            <span>
              Paste code on the left and pick a focus. You&apos;ll get what&apos;s working, bugs, structure,
              accessibility, performance, and one improved version.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------- Debugger --------------------------- */

function Debugger() {
  const [code, setCode] = useState("");
  const [errorText, setErrorText] = useState("");
  const [expected, setExpected] = useState("");
  const [actual, setActual] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [raw, setRaw] = useState<string | null>(null);
  const requestRef = useRef(0);

  const parsed = raw ? parseAnalysis(raw) : null;
  const tooShort = code.trim().length < 5;

  async function submit() {
    if (loading || tooShort) return;
    const requestId = ++requestRef.current;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl("/api/ai/debug"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          errorMessage: errorText.trim(),
          expected: expected.trim(),
          actual: actual.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { analysis?: string };
      if (!res.ok || typeof data.analysis !== "string" || !data.analysis.trim()) {
        throw new Error(apiErrorMessage(data, "The analysis didn't come back. Try again in a moment."));
      }
      if (requestId !== requestRef.current) return;
      setRaw(data.analysis);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      setError(err instanceof Error && err.message && !/fetch|network|load failed/i.test(err.message) ? err.message : AI_DOWN);
    } finally {
      if (requestId === requestRef.current) setLoading(false);
    }
  }

  return (
    <div className="rv-layout">
      <div className="rv-form">
        <div>
          <p className="eyebrow" style={{ margin: 0 }}>show Pip the smallest broken version</p>
          <h2 className="section-title" style={{ fontSize: "clamp(1.7rem, 2.8vw, 2.2rem)", marginTop: 8 }}>
            What broke?
          </h2>
        </div>

        <div className="editor-box">
          <div className="editor-bar">
            <span className="editor-bar-label">
              <span className="codeblock-dots" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              broken-code
            </span>
            <span className="editor-hint">{code.trim().length.toLocaleString()} / 10,000 chars</span>
          </div>
          <label htmlFor="debug-code" className="sr-only">Broken code</label>
          <textarea
            id="debug-code"
            className="editor-textarea"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            rows={11}
            maxLength={10000}
            placeholder="Paste the smallest snippet that reproduces the problem…"
          />
        </div>

        <div className="field">
          <label htmlFor="debug-error" className="field-label">
            error message <span>optional</span>
          </label>
          <input
            id="debug-error"
            className="input"
            value={errorText}
            onChange={(e) => setErrorText(e.target.value)}
            maxLength={500}
            placeholder="e.g. Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')"
          />
        </div>

        <div className="rv-fields" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))" }}>
          <div className="field">
            <label htmlFor="debug-expected" className="field-label">expected</label>
            <textarea
              id="debug-expected"
              className="textarea"
              style={{ minHeight: 78 }}
              value={expected}
              onChange={(e) => setExpected(e.target.value)}
              maxLength={400}
              rows={3}
              placeholder="What should happen?"
            />
          </div>
          <div className="field">
            <label htmlFor="debug-actual" className="field-label">actual</label>
            <textarea
              id="debug-actual"
              className="textarea"
              style={{ minHeight: 78 }}
              value={actual}
              onChange={(e) => setActual(e.target.value)}
              maxLength={400}
              rows={3}
              placeholder="What happens instead?"
            />
          </div>
        </div>

        <div className="rv-actions">
          <Button onClick={() => void submit()} loading={loading} disabled={tooShort}>
            <Bug size={16} aria-hidden />
            {loading ? "Tracing the bug…" : "Debug with Pip"}
          </Button>
          {raw || code ? (
            <Button
              variant="ghost"
              onClick={() => {
                setRaw(null);
                setError(null);
              }}
              disabled={loading}
            >
              <RotateCcw size={15} aria-hidden />
              Clear result
            </Button>
          ) : null}
          {tooShort && code.length > 0 ? (
            <span className="gloss-count">Add a little more code ({code.trim().length}/5 characters).</span>
          ) : null}
        </div>

        {error ? (
          <div className="rv-error-note" role="alert">
            <TriangleAlert size={16} aria-hidden style={{ flex: "none", marginTop: 2 }} />
            <span style={{ flex: "1 1 auto" }}>{error}</span>
            <Button size="sm" variant="outline" onClick={() => void submit()} disabled={tooShort}>
              Retry
            </Button>
          </div>
        ) : null}

        <p className="tool-note" style={{ margin: 0 }}>
          <ShieldCheck size={14} aria-hidden />
          <span>
            Paste the snippet, the error text, and what you expected. Pip diagnoses the likely cause and shows a
            corrected version you can run in the Playground.
          </span>
        </p>
      </div>

      <div className="rv-result" aria-live="polite">
        {loading ? (
          <div className="rv-empty" role="status">
            <div className="rv-empty-art" style={{ background: "var(--card-2)" }}>
              <PipOrb size={84} />
            </div>
            <strong style={{ color: "var(--ink)", fontSize: 16 }}>Pip is tracing the bug…</strong>
            <span>Reading the code, the error, and the gap between expected and actual.</span>
          </div>
        ) : error && !parsed ? (
          <div className="rv-empty" role="alert">
            <div className="rv-empty-art" style={{ background: "var(--butter)" }}>
              <Pip mood="oops" size={102} />
            </div>
            <strong style={{ color: "var(--ink)", fontSize: 16 }}>That diagnosis didn&apos;t come back</strong>
            <span>{error}</span>
            <Button size="sm" variant="outline" onClick={() => void submit()} disabled={tooShort}>
              Try again
            </Button>
          </div>
        ) : parsed ? (
          <AnalysisResult parsed={parsed} kind="debug" />
        ) : (
          <div className="rv-empty">
            <div className="rv-empty-art" style={{ background: "var(--butter)" }}>
              <Pip mood="think" size={104} />
            </div>
            <strong style={{ color: "var(--ink)", fontSize: 16 }}>A structured diagnosis appears here</strong>
            <span>
              The likely cause, why it happens, a corrected version, what changed, and one habit that prevents
              the same bug next time.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------- Root --------------------------- */

export function ReviewApp() {
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>(params.get("tab") === "debug" ? "debug" : "review");

  return (
    <div>
      <div className="seg-tabs" role="tablist" aria-label="AI review tools">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "review"}
          className={cn("seg-tab", tab === "review" && "is-active")}
          onClick={() => setTab("review")}
        >
          <Brain size={15} aria-hidden />
          Code review
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "debug"}
          className={cn("seg-tab", tab === "debug" && "is-active")}
          onClick={() => setTab("debug")}
        >
          <Bug size={15} aria-hidden />
          Debug my code
        </button>
      </div>

      <p className="tool-note" style={{ marginTop: 14 }}>
        <Info size={15} aria-hidden />
        <span>
          These tools call the AI through Tagling&apos;s backend. Each conversation is processed to write a reply
          and isn&apos;t saved by Tagling.
        </span>
      </p>

      {tab === "review" ? <Reviewer /> : <Debugger />}

      <p className="tool-note" style={{ marginTop: 16 }}>
        <span>
          Prefer deterministic feedback? The <Link href="/challenges" className="text-link">built-in challenges</Link>{" "}
          run real checks against your markup in the browser.
        </span>
      </p>
    </div>
  );
}
