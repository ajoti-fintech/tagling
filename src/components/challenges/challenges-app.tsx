"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bot,
  Check,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  FlaskConical,
  Lightbulb,
  Play,
  RefreshCw,
  Sparkles,
  TriangleAlert,
  Wand2,
  X,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, type BadgeTone } from "@/components/ui";
import { CodeBlock } from "@/components/code-block";
import { Markdown } from "@/components/markdown";
import { DemoFrame } from "@/components/demo-frame";
import { Pip, splitMood } from "@/components/pip";
import {
  builtinChallenges,
  runChecks,
  type BuiltinChallenge,
  type ChallengeDifficulty,
} from "@/lib/challenges/builtin";
import { apiErrorMessage, apiUrl } from "@/lib/api";
import { guessCodeLanguage } from "@/lib/lang";
import { recordChallengeAttempt, useLearner } from "@/lib/state/learner";
import type { CodeLanguage } from "@/lib/highlight";
import { cn } from "@/lib/utils";

const DIFF_TONE: Record<ChallengeDifficulty, BadgeTone> = {
  beginner: "good",
  intermediate: "warn",
  advanced: "bad",
  expert: "accent",
};

const DIFFICULTIES: ChallengeDifficulty[] = ["beginner", "intermediate", "advanced", "expert"];

/** Topics accepted by POST /api/ai/challenge on the Tagling server. */
const AI_TOPICS: { id: string; label: string }[] = [
  { id: "basics", label: "HTML basics" },
  { id: "structure", label: "Document structure" },
  { id: "semantics", label: "Semantic HTML" },
  { id: "content", label: "Content & media" },
  { id: "forms", label: "Forms" },
  { id: "tables", label: "Tables" },
  { id: "accessibility", label: "Accessibility" },
  { id: "media", label: "Media" },
  { id: "modern", label: "Modern HTML" },
  { id: "dialog-popover", label: "Dialog & Popover" },
  { id: "web-components", label: "Web Components" },
  { id: "shadow-dom", label: "Shadow DOM" },
  { id: "css-layout", label: "CSS layout" },
  { id: "responsive-css", label: "Responsive CSS" },
  { id: "javascript", label: "JavaScript core" },
  { id: "dom-scripting", label: "DOM scripting" },
  { id: "async-fetch", label: "Async & fetch" },
  { id: "react-components", label: "React components" },
  { id: "react-state", label: "React state" },
  { id: "node-express", label: "Node & Express" },
  { id: "rest-api", label: "REST APIs" },
  { id: "sql-queries", label: "SQL queries" },
  { id: "postgres-schema", label: "Postgres schema" },
  { id: "deployment", label: "Deployment" },
];

const CAPITALIZE = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const isFullDocument = (code: string) => /<!doctype|<html[\s>]/i.test(code);

interface AIChallenge {
  title: string;
  objective: string;
  requirements: string[];
  starterCode: string;
  expectedOutcome: string;
  hints: string[];
  solution: string;
  explanation: string;
  relatedTopic: string;
}

/* ============================ Preview ============================ */

function previewKind(code: string, source: "builtin" | "ai"): "doc" | "html" | "css" | "js" | "none" {
  if (isFullDocument(code) || /<\/?[a-z][\w-]*[\s>]/i.test(code)) return isFullDocument(code) ? "doc" : "html";
  if (source === "builtin") return "html";
  const lang = guessCodeLanguage(code);
  if (lang === "css") return "css";
  if (lang === "js") return "js";
  return "none";
}

