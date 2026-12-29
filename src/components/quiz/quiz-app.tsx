"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  RefreshCw,
  Send,
  TriangleAlert,
  Trophy,
  XCircle,
} from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { categoryLabels, questionBank, quizPresets } from "@/lib/quiz";
import type { PublicQuestion, QuizAnswer, QuizCategory, QuizGradeResult } from "@/lib/quiz/types";
import { apiErrorMessage, apiUrl } from "@/lib/api";
import { recordQuizResult } from "@/lib/state/learner";
import { cn, formatTime } from "@/lib/utils";

type PresetSize = (typeof quizPresets)[number]["size"];
type Phase = "setup" | "loading" | "run" | "submitting" | "error" | "result";

interface SubmitResult extends QuizGradeResult {
  timeTakenSec: number;
  leaderboardId: string | null;
  leaderboardUnavailable: boolean;
}

interface Snapshot {
  answers: QuizAnswer[];
  timeTakenSec: number;
}

const OPTION_KEYS = ["A", "B", "C", "D"];
const DIFFICULTY_TONE = { easy: "good", medium: "warn", hard: "bad" } as const;
const LOAD_FALLBACK = "Couldn't load quiz questions. Check your connection and try again.";

export function QuizApp() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [size, setSize] = useState<PresetSize>(10);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [index, setIndex] = useState(0);
  const [deadline, setDeadline] = useState<number>(0);
  const [totalMs, setTotalMs] = useState<number>(0);
  const [remaining, setRemaining] = useState<number>(0);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [published, setPublished] = useState<string | null>(null);

  const startedAtRef = useRef(0);
  const snapshotRef = useRef<Snapshot | null>(null);
  const busyRef = useRef(false);
  const recordedRef = useRef(false);
  const submitRef = useRef<() => void>(() => {});
  const resultRef = useRef<HTMLDivElement>(null);

  const preset = quizPresets.find((p) => p.size === size) ?? quizPresets[0];

  async function startQuiz(nextSize: PresetSize) {
    setSize(nextSize);
    setPhase("loading");
    setError(null);
    setResult(null);
    setPublished(null);
    setPublishError(null);
    setAnswers({});
    setIndex(0);
    snapshotRef.current = null;
    recordedRef.current = false;
    try {
      const res = await fetch(apiUrl(`/api/quiz/questions?size=${nextSize}`), { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as {
        questions?: PublicQuestion[];
        size?: number;
      };
      if (!res.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error(apiErrorMessage(data, LOAD_FALLBACK));
      }
      const minutes = quizPresets.find((p) => p.size === nextSize)?.minutes ?? 6;
      const ms = minutes * 60 * 1000;
      startedAtRef.current = Date.now();
      setTotalMs(ms);
      setDeadline(Date.now() + ms);
      setRemaining(minutes * 60);
      setQuestions(data.questions);
      setPhase("run");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : LOAD_FALLBACK);
      setPhase("setup");
    }
  }

  const submitQuiz = useCallback(async () => {
    if (busyRef.current || questions.length === 0) return;
    busyRef.current = true;
    setError(null);
    setPhase("submitting");
    const payload: QuizAnswer[] = questions.map((q) => ({
      questionId: q.id,
      choice: typeof answers[q.id] === "number" ? answers[q.id]! : -1,
    }));
    const elapsed = Math.min(24 * 3600 - 1, Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)));
    try {
      const res = await fetch(apiUrl("/api/quiz/submit"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: payload, timeTakenSec: elapsed }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<SubmitResult>;
      if (!res.ok || typeof data.score !== "number" || !Array.isArray(data.details)) {
        throw new Error(apiErrorMessage(data, "The quiz couldn't be graded just now. Your answers are still here."));
      }
      const graded = data as SubmitResult;
      snapshotRef.current = { answers: payload, timeTakenSec: graded.timeTakenSec };
      setResult(graded);
      setPhase("result");
      if (!recordedRef.current) {
        recordedRef.current = true;
        recordQuizResult({
          size: graded.total,
          score: graded.score,
          total: graded.total,
          percent: graded.percent,
          timeTakenSec: graded.timeTakenSec,
          xpEarned: graded.xpEarned,
          weakCategories: graded.weakCategories,
          strongCategories: graded.strongCategories,
        });
      }
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "The quiz couldn't be graded just now.");
      setPhase("error");
    } finally {
      busyRef.current = false;
    }
  }, [answers, questions]);

  // Keep a stable callback for the timer's auto-submit.
  useEffect(() => {
    submitRef.current = () => void submitQuiz();
  }, [submitQuiz]);

  // Countdown while the quiz is running; auto-submits at zero.
  useEffect(() => {
    if (phase !== "run" || deadline <= 0) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) submitRef.current();
    };
    tick();
    const id = window.setInterval(tick, 400);
    return () => window.clearInterval(id);
  }, [phase, deadline]);

  // Move focus to the result when it appears.
  useEffect(() => {
    if (phase === "result") resultRef.current?.focus();
  }, [phase]);

  async function publishScore() {
    const name = displayName.trim();
    const snap = snapshotRef.current;
    if (!snap || name.length < 2 || publishing) return;
    setPublishing(true);
    setPublishError(null);
    try {
      const res = await fetch(apiUrl("/api/quiz/submit"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...snap, displayName: name }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<SubmitResult>;
      if (!res.ok || typeof data.score !== "number") {
        throw new Error(apiErrorMessage(data, "Couldn't publish your score just now. Try again in a moment."));
      }
      if (data.leaderboardUnavailable) {
        setResult((prev) =>
          prev ? { ...prev, leaderboardId: null, leaderboardUnavailable: true } : prev,
        );
        setPublishError(
          "The leaderboard database isn't reachable right now, so nothing was published. Your score is still saved on this device.",
        );
        return;
      }
      setResult((prev) =>
        prev
          ? { ...prev, leaderboardId: data.leaderboardId ?? null, leaderboardUnavailable: false }
          : prev,
      );
      setPublished(data.leaderboardId ?? "published");
    } catch (err) {
      setPublishError(err instanceof Error && err.message ? err.message : "Couldn't publish your score just now.");
    } finally {
      setPublishing(false);
    }
  }

  function resetToSetup() {
    setPhase("setup");
    setQuestions([]);
    setAnswers({});
    setResult(null);
    setError(null);
    setPublishError(null);
    setPublished(null);
    snapshotRef.current = null;
  }

  const answeredCount = questions.reduce(
    (n, q) => n + (typeof answers[q.id] === "number" ? 1 : 0),
    0,
  );

  /* ------------------------------ setup ------------------------------ */
  if (phase === "setup" || phase === "loading") {
    return (
      <div className="quiz-layout">
        <section className="card">
          <span className="eyebrow">pick your length</span>
          <h2 className="section-title" style={{ fontSize: "clamp(1.9rem, 3.4vw, 2.6rem)", marginTop: 8 }}>
            Choose a quiz
          </h2>
          <p className="quiz-setup-desc" style={{ marginTop: 12 }}>
            Every question is graded on the Tagling server, then explained one by one. The bank currently holds{" "}
            <strong>{questionBank.length} questions</strong> across HTML, CSS, JavaScript, React, Node, Postgres and
            deployment.
          </p>

          <div className="quiz-presets" role="radiogroup" aria-label="Quiz length">
            {quizPresets.map((p) => (
              <button
                key={p.size}
                type="button"
                role="radio"
                aria-checked={size === p.size}
                className={cn("quiz-preset", size === p.size && "is-active")}
                onClick={() => setSize(p.size)}
                disabled={phase === "loading"}
              >
                <strong>{p.size}</strong>
                <span>
                  {p.name}
                  <br />
                  {p.minutes} min{p.xpBonus ? ` · +${p.xpBonus} bonus XP` : ""}
                </span>
              </button>
            ))}
          </div>

          <p className="quiz-setup-desc" style={{ fontSize: 14.5 }}>
            <strong>{preset.name}:</strong> {preset.description}
          </p>

          <ul className="quiz-setup-list" style={{ marginTop: 14 }}>
            <li>
              <Check size={15} aria-hidden />
              <span>A countdown runs while you answer — when it hits zero the quiz submits whatever is filled in.</span>
            </li>
            <li>
              <Check size={15} aria-hidden />
              <span>Unanswered questions count as skipped. Move freely between questions with the dots or arrows.</span>
            </li>
            <li>
              <Check size={15} aria-hidden />
              <span>After grading you get an explanation, a lesson link for every question, and an optional leaderboard publish.</span>
            </li>
          </ul>

          {error ? (
            <div className="rv-error-note" role="alert" style={{ marginBottom: 14 }}>
              <TriangleAlert size={15} aria-hidden style={{ flex: "none", marginTop: 2 }} />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="inline-row">
            <Button size="lg" onClick={() => void startQuiz(size)} loading={phase === "loading"}>
              <ClipboardCheck size={17} aria-hidden />
              {phase === "loading" ? "Loading questions…" : `Start ${size}-question quiz`}
            </Button>
            <span className="sync-inline">
              <Clock size={12} aria-hidden />
              {preset.minutes} minute limit
            </span>
          </div>
        </section>
      </div>
    );
  }

  /* --------------------------- submitting / error --------------------------- */
  if (phase === "submitting" || phase === "error") {
    return (
      <div className="quiz-layout">
        <section className="card" style={{ textAlign: "center", padding: "34px 24px" }}>
          {phase === "submitting" ? (
            <>
              <SpinnerBlock />
              <h2 className="section-title" style={{ fontSize: "2rem", marginTop: 14 }}>
                Grading on the server…
              </h2>
              <p className="quiz-setup-desc" style={{ margin: "10px auto 0" }}>
                Checking {answeredCount} of {questions.length} answers.
              </p>
            </>
          ) : (
            <>
              <div className="rv-error-note" role="alert" style={{ justifyContent: "center", marginBottom: 14 }}>
                <TriangleAlert size={16} aria-hidden />
                <span>{error ?? "Couldn't submit the quiz."}</span>
              </div>
              <h2 className="section-title" style={{ fontSize: "2rem" }}>
                Your answers are still here
              </h2>
              <p className="quiz-setup-desc" style={{ margin: "10px auto 18px" }}>
                Nothing was lost. Try submitting again — the timer has stopped.
              </p>
              <div className="inline-row" style={{ justifyContent: "center" }}>
                <Button onClick={() => void submitQuiz()}>
                  <Send size={15} aria-hidden />
                  Try submitting again
                </Button>
                <Button variant="outline" onClick={resetToSetup}>
                  Back to setup
                </Button>
              </div>
            </>
          )}
        </section>
      </div>
    );
  }

  /* ------------------------------ result ------------------------------ */
  if (phase === "result" && result) {
    const weak = result.weakCategories;
    const strong = result.strongCategories;
    const initials = displayName.trim();
    return (
      <div className="quiz-layout">
        <section className="card" ref={resultRef} tabIndex={-1} aria-label="Quiz result">
          <div className="quiz-result-head">
            <div>
              <span className="eyebrow">
                {result.total}-question quiz · {formatTime(result.timeTakenSec)}
              </span>
              <h2 className="quiz-verdict" style={{ marginTop: 10 }}>
                {result.percent === 100
                  ? "Perfect run!"
                  : result.passed
                    ? "You passed — nice work"
                    : result.percent >= 40
                      ? "Getting there"
                      : "Worth another pass"}
              </h2>
              <p className="quiz-setup-desc" style={{ marginTop: 10 }}>
                {result.passed
                  ? "That's 70% or better. Check the explanations below to lock in what you missed."
                  : "Under 70% this time. The answer-by-answer review below shows exactly what to revisit."}
              </p>
            </div>
            <div className="quiz-score-slab">
              <span className="quiz-score-big">{result.score}</span>
              <span className="quiz-score-total">/ {result.total}</span>
              <span className="quiz-score-pct">{result.percent}%</span>
            </div>
          </div>

          <div className="quiz-result-grid">
            <div className="quiz-result-stat">
              <span>Correct</span>
              <strong>{result.score} / {result.total}</strong>
            </div>
            <div className={cn("quiz-result-stat", result.passed ? "is-good" : "is-bad")}>
              <span>Verdict</span>
              <strong>{result.passed ? "Pass" : "Keep going"}</strong>
            </div>
            <div className="quiz-result-stat">
              <span>Time taken</span>
              <strong>{formatTime(result.timeTakenSec)}</strong>
            </div>
            <div className="quiz-result-stat is-good">
              <span>XP earned</span>
              <strong>+{result.xpEarned}</strong>
            </div>
          </div>

          {result.categoryBreakdown.length > 0 ? (
            <div className="radar-list" style={{ marginTop: 6 }}>
              {result.categoryBreakdown.map((c) => (
                <div key={c.category} className="radar-row">
                  <div className="radar-row-top">
                    <span>{categoryLabels[c.category as QuizCategory] ?? c.category}</span>
                    <span>
                      {c.correct}/{c.total}
                    </span>
                  </div>
                  <div
                    className={cn(
                      "progress",
                      c.total > 0 && c.correct / c.total >= 0.7 ? "progress-good" : "progress-butter",
                    )}
                  >
                    <span style={{ width: `${c.total ? Math.round((c.correct / c.total) * 100) : 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {(weak.length > 0 || strong.length > 0) && (
            <div className="inline-row" style={{ marginTop: 16 }}>
              {strong.map((c) => (
                <Badge key={`s-${c}`} tone="good">
                  strong · {categoryLabels[c] ?? c}
                </Badge>
              ))}
              {weak.map((c) => (
                <Badge key={`w-${c}`} tone="warn">
                  revise · {categoryLabels[c] ?? c}
                </Badge>
              ))}
            </div>
          )}

          <div className="inline-row" style={{ marginTop: 18 }}>
            <Button onClick={() => void startQuiz(size)}>
              <RefreshCw size={15} aria-hidden />
              Retake a {result.total}-question quiz
            </Button>
            <Button variant="outline" onClick={resetToSetup}>
              Pick another length
            </Button>
            <Link href="/learn" className="btn btn-ghost">
              Back to dashboard
            </Link>
          </div>
        </section>

        {/* Publish panel */}
        <section className="quiz-publish" aria-label="Publish score to leaderboard">
          <div className="quiz-publish-title">
            <Trophy size={17} aria-hidden style={{ color: "var(--accent-text)" }} />
            {result.leaderboardId || published ? "Score published" : "Put this score on the leaderboard?"}
          </div>
          {result.leaderboardId || published ? (
            <>
              <p className="quiz-publish-note">
                Published as <strong>{initials || "you"}</strong> with {result.score}/{result.total} ({result.percent}%). It&apos;s
                on the public leaderboard now — check where you landed.
              </p>
              <div className="inline-row">
                <Link href="/leaderboard" className="btn btn-outline btn-sm">
                  <Trophy size={14} aria-hidden />
                  View leaderboard
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="quiz-publish-note">
                Optional. Your display name and score are shown publicly on the leaderboard (max 24 characters). Only
                real graded attempts can be published.
              </p>
              <div className="quiz-publish-row">
                <label htmlFor="quiz-display-name" className="sr-only">
                  Leaderboard display name
                </label>
                <input
                  id="quiz-display-name"
                  className="input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Display name (2–24 characters)"
                  maxLength={24}
                  autoComplete="nickname"
                />
                <Button
                  variant="ink"
                  onClick={() => void publishScore()}
                  loading={publishing}
                  disabled={initials.length < 2}
                >
                  <Trophy size={15} aria-hidden />
                  {publishing ? "Publishing…" : "Publish score"}
                </Button>
              </div>
              {publishError ? (
                <div className="rv-error-note" role="alert">
                  <TriangleAlert size={15} aria-hidden style={{ flex: "none", marginTop: 1 }} />
                  <span>{publishError}</span>
                </div>
              ) : null}
            </>
          )}
        </section>

        {/* Answer review */}
        <section aria-label="Answer review">
          <div className="section-heading" style={{ marginBottom: 14 }}>
            <div className="section-heading-text">
              <p className="eyebrow">answer by answer</p>
              <h2 className="section-title" style={{ fontSize: "clamp(1.9rem, 3.2vw, 2.5rem)", marginTop: 8 }}>
                What you got right &amp; wrong
              </h2>
            </div>
          </div>
          <div className="quiz-review-list">
            {result.details.map((d, i) => (
              <article key={d.questionId} className={cn("quiz-review-item", d.correct ? "is-right" : "is-wrong")}>
                <div className="quiz-review-head">
                  {d.correct ? (
                    <CheckCircle2 size={18} aria-hidden />
                  ) : (
                    <XCircle size={18} aria-hidden />
                  )}
                  <span>
                    <span className="mono" style={{ color: "var(--muted)", marginRight: 6 }}>
                      {i + 1}.
                    </span>
                    {d.question}
                  </span>
                </div>
                <div className="quiz-review-answers">
                  {d.correct ? (
                    <span>
                      <strong>Your answer:</strong> {OPTION_KEYS[d.correctIndex]}. {d.options[d.correctIndex]}
                    </span>
                  ) : (
                    <>
                      <span>
                        <strong>Your answer:</strong>{" "}
                        {d.chosenIndex >= 0
                          ? `${OPTION_KEYS[d.chosenIndex]}. ${d.options[d.chosenIndex]}`
                          : "Skipped"}
                      </span>
                      <span>
                        <strong>Correct answer:</strong> {OPTION_KEYS[d.correctIndex]}. {d.options[d.correctIndex]}
                      </span>
                    </>
                  )}
                </div>
                <div className="quiz-review-explain">{d.explanation}</div>
                <div className="inline-row">
                  <Badge tone={DIFFICULTY_TONE[d.difficulty] ?? "neutral"}>{d.difficulty}</Badge>
                  <Badge tone="neutral">{categoryLabels[d.category] ?? d.category}</Badge>
                  <Link
                    href={`/learn/${d.lesson.module}/${d.lesson.lesson}`}
                    className="quiz-review-link"
                    style={{ marginLeft: "auto" }}
                  >
                    Revisit lesson
                    <ArrowRight size={13} aria-hidden />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    );
  }

  /* ------------------------------ running ------------------------------ */
  const current = questions[Math.min(index, questions.length - 1)];
  if (!current) return null;
  const chosen = answers[current.id];
  const isLast = index === questions.length - 1;
  const unanswered = questions.length - answeredCount;
  const low = remaining <= 30;

  return (
    <div className="quiz-layout">
      <div className="quiz-run-head">
        <div className="quiz-run-stat">
          <span>Question</span>
          <strong>
            {index + 1} <span style={{ color: "var(--muted)", fontSize: "0.6em" }}>/ {questions.length}</span>
          </strong>
        </div>
        <div className="quiz-run-stat">
          <span>Answered</span>
          <strong>{answeredCount}</strong>
        </div>
        <div
          className={cn("quiz-timer", low && "is-low")}
          role="timer"
          aria-label={`${Math.floor(remaining / 60)} minutes ${remaining % 60} seconds remaining`}
        >
          <Clock size={15} aria-hidden />
          {formatTime(remaining)}
        </div>
      </div>

      <div className="progress progress-sky" aria-hidden>
        <span style={{ width: `${totalMs ? Math.max(0, Math.min(100, (remaining / totalMs) * 100)) : 100}%` }} />
      </div>

      <section className="quiz-question-card" aria-live="polite">
        <div className="quiz-q-meta">
          <Badge tone="ink">{categoryLabels[current.category] ?? current.category}</Badge>
          <Badge tone={DIFFICULTY_TONE[current.difficulty] ?? "neutral"}>{current.difficulty}</Badge>
        </div>
        <h2 className="quiz-question-text">{current.question}</h2>
        <div className="quiz-options" role="group" aria-label="Answer options">
          {current.options.map((opt, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={chosen === i}
              className={cn("quiz-option", chosen === i && "is-selected")}
              onClick={() =>
                setAnswers((prev) => {
                  const next = { ...prev };
                  if (next[current.id] === i) delete next[current.id];
                  else next[current.id] = i;
                  return next;
                })
              }
            >
              <span className="quiz-option-key" aria-hidden>
                {OPTION_KEYS[i]}
              </span>
              <span>{opt}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="quiz-nav">
        <div className="quiz-nav-group">
          <Button variant="outline" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
            <ArrowLeft size={15} aria-hidden />
            Previous
          </Button>
          <Button
            variant="outline"
            onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
            disabled={isLast}
          >
            Next
            <ArrowRight size={15} aria-hidden />
          </Button>
        </div>
        <Button onClick={() => void submitQuiz()}>
          <Send size={15} aria-hidden />
          {isLast ? "Submit quiz" : unanswered === 0 ? "Submit quiz" : `Submit (${unanswered} skipped)`}
        </Button>
      </div>

      <div className="quiz-dots" role="group" aria-label="Jump to question">
        {questions.map((q, i) => {
          const answered = typeof answers[q.id] === "number";
          return (
            <button
              key={q.id}
              type="button"
              className={cn("quiz-dot", answered && "is-answered", i === index && "is-current")}
              onClick={() => setIndex(i)}
              aria-label={`Question ${i + 1}${answered ? ", answered" : ", not answered"}${i === index ? ", current" : ""}`}
              aria-current={i === index ? "step" : undefined}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <p className="tool-note" style={{ margin: 0 }}>
        <Clock size={14} aria-hidden />
        <span>
          The timer auto-submits when it reaches 0:00. Click a selected option again to clear it.
        </span>
      </p>
    </div>
  );
}

function SpinnerBlock() {
  return (
    <span
      aria-hidden
      style={{
        display: "inline-grid",
        placeItems: "center",
        width: 52,
        height: 52,
        borderRadius: 14,
        border: "2px solid var(--line)",
        background: "var(--butter)",
        color: "var(--ink-fixed)",
        boxShadow: "3px 3px 0 var(--shadow-color)",
      }}
    >
      <ClipboardCheck size={24} className="spin" />
    </span>
  );
}
