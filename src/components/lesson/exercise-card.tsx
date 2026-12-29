"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Brain,
  Check,
  Eye,
  EyeOff,
  FlaskConical,
  Lightbulb,
  RefreshCw,
} from "lucide-react";
import type { LessonExercise } from "@/lib/curriculum/types";
import { Button } from "@/components/ui";
import { CodeBlock, PLAYGROUND_LOAD_KEY } from "@/components/code-block";
import { Markdown } from "@/components/markdown";
import { apiErrorMessage, apiUrl } from "@/lib/api";
import { guessCodeLanguage, playgroundBucket, reviewFocusForModule } from "@/lib/lang";

const REVIEW_FALLBACK =
  "Pip couldn't review the code just now. Your work is still in the editor — try again in a moment.";

/**
 * Practice task: shows starter code, a real editor, escalating hints, a
 * hidden solution, "open in playground", and a real AI code review of the
 * learner's attempt.
 */
export function ExerciseCard({
  exercise,
  moduleSlug,
}: {
  exercise: LessonExercise;
  moduleSlug: string;
}) {
  const router = useRouter();
  const [hintsShown, setHintsShown] = useState(0);
  const [solutionShown, setSolutionShown] = useState(false);
  const [review, setReview] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [attempt, setAttempt] = useState(exercise.starterCode);

  const starterLang = useMemo(() => guessCodeLanguage(exercise.starterCode), [exercise.starterCode]);
  const attemptLang = useMemo(() => guessCodeLanguage(attempt), [attempt]);
  const focus = reviewFocusForModule(moduleSlug);
  const canRunStarter = ["html", "css", "js"].includes(starterLang);
  const canRunAttempt = ["html", "css", "js"].includes(attemptLang);
  const lines = Math.min(18, Math.max(7, attempt.split("\n").length + 1));

  function openInPlayground(code: string, language = guessCodeLanguage(code)) {
    const bucket = playgroundBucket(language);
    try {
      sessionStorage.setItem(
        PLAYGROUND_LOAD_KEY,
        JSON.stringify({ html: "", css: "", js: "", [bucket]: code }),
      );
    } catch {
      /* storage may be blocked — the playground still opens */
    }
    router.push("/playground");
  }

  async function reviewAttempt() {
    setReviewing(true);
    setReview(null);
    setReviewError(null);
    try {
      const res = await fetch(apiUrl("/api/ai/review"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: attempt, focus }),
      });
      const data = (await res.json().catch(() => ({}))) as { review?: string };
      if (!res.ok || !data.review) throw new Error(apiErrorMessage(data, REVIEW_FALLBACK));
      setReview(data.review);
    } catch (err) {
      setReviewError(err instanceof Error && err.message ? err.message : REVIEW_FALLBACK);
    } finally {
      setReviewing(false);
    }
  }

  return (
    <section className="lesson-exercise" aria-label="Practice task">
      <div className="exercise-head">
        <span className="exercise-kicker">Try it yourself</span>
        <h3 className="exercise-title">{exercise.title}</h3>
        {/*
          Instructions are plain text that often quotes element syntax verbatim
          (e.g. "Create an <article> containing an <h2>..."). Rendering them as
          text keeps those tags visible instead of letting the browser parse
          them as real markup — unclosed tags there used to swallow the editor
          markup and break hydration.
        */}
        <div className="prose" style={{ marginTop: 8, fontSize: 14.5, color: "var(--ink-fixed)" }}>
          <p>{exercise.instructions}</p>
        </div>
      </div>

      <div className="exercise-body">
        <div>
          <span className="exercise-label">Starter code</span>
          <CodeBlock code={exercise.starterCode} language={starterLang} title="Starter" />
        </div>

        <div>
          <label className="exercise-label" htmlFor="exercise-attempt">
            Your attempt — paste here or write from scratch
          </label>
          <div className="editor-box">
            <div className="editor-bar">
              <span className="editor-bar-label">
                <span className="codeblock-dots" aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
                {attemptLang}
              </span>
              <span className="editor-hint">reviewed by Pip · advisory only</span>
            </div>
            <textarea
              id="exercise-attempt"
              className="editor-textarea"
              style={{ minHeight: 170 }}
              rows={lines}
              value={attempt}
              onChange={(e) => setAttempt(e.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
            />
          </div>
        </div>

        <div className="exercise-actions">
          <Button onClick={reviewAttempt} loading={reviewing} disabled={attempt.trim().length < 8}>
            <Brain size={15} aria-hidden />
            {reviewing ? "Pip is reading…" : "Ask Pip to review my code"}
          </Button>
          <Button
            variant="outline"
            onClick={() => openInPlayground(attempt, attemptLang)}
            disabled={!canRunAttempt}
            title={
              canRunAttempt
                ? "Open your attempt in the browser playground"
                : "The playground runs HTML, CSS and JavaScript — this snippet won't run there."
            }
          >
            <FlaskConical size={15} aria-hidden />
            Run in Playground
          </Button>
          <Button variant="ghost" onClick={() => setAttempt(exercise.starterCode)}>
            <RefreshCw size={15} aria-hidden />
            Reset
          </Button>
        </div>
        {!canRunStarter && canRunAttempt ? (
          <p className="tool-note" style={{ margin: 0 }}>
            Starter is {starterLang}; your attempt looks like {attemptLang}, so Playground can run it.
          </p>
        ) : null}

        {reviewError ? (
          <div className="rv-error-note" role="alert">
            {reviewError}
          </div>
        ) : null}
        {review ? (
          <div
            style={{
              padding: "14px 16px",
              border: "2px solid var(--line)",
              borderRadius: 12,
              background: "var(--card-2)",
            }}
          >
            <p className="exercise-label" style={{ marginBottom: 8 }}>
              Pip&apos;s review · {focus} focus · advisory, not automated tests
            </p>
            <Markdown text={review} />
          </div>
        ) : null}

        <div className="inline-row">
          {hintsShown < exercise.hints.length ? (
            <Button size="sm" variant="soft" onClick={() => setHintsShown((n) => n + 1)}>
              <Lightbulb size={14} aria-hidden />
              {hintsShown === 0 ? "Need a hint?" : `Next hint (${hintsShown}/${exercise.hints.length})`}
            </Button>
          ) : (
            <span className="inline-row" style={{ color: "var(--good)", fontSize: 13.5, fontWeight: 600 }}>
              <Check size={15} aria-hidden />
              That&apos;s every hint — you&apos;ve got this.
            </span>
          )}
          <Button size="sm" variant="ghost" onClick={() => setSolutionShown((v) => !v)} aria-expanded={solutionShown}>
            {solutionShown ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
            {solutionShown ? "Hide solution" : "Show solution"}
          </Button>
        </div>

        {hintsShown > 0 ? (
          <details className="exercise-detail" open={hintsShown > 0}>
            <summary>
              Hints ({hintsShown} of {exercise.hints.length})
            </summary>
            <div className="exercise-detail-body">
              <ol className="exercise-hint-list">
                {exercise.hints.slice(0, hintsShown).map((hint, i) => (
                  <li key={i}>{hint}</li>
                ))}
              </ol>
            </div>
          </details>
        ) : null}

        {solutionShown ? (
          <div className="anim-rise" style={{ display: "grid", gap: 8 }}>
            <CodeBlock
              code={exercise.solution}
              language={guessCodeLanguage(exercise.solution)}
              title="One way to solve it"
              runnable={canRunStarter}
            />
            <p className="tool-note" style={{ margin: 0 }}>
              Yours doesn&apos;t need to match exactly — there are many correct answers.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