function PreviewPane({ code, source, previewKey }: { code: string; source: "builtin" | "ai"; previewKey: number }) {
  const kind = previewKind(code, source);

  if (kind === "none") {
    return (
      <p className="tool-note" style={{ margin: 0 }}>
        <TriangleAlert size={15} aria-hidden />
        <span>
          This challenge isn&apos;t HTML, CSS, or browser JavaScript, so it can&apos;t be executed in the preview.
          Check it against the requirements yourself.
        </span>
      </p>
    );
  }

  if (kind === "doc") {
    return <DemoFrame key={previewKey} srcDoc={code} height={260} title="Challenge preview" />;
  }
  if (kind === "css") {
    const srcDoc = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>body{font-family:ui-sans-serif,system-ui,sans-serif;padding:16px;line-height:1.5;color:#13211d;background:#fffdf7}${code}</style></head><body><main class="card"><h1 class="title">Sample heading</h1><p class="text">A paragraph to style, plus a <a href="#">link</a>.</p><button class="btn">Click me</button></main></body></html>`;
    return <DemoFrame key={previewKey} srcDoc={srcDoc} height={260} title="Challenge preview" />;
  }
  if (kind === "js") {
    const srcDoc = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>body{font-family:ui-sans-serif,system-ui,sans-serif;padding:16px;line-height:1.5;color:#13211d;background:#fffdf7}</style></head><body><pre id="out" style="white-space:pre-wrap"></pre><script>(function(){var out=document.getElementById('out');function write(t){out.textContent+=t+'\\n';}['log','info','warn','error'].forEach(function(k){var orig=console[k];console[k]=function(){write(Array.prototype.map.call(arguments,String).join(' '));try{orig.apply(console,arguments);}catch(e){}};});try{${"\n"}${code}\n}catch(e){write('Uncaught '+(e&&e.name?e.name+': ':'')+(e&&e.message?e.message:String(e)));}})();</script></body></html>`;
    return <DemoFrame key={previewKey} srcDoc={srcDoc} height={260} title="Challenge preview" />;
  }
  return <DemoFrame key={previewKey} html={code} height={260} title="Challenge preview" />;
}

/* ============================ Workspace ============================ */

function Workspace({
  id,
  title,
  objective,
  requirements,
  starterCode,
  expectedOutcome,
  hints,
  solution,
  checks,
  difficulty,
  source,
  explanation,
}: {
  id: string;
  title: string;
  objective: string;
  requirements: string[];
  starterCode: string;
  expectedOutcome: string;
  hints: string[];
  solution: string;
  checks?: BuiltinChallenge["checks"];
  difficulty: string;
  source: "builtin" | "ai";
  explanation?: string;
}) {
  const learner = useLearner();
  const [code, setCode] = useState(starterCode);
  const [hintCount, setHintCount] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [checkState, setCheckState] = useState<{ passed: boolean; results: { description: string; passed: boolean }[] } | null>(null);
  const [selfConfirmed, setSelfConfirmed] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [aiHint, setAiHint] = useState<{ mood: ReturnType<typeof splitMood>["mood"]; text: string } | null>(null);
  const [aiHintLoading, setAiHintLoading] = useState(false);
  const [aiHintError, setAiHintError] = useState<string | null>(null);
  const hintRequestId = useRef(0);

  const entry = learner.challengeHistory[id];
  const alreadyPassed = entry?.passed ?? false;

  const solutionLanguage: CodeLanguage = source === "ai" ? guessCodeLanguage(solution) : "html";
  const editorLanguage = source === "ai" ? guessCodeLanguage(code) : "html";
  const editorFile =
    editorLanguage === "css"
      ? "styles.css"
      : editorLanguage === "js"
        ? "script.js"
        : editorLanguage === "sql"
          ? "query.sql"
          : editorLanguage === "jsx"
            ? "App.jsx"
            : "index.html";

  function recordAttempt(passed: boolean) {
    recordChallengeAttempt(id, title, difficulty, source, passed);
  }

  function run() {
    setHasRun(true);
    setPreviewKey((k) => k + 1);
    if (!checks) return;
    const doc = new DOMParser().parseFromString(code, "text/html");
    const outcome = runChecks(code, checks, doc);
    setCheckState(outcome);
    recordAttempt(outcome.passed);
  }

  function reset() {
    setCode(starterCode);
    setCheckState(null);
    setHasRun(false);
    setSelfConfirmed(false);
    setHintCount(0);
  }

  async function askPipHint() {
    if (aiHintLoading) return;
    const requestId = ++hintRequestId.current;
    setAiHintLoading(true);
    setAiHintError(null);
    try {
      const res = await fetch(apiUrl("/api/ai/challenge"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "hint", challengeTitle: title, requirements, code }),
      });
      const data = (await res.json().catch(() => ({}))) as { hint?: string };
      if (!res.ok || typeof data.hint !== "string" || !data.hint.trim()) {
        throw new Error(apiErrorMessage(data, "Pip couldn't fetch a hint just now. Try again in a moment."));
      }
      if (requestId !== hintRequestId.current) return;
      setAiHint(splitMood(data.hint));
    } catch (err) {
      if (requestId !== hintRequestId.current) return;
      setAiHintError(
        err instanceof Error && err.message
          ? err.message
          : "Pip can't reach the API right now. The built-in hints above still apply.",
      );
    } finally {
      if (requestId === hintRequestId.current) setAiHintLoading(false);
    }
  }

  return (
    <div className="ch-workspace">
      <div className="ch-brief">
        <div className="ch-brief-top">
          <Badge tone={DIFF_TONE[difficulty as ChallengeDifficulty] ?? "neutral"}>{difficulty}</Badge>
          <Badge tone={source === "ai" ? "accent" : "neutral"}>
            {source === "ai" ? (
              <>
                <Bot size={12} aria-hidden /> AI-generated
              </>
            ) : (
              "Built-in"
            )}
          </Badge>
          {alreadyPassed ? (
            <Badge tone="good">
              <Check size={12} aria-hidden /> Passed
            </Badge>
          ) : null}
          {entry && !alreadyPassed ? (
            <Badge tone="neutral">
              {entry.attempts} attempt{entry.attempts === 1 ? "" : "s"} so far
            </Badge>
          ) : null}
        </div>
        <h2 className="ch-brief-title">{title}</h2>
        <p className="ch-brief-desc">{objective}</p>
        <div>
          <span className="eyebrow">requirements</span>
          <ul className="ch-requirements" style={{ marginTop: 8 }}>
            {requirements.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
        <p className="ch-brief-desc" style={{ fontSize: 14 }}>
          <strong style={{ color: "var(--ink)" }}>Expected outcome:</strong> {expectedOutcome}
        </p>
      </div>

      <div className="ch-work-grid">
        <div>
          <div className="editor-box">
            <div className="editor-bar">
              <span className="editor-bar-label">
                <span className="codeblock-dots" aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
                {editorFile}
              </span>
              <span className="editor-hint">saved in this tab only</span>
            </div>
            <label htmlFor="challenge-code" className="sr-only">
              Your code for {title}
            </label>
            <textarea
              id="challenge-code"
              className="editor-textarea"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              wrap="off"
              rows={14}
            />
          </div>
          <div className="ch-actions">
            {checks ? (
              <Button onClick={run}>
                <CheckCircle2 size={15} aria-hidden />
                Run checks
              </Button>
            ) : (
              <Button onClick={run}>
                <Play size={15} aria-hidden />
                Run preview
              </Button>
            )}
            <Button variant="outline" onClick={reset}>
              <RefreshCw size={15} aria-hidden />
              Reset code
            </Button>
            <Button variant="ghost" onClick={() => void askPipHint()} loading={aiHintLoading}>
              <Bot size={15} aria-hidden />
              {aiHintLoading ? "Asking Pip…" : "Ask Pip for a hint"}
            </Button>
          </div>
          {aiHintError ? (
            <div className="rv-error-note" role="alert" style={{ marginTop: 10 }}>
              <TriangleAlert size={15} aria-hidden style={{ flex: "none", marginTop: 2 }} />
              <span>{aiHintError}</span>
            </div>
          ) : null}
          {aiHint ? (
            <div className="gloss-explain" style={{ marginTop: 12 }}>
              <div className="inline-row" style={{ gap: 8 }}>
                <Pip mood={aiHint.mood} size={34} />
                <strong style={{ fontSize: 13.5 }}>Pip&apos;s hint</strong>
              </div>
              <Markdown text={aiHint.text} />
            </div>
          ) : null}
        </div>

        <div className="ch-side">
          {hasRun ? (
            <PreviewPane code={code} source={source} previewKey={previewKey} />
          ) : (
            <p className="tool-note" style={{ margin: 0 }}>
              <Play size={15} aria-hidden />
              <span>
                Run your code to see a live preview {checks ? "and grade each requirement" : "before you check it off"}.
              </span>
            </p>
          )}

          {checks ? (
            <Card>
              <div className="inline-row" style={{ justifyContent: "space-between" }}>
                <strong style={{ fontSize: 15 }}>Automated checks</strong>
                <span className="eyebrow" style={{ margin: 0 }}>local · deterministic</span>
              </div>
              <p className="tool-note" style={{ margin: "8px 0 0" }}>
                <span>Verified in your browser against your markup — separate from AI advice.</span>
              </p>
              {checkState ? (
                <div className="ch-checks" style={{ marginTop: 12 }} role="status">
                  {checkState.results.map((r, i) => (
                    <div key={i} className={cn("ch-check", r.passed && "is-pass")}>
                      <span className="ch-check-icon" aria-hidden>
                        {r.passed ? <CheckCircle2 size={16} /> : <X size={16} />}
                      </span>
                      <span>{r.description}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="ch-brief-desc" style={{ fontSize: 13.5, marginTop: 10 }}>
                  Press <strong>Run checks</strong> to see which requirements your code already satisfies.
                </p>
              )}
              {checkState?.passed ? (
                <p className="lesson-note is-tip" style={{ marginTop: 12, gridTemplateColumns: "30px minmax(0, 1fr)", padding: "11px 13px" }} role="status">
                  <span className="lesson-note-icon" style={{ width: 30, height: 30, borderRadius: 8 }} aria-hidden>
                    <CheckCircle2 size={16} />
                  </span>
                  <span className="lesson-note-body">
                    <strong>All checks passed — challenge complete!</strong>{" "}
                    {alreadyPassed ? "XP was already awarded for this one." : "+40 XP added to your progress."}
                  </span>
                </p>
              ) : checkState ? (
                <p className="ch-brief-desc" style={{ fontSize: 13.5, marginTop: 12 }}>
                  Not all checks pass yet. Fix the red ones and run the checks again — every attempt counts.
                </p>
              ) : null}
            </Card>
          ) : (
            <Card>
              <strong style={{ fontSize: 15 }}>Verify your result</strong>
              <p className="ch-brief-desc" style={{ fontSize: 13.5, marginTop: 8 }}>
                AI-generated challenges can&apos;t be auto-checked reliably. Run your code in the preview, compare it
                honestly against the expected outcome, then confirm below. Completion is self-reported and recorded
                with your attempts.
              </p>
              <label className="ch-manual" style={{ marginTop: 12, border: 0, padding: 0, background: "transparent" }}>
                <input
                  type="checkbox"
                  checked={selfConfirmed}
                  onChange={(e) => setSelfConfirmed(e.target.checked)}
                  disabled={alreadyPassed}
                />
                <span>I ran my code and it produces the expected outcome.</span>
              </label>
              <div className="ch-actions">
                <Button
                  size="sm"
                  disabled={!selfConfirmed || alreadyPassed}
                  onClick={() => recordAttempt(true)}
                >
                  <CheckCircle2 size={15} aria-hidden />
                  {alreadyPassed ? "Completed" : "Mark challenge complete · +40 XP"}
                </Button>
              </div>
            </Card>
          )}

          {hints.length > 0 ? (
            <details className="ch-section">
              <summary>
                <Lightbulb size={15} aria-hidden style={{ color: "var(--accent-text)" }} />
                Hints ({hintCount}/{hints.length} revealed)
              </summary>
              <div className="ch-section-body">
                {hints.slice(0, hintCount).map((h, i) => (
                  <p key={i} className="lesson-note is-tip" style={{ gridTemplateColumns: "28px minmax(0, 1fr)", padding: "10px 12px", fontSize: 13.5 }}>
                    <span className="lesson-note-icon" style={{ width: 28, height: 28, borderRadius: 8 }} aria-hidden>
                      <Lightbulb size={15} />
                    </span>
                    <span className="lesson-note-body">{h}</span>
                  </p>
                ))}
                {hintCount < hints.length ? (
                  <div>
                    <Button size="sm" variant="outline" onClick={() => setHintCount((n) => Math.min(hints.length, n + 1))}>
                      <Lightbulb size={14} aria-hidden />
                      {hintCount === 0 ? "Reveal first hint" : "Reveal next hint"}
                    </Button>
                  </div>
                ) : (
                  <p style={{ fontSize: 13, color: "var(--muted)", margin: 0 }}>That&apos;s every hint. You&apos;ve got this.</p>
                )}
              </div>
            </details>
          ) : null}

          <details className="ch-section" open={showSolution} onToggle={(e) => setShowSolution(e.currentTarget.open)}>
            <summary>
              {showSolution ? <EyeOff size={15} aria-hidden /> : <Eye size={15} aria-hidden />}
              {showSolution ? "Hide solution" : "Reveal solution"}
            </summary>
            <div className="ch-section-body">
              <CodeBlock code={solution} language={solutionLanguage} title="One correct answer" runnable={solutionLanguage === "html" || solutionLanguage === "css" || solutionLanguage === "js"} />
              {explanation ? <Markdown text={explanation} /> : null}
              <p style={{ fontSize: 13, color: "var(--muted)", margin: 0 }}>
                Solutions vary — if yours meets every requirement and behaves correctly, it counts.
              </p>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}

/* ============================ Root ============================ */

export function ChallengesApp() {
  const learner = useLearner();
  const params = useSearchParams();
  const [tab, setTab] = useState<"builtin" | "ai">(params.get("tab") === "ai" ? "ai" : "builtin");

  const topics = useMemo(() => Array.from(new Set(builtinChallenges.map((c) => c.topic))), []);
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [topicFilter, setTopicFilter] = useState<string>("all");
  const filtered = builtinChallenges.filter(
    (c) =>
      (difficultyFilter === "all" || c.difficulty === difficultyFilter) &&
      (topicFilter === "all" || c.topic === topicFilter),
  );
  const [activeId, setActiveId] = useState<string>(builtinChallenges[0]?.id ?? "");
  const activeBuiltin = filtered.find((c) => c.id === activeId) ?? filtered[0] ?? null;

  // AI generator state
  const [aiTopic, setAiTopic] = useState("css-layout");
  const [aiDifficulty, setAiDifficulty] = useState<ChallengeDifficulty>("beginner");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiChallenge, setAiChallenge] = useState<AIChallenge | null>(null);
  const [aiMeta, setAiMeta] = useState<{ topic: string; difficulty: ChallengeDifficulty; id: string } | null>(null);

  const passedCount = builtinChallenges.filter((c) => learner.challengeHistory[c.id]?.passed).length;

  async function generate() {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch(apiUrl("/api/ai/challenge"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: aiTopic, difficulty: aiDifficulty }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        challenge?: AIChallenge;
        topic?: string;
        difficulty?: ChallengeDifficulty;
      };
      if (!res.ok || !data.challenge) {
        throw new Error(apiErrorMessage(data, "Generation failed. Try again, or pick a built-in challenge instead."));
      }
      const generated = data.challenge;
      setAiChallenge(generated);
      setAiMeta({
        topic: data.topic ?? aiTopic,
        difficulty: data.difficulty ?? aiDifficulty,
        // Stable id per generated title + difficulty so retries of the same title share history.
        id: `ai-${aiDifficulty}-${generated.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48)}`,
      });
    } catch (err) {
      setAiError(err instanceof Error && err.message ? err.message : "Generation failed. Try again.");
    } finally {
      setAiLoading(false);
    }
  }

  const topicLabel = (id: string) => AI_TOPICS.find((t) => t.id === id)?.label ?? CAPITALIZE(id);

  return (
    <div>
      <div className="toolbar-row" style={{ marginTop: 0, justifyContent: "flex-start" }}>
        <div className="seg-tabs" role="tablist" aria-label="Challenge source">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "builtin"}
            className={cn("seg-tab", tab === "builtin" && "is-active")}
            onClick={() => setTab("builtin")}
          >
            <FlaskConical size={15} aria-hidden />
            Built-in ({builtinChallenges.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "ai"}
            className={cn("seg-tab", tab === "ai" && "is-active")}
            onClick={() => setTab("ai")}
          >
            <Wand2 size={15} aria-hidden />
            Generate with Pip
          </button>
        </div>
        <Badge tone="butter">
          <Check size={12} aria-hidden /> {passedCount}/{builtinChallenges.length} built-ins passed
        </Badge>
      </div>

      {tab === "builtin" ? (
        <div className="ch-layout">
          <aside className="ch-sidebar" aria-label="Challenge picker">
            <div className="card card-flat" style={{ padding: 14 }}>
              <p className="eyebrow" style={{ margin: "0 0 8px" }}>filter the bench</p>
              <div className="ch-filters">
                <div className="field" style={{ flex: "1 1 120px" }}>
                  <label htmlFor="ch-difficulty" className="sr-only">Difficulty</label>
                  <select
                    id="ch-difficulty"
                    className="select"
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                  >
                    <option value="all">All levels</option>
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>{CAPITALIZE(d)}</option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ flex: "1 1 120px" }}>
                  <label htmlFor="ch-topic" className="sr-only">Topic</label>
                  <select
                    id="ch-topic"
                    className="select"
                    value={topicFilter}
                    onChange={(e) => setTopicFilter(e.target.value)}
                  >
                    <option value="all">All topics</option>
                    {topics.map((t) => (
                      <option key={t} value={t}>{CAPITALIZE(t)}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                icon={<FlaskConical size={22} />}
                title="No matches"
                description="Try a different difficulty or topic filter."
                action={
                  <Button size="sm" variant="outline" onClick={() => { setDifficultyFilter("all"); setTopicFilter("all"); }}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <div className="ch-list">
                {filtered.map((c) => {
                  const done = learner.challengeHistory[c.id]?.passed;
                  const active = activeBuiltin?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={cn("ch-item", active && "is-active")}
                      aria-pressed={active}
                      onClick={() => setActiveId(c.id)}
                    >
                      <span className="ch-item-title">
                        <span>{c.title}</span>
                        {done ? (
                          <span className="ch-item-done" title="Passed">
                            <CheckCircle2 size={16} aria-hidden />
                            <span className="sr-only">Passed</span>
                          </span>
                        ) : null}
                      </span>
                      <span className="ch-item-meta">
                        <span>{CAPITALIZE(c.difficulty)}</span>
                        <span aria-hidden>·</span>
                        <span>{CAPITALIZE(c.topic)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </aside>

          <section aria-label="Challenge workspace">
            {activeBuiltin ? (
              <Workspace
                key={activeBuiltin.id}
                id={activeBuiltin.id}
                title={activeBuiltin.title}
                objective={activeBuiltin.objective}
                requirements={activeBuiltin.requirements}
                starterCode={activeBuiltin.starterCode}
                expectedOutcome={activeBuiltin.expectedOutcome}
                hints={activeBuiltin.hints}
                solution={activeBuiltin.solution}
                checks={activeBuiltin.checks}
                difficulty={activeBuiltin.difficulty}
                source="builtin"
              />
            ) : null}
            {activeBuiltin?.relatedLesson ? (
              <p className="ch-brief-desc" style={{ fontSize: 13.5, marginTop: 14 }}>
                Stuck on the concept? Read{" "}
                <Link className="text-link" href={`/learn/${activeBuiltin.relatedLesson.module}/${activeBuiltin.relatedLesson.lesson}`}>
                  {activeBuiltin.relatedLesson.title}
                </Link>
                , then come back and try again.
              </p>
            ) : null}
          </section>
        </div>
      ) : (
        <div style={{ marginTop: 22 }}>
          <div className="card">
            <div className="inline-row" style={{ flexWrap: "nowrap", alignItems: "flex-start" }}>
              <span
                aria-hidden
                style={{
                  flex: "none",
                  display: "grid",
                  placeItems: "center",
                  width: 46,
                  height: 46,
                  border: "2px solid var(--line)",
                  borderRadius: 12,
                  background: "var(--butter)",
                  color: "var(--ink-fixed)",
                  boxShadow: "3px 3px 0 var(--shadow-color)",
                }}
              >
                <Sparkles size={20} />
              </span>
              <div>
                <h2 className="section-title" style={{ fontSize: "clamp(1.9rem, 3vw, 2.5rem)", marginTop: 0 }}>
                  A fresh challenge, made on demand
                </h2>
                <p className="ch-brief-desc" style={{ marginTop: 8 }}>
                  Pick a topic and difficulty. Pip drafts an original exercise in the language that fits — HTML, CSS,
                  JavaScript, JSX, or SQL — and the server checks its structure before it is shown.
                </p>
              </div>
            </div>

            <div className="ch-ai-form">
              <div className="field ch-ai-topic">
                <label htmlFor="ai-topic" className="field-label">topic</label>
                <select id="ai-topic" className="select" value={aiTopic} onChange={(e) => setAiTopic(e.target.value)} disabled={aiLoading}>
                  {AI_TOPICS.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="ai-difficulty" className="field-label">difficulty</label>
                <select
                  id="ai-difficulty"
                  className="select"
                  value={aiDifficulty}
                  onChange={(e) => setAiDifficulty(e.target.value as ChallengeDifficulty)}
                  disabled={aiLoading}
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>{CAPITALIZE(d)}</option>
                  ))}
                </select>
              </div>
              <div className="ch-ai-actions">
                <Button onClick={() => void generate()} loading={aiLoading} size="lg">
                  <Sparkles size={16} aria-hidden />
                  {aiLoading ? "Drafting your challenge…" : aiChallenge ? "Generate another" : "Generate challenge"}
                </Button>
                <span className="tool-note" style={{ margin: 0 }}>
                  <span>Usually takes 10–30 seconds.</span>
                </span>
              </div>
            </div>

            {aiError ? (
              <div className="rv-error-note" role="alert" style={{ marginTop: 16 }}>
                <TriangleAlert size={16} aria-hidden style={{ flex: "none", marginTop: 2 }} />
                <span style={{ flex: "1 1 auto" }}>
                  <strong>Couldn&apos;t generate a challenge.</strong> {aiError}
                </span>
                <Button size="sm" variant="outline" onClick={() => void generate()} loading={aiLoading}>
                  Try again
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setTab("builtin")}>
                  Use built-in
                </Button>
              </div>
            ) : null}
          </div>

          {aiLoading && !aiChallenge ? (
            <div className="card" style={{ marginTop: 16, textAlign: "center", padding: "34px 20px" }} role="status">
              <div style={{ display: "grid", placeItems: "center", marginBottom: 10 }}>
                <Pip mood="think" size={92} />
              </div>
              <p className="ch-brief-desc">
                Pip is writing a {aiDifficulty} challenge about {topicLabel(aiTopic).toLowerCase()}…
              </p>
            </div>
          ) : null}

          {aiChallenge && aiMeta ? (
            <div className="ch-ai-result">
              <Workspace
                key={`${aiMeta.id}-${aiMeta.difficulty}`}
                id={aiMeta.id}
                title={aiChallenge.title}
                objective={aiChallenge.objective}
                requirements={aiChallenge.requirements}
                starterCode={aiChallenge.starterCode}
                expectedOutcome={aiChallenge.expectedOutcome}
                hints={aiChallenge.hints}
                solution={aiChallenge.solution}
                explanation={aiChallenge.explanation}
                difficulty={aiMeta.difficulty}
                source="ai"
              />
              <p className="tool-note" style={{ margin: 0 }}>
                <Circle size={9} fill="currentColor" aria-hidden />
                <span>
                  AI-generated · topic: {topicLabel(aiMeta.topic)} · completion is self-reported, unlike the
                  deterministic checks on built-in challenges.
                </span>
              </p>
            </div>
          ) : !aiLoading ? (
            <div className="card ch-ai-empty" style={{ textAlign: "center", padding: "28px 20px" }}>
              <div style={{ display: "grid", placeItems: "center", marginBottom: 8 }}>
                <Pip mood="wave" size={84} />
              </div>
              <p className="ch-brief-desc" style={{ maxWidth: "52ch", margin: "0 auto" }}>
                Your generated challenge will appear here with a brief, an editor, hints, and a revealable solution.
                Nothing is generated until you ask.
              </p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
