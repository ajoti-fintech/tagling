"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  BookmarkX,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  CloudCheck,
  CloudOff,
  Flame,
  GraduationCap,
  History,
  NotebookPen,
  Play,
  Radar,
  RefreshCw,
  Sparkles,
  Trophy,
} from "lucide-react";
import { Badge, Button, EmptyState } from "@/components/ui";
import { course, getModule, lessonHref, totalLessons } from "@/lib/curriculum";
import type { Module } from "@/lib/curriculum/types";
import {
  ACHIEVEMENTS,
  currentStreak,
  learnerLevel,
  lessonKey,
  passedChallengesCount,
  quizAverage,
  syncNow,
  toggleBookmark,
  useLearner,
  useSyncMeta,
  weakTopics,
  type LearnerState,
} from "@/lib/state/learner";
import { moduleIcon } from "@/components/module-icon";
import { categoryLabels } from "@/lib/quiz";
import { cn, formatDate, formatTime, percent } from "@/lib/utils";

type ModuleStatus = "locked" | "not-started" | "in-progress" | "completed" | "mastered";

const QUIZ_CATEGORY_BY_MODULE: Record<string, string> = {
  foundations: "foundations",
  "document-structure": "structure",
  "semantic-html": "semantics",
  content: "content",
  forms: "forms",
  accessibility: "accessibility",
  "css-layout": "css",
  "modern-html": "modern",
  "javascript-core": "javascript",
  "interactive-apis": "scripting",
  "web-components": "components",
  react: "react",
  "node-apis": "backend",
  databases: "database",
  "deploy-fullstack": "deploy",
};

function moduleStatus(mod: Module, index: number, learner: LearnerState): { status: ModuleStatus; done: number } {
  const done = mod.lessons.filter((l) => learner.completed[lessonKey(mod.slug, l.slug)]).length;
  const quizCategory = QUIZ_CATEGORY_BY_MODULE[mod.slug];
  const strongInCategory = quizCategory
    ? learner.quizHistory.some((q) => q.strongCategories.includes(quizCategory))
    : learner.quizHistory.some((q) => q.size >= 30 && q.percent >= 70);

  if (done === mod.lessons.length && (strongInCategory || mod.slug === "mastery")) {
    return { status: "mastered", done };
  }
  if (done === mod.lessons.length) return { status: "completed", done };

  const prev = course.modules[index - 1];
  if (prev && done === 0 && index > 0) {
    const prevDone = prev.lessons.filter((l) => learner.completed[lessonKey(prev.slug, l.slug)]).length;
    if (prevDone === 0) return { status: "locked", done };
  }
  if (done === 0) return { status: "not-started", done };
  return { status: "in-progress", done };
}

const STATUS_LABEL: Record<ModuleStatus, { label: string; tone: "neutral" | "accent" | "good" | "butter" }> = {
  locked: { label: "Later", tone: "neutral" },
  "not-started": { label: "Not started", tone: "neutral" },
  "in-progress": { label: "In progress", tone: "accent" },
  completed: { label: "Completed", tone: "good" },
  mastered: { label: "Mastered", tone: "butter" },
};

function SyncCard() {
  const sync = useSyncMeta();
  const [busy, setBusy] = useState(false);

  const copy =
    sync.status === "synced"
      ? {
          icon: CloudCheck,
          title: "Backed up to the cloud",
          text: sync.lastSyncedAt
            ? `Last synced ${new Date(sync.lastSyncedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}. Lessons, notes and quiz history follow this private learner key across browsers.`
            : "Lessons, notes and quiz history follow this private learner key across browsers.",
        }
      : sync.status === "syncing"
        ? {
            icon: RefreshCw,
            title: "Syncing with the cloud…",
            text: "Sending your latest progress to the Tagling server. Keep learning — this finishes in the background.",
          }
        : sync.status === "offline"
          ? {
              icon: CloudOff,
              title: "Cloud backup is offline",
              text: `${sync.error ? `${sync.error}. ` : ""}Everything you've done is safe on this device and still works. We'll retry when the API is reachable.`,
            }
          : {
              icon: CloudCheck,
              title: "Saved on this device",
              text: "Your progress lives in this browser. Once you complete a lesson, quiz or challenge, it backs up automatically under your private learner key.",
            };
  const Icon = copy.icon;
  const dotClass =
    sync.status === "synced"
      ? "sync-dot is-synced"
      : sync.status === "syncing"
        ? "sync-dot is-syncing"
        : sync.status === "offline"
          ? "sync-dot is-offline"
          : "sync-dot";

  async function handleSync() {
    setBusy(true);
    try {
      await syncNow();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="sync-card">
      <span className="sync-card-icon" aria-hidden>
        <Icon size={20} className={sync.status === "syncing" || busy ? "spin" : undefined} />
      </span>
      <div className="sync-card-body">
        <div className="sync-card-title">
          <span className={dotClass} aria-hidden />
          {copy.title}
        </div>
        <p className="sync-card-text">{copy.text}</p>
        <div className="sync-card-actions">
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={handleSync}
            disabled={busy || sync.status === "syncing"}
          >
            <RefreshCw size={13} className={busy ? "spin" : undefined} aria-hidden />
            {busy ? "Syncing…" : "Sync now"}
          </button>
          <span className="sync-card-code">learner key · {sync.learnerKey ? `${sync.learnerKey.slice(0, 8)}…` : "pending"}</span>
          <Link href="/privacy" className="text-link" style={{ fontSize: 13 }}>
            How sync works
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LearnDashboard() {
  const learner = useLearner();
  const doneCount = Object.keys(learner.completed).length;
  const streak = currentStreak(learner);
  const avg = quizAverage(learner);
  const challengesPassed = passedChallengesCount(learner);
  const level = learnerLevel(learner);
  const weak = weakTopics(learner);
  const pct = percent(doneCount, totalLessons);

  const flat = course.modules.flatMap((mod) => mod.lessons.map((lesson) => ({ mod, lesson })));
  const nextUp = flat.find(({ mod, lesson }) => !learner.completed[lessonKey(mod.slug, lesson.slug)]) ?? flat[0]!;
  const continueTarget =
    learner.lastLessonKey && !learner.completed[learner.lastLessonKey]
      ? (() => {
          const [ms, ls] = learner.lastLessonKey.split("/");
          const mod = getModule(ms!);
          const lesson = mod?.lessons.find((l) => l.slug === ls);
          return mod && lesson ? { mod, lesson } : nextUp;
        })()
      : nextUp;
  const continueIndex = continueTarget.mod.lessons.indexOf(continueTarget.lesson) + 1;
  const resuming = Boolean(learner.lastLessonKey && !learner.completed[learner.lastLessonKey]);
  const allDone = doneCount >= totalLessons;

  const stats = [
    {
      icon: Flame,
      label: "Day streak",
      value: String(streak),
      note: streak > 0 ? "Keep it alive today" : "Complete a lesson or quiz today",
      tone: "tone-vermilion",
    },
    {
      icon: BookOpen,
      label: "Lessons done",
      value: String(doneCount),
      small: `/ ${totalLessons}`,
      note: `${pct}% of the course`,
      tone: "tone-sky",
    },
    {
      icon: ClipboardCheck,
      label: "Quiz average",
      value: learner.quizHistory.length ? `${avg}%` : "—",
      note: learner.quizHistory.length ? `${learner.quizHistory.length} quiz${learner.quizHistory.length === 1 ? "" : "zes"} taken` : "No quizzes yet",
      tone: "tone-butter",
    },
    {
      icon: Sparkles,
      label: "Challenges passed",
      value: String(challengesPassed),
      note: `${Object.keys(learner.challengeHistory).length} attempted`,
      tone: "tone-mint",
    },
  ];

  const savedNotes = Object.values(learner.notes).sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  );
  const savedEmpty = learner.bookmarks.length === 0 && savedNotes.length === 0;
  const recentChallenges = Object.values(learner.challengeHistory)
    .sort((a, b) => Date.parse(b.lastTriedAt) - Date.parse(a.lastTriedAt))
    .slice(0, 4);

  return (
    <main id="main" className="dash">
      <div className="wrap-wide">
        <div className="dash-hero">
          <div className="dash-hello">
            <p className="eyebrow">your dashboard</p>
            <h1 className="dash-title">
              {doneCount === 0
                ? "Start the journey"
                : allDone
                  ? "Every lesson done — bravo"
                  : `You're ${doneCount} lessons in`}
            </h1>
            <p className="dash-lead">
              {doneCount === 0 ? (
                <>
                  The path runs from your first tag to shipping a full-stack app.{" "}
                  <strong>Start with Welcome to HTML</strong> — it takes about 10 minutes.
                </>
              ) : (
                <>
                  {doneCount} of {totalLessons} lessons complete, {pct}% of the map. You&apos;re at{" "}
                  <strong>{level}</strong> level with {learner.xp.toLocaleString()} XP.
                </>
              )}
            </p>
            <div className="inline-row" style={{ marginTop: 6 }}>
              <Link
                href={lessonHref({ module: continueTarget.mod, lesson: continueTarget.lesson })}
                className="btn btn-primary btn-lg"
              >
                <Play size={17} aria-hidden />
                {doneCount === 0 ? "Begin lesson 1" : resuming ? "Continue lesson" : "Next lesson"}
              </Link>
              <Link href="/quiz" className="btn btn-outline btn-lg">
                <ClipboardCheck size={17} aria-hidden />
                Take a quiz
              </Link>
            </div>
          </div>
          <SyncCard />
        </div>

        <div className="stat-cards">
          {stats.map((s) => (
            <div key={s.label} className={cn("stat-card", s.tone)}>
              <div className="stat-card-top">
                <span className="stat-card-label">{s.label}</span>
                <span className="stat-card-icon" aria-hidden>
                  <s.icon size={16} />
                </span>
              </div>
              <div className="stat-card-value">
                {s.value}
                {s.small ? <small>{s.small}</small> : null}
              </div>
              <div className="stat-card-note">{s.note}</div>
            </div>
          ))}
        </div>

        <div className="dash-grid">
          {/* LEFT column */}
          <div className="dash-col">
            <section className="continue-card" aria-label="Up next">
              <div>
                <span className="continue-kicker">{resuming ? "Pick up where you left off" : "Up next"}</span>
                <h2 className="continue-title">{continueTarget.lesson.title}</h2>
                <p className="continue-meta">
                  {continueTarget.mod.title} · {continueTarget.lesson.duration} min · Lesson {continueIndex} of{" "}
                  {continueTarget.mod.lessons.length}
                </p>
                <p style={{ marginTop: 10, maxWidth: "58ch", color: "var(--band-muted)", fontSize: 14, lineHeight: 1.55 }}>
                  {continueTarget.lesson.summary}
                </p>
              </div>
              <div className="continue-actions">
                <Link
                  href={lessonHref({ module: continueTarget.mod, lesson: continueTarget.lesson })}
                  className="btn btn-primary"
                >
                  Open lesson
                  <ArrowRight size={15} aria-hidden />
                </Link>
                <Link href="/challenges" className="btn btn-outline">
                  Practise a challenge
                </Link>
              </div>
            </section>

            <section className="dash-card" aria-label="Learning path">
              <div className="dash-card-head">
                <h2 className="dash-card-title">
                  <BookOpen size={19} aria-hidden />
                  Your path
                </h2>
                <span className="sync-inline" style={{ marginLeft: "auto" }}>
                  {course.modules.length} modules · {totalLessons} lessons
                </span>
              </div>

              {course.modules.map((mod, i) => {
                const Icon = moduleIcon(mod.icon);
                const { status, done } = moduleStatus(mod, i, learner);
                const mPct = percent(done, mod.lessons.length);
                const target =
                  mod.lessons.find((l) => !learner.completed[lessonKey(mod.slug, l.slug)]) ??
                  mod.lessons[mod.lessons.length - 1]!;
                return (
                  <div key={mod.slug} id={`module-${mod.slug}`} className="path-module">
                    <div className="path-module-head">
                      <span className="path-module-icon" aria-hidden>
                        {status === "completed" || status === "mastered" ? <CheckCircle2 size={17} /> : <Icon size={17} />}
                      </span>
                      <Link
                        href={lessonHref({ module: mod, lesson: target })}
                        className="path-module-title"
                        style={{ textDecoration: "none", color: "inherit", minWidth: 0 }}
                      >
                        {i + 1}. {mod.title}
                      </Link>
                      <Badge tone={STATUS_LABEL[status].tone}>{STATUS_LABEL[status].label}</Badge>
                      <span className="path-module-count">
                        {done}/{mod.lessons.length}
                        {status !== "locked" && mPct > 0 ? ` · ${mPct}%` : ""}
                      </span>
                    </div>
                    <ol className="path-lessons">
                      {mod.lessons.map((lesson) => {
                        const key = lessonKey(mod.slug, lesson.slug);
                        const isDone = Boolean(learner.completed[key]);
                        const isNext = mod.slug === continueTarget.mod.slug && lesson.slug === continueTarget.lesson.slug;
                        return (
                          <li key={lesson.slug}>
                            <Link
                              href={lessonHref({ module: mod, lesson })}
                              className={cn("path-lesson", isDone && "is-done", isNext && "is-next")}
                              aria-current={isNext ? "step" : undefined}
                            >
                              <span className="path-lesson-icon" aria-hidden>
                                {isDone ? <CheckCircle2 size={15} /> : <Circle size={14} />}
                              </span>
                              <span className="path-lesson-title">{lesson.title}</span>
                              {isNext ? <Badge tone="accent">next</Badge> : null}
                              <span className="path-lesson-time">{lesson.duration}m</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                );
              })}
              <p className="tool-note" style={{ marginTop: 12 }}>
                <Sparkles size={14} aria-hidden />
                <span>
                  A module counts as mastered when every lesson is done and your quiz history shows a strong score in
                  that topic (or you pass the 30-question Mastery Exam for the final module).
                </span>
              </p>
            </section>

            <section className="dash-card" aria-label="Quiz history">
              <div className="dash-card-head">
                <h2 className="dash-card-title">
                  <History size={19} aria-hidden />
                  Quiz history
                </h2>
                <Link href="/quiz" className="text-link dash-card-action">
                  Take a quiz <ArrowRight size={13} aria-hidden />
                </Link>
              </div>
              {learner.quizHistory.length === 0 ? (
                <EmptyState
                  icon={<ClipboardCheck size={24} />}
                  title="No quizzes yet"
                  description="Take a quick 10-question quiz. It's graded on the server and explained answer by answer, so you know exactly what to revise."
                  action={
                    <Link href="/quiz" className="btn btn-primary btn-sm">
                      Start a quick quiz
                    </Link>
                  }
                />
              ) : (
                <div className="history-list">
                  {learner.quizHistory.slice(0, 6).map((q) => (
                    <div key={q.id} className="history-row">
                      <span className="history-score">
                        {q.score}/{q.total} · {q.percent}%
                      </span>
                      <span className="history-label">
                        {q.size}-question quiz · {formatTime(q.timeTakenSec)} · +{q.xpEarned} XP
                      </span>
                      <span className="history-date">{formatDate(q.takenAt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* RIGHT column */}
          <div className="dash-col">
            <section className="dash-card" aria-label="XP and level">
              <div className="dash-card-head">
                <h2 className="dash-card-title">
                  <GraduationCap size={19} aria-hidden />
                  XP &amp; level
                </h2>
                <Badge tone="accent">{level}</Badge>
              </div>
              <div className="stat-card-value" style={{ fontSize: "2.8rem" }}>
                {learner.xp.toLocaleString()}
                <small> XP</small>
              </div>
              <p className="radar-hint" style={{ marginTop: 8 }}>
                +25 per lesson · +40 per challenge passed · quiz XP graded on the server · bonus XP for
                achievements and exams.
              </p>
              <div className="progress progress-butter" style={{ marginTop: 12 }}>
                <span style={{ width: `${Math.max(4, Math.min(100, learner.xp / 20))}%` }} />
              </div>
            </section>

            <section className="dash-card" aria-label="Revision radar">
              <div className="dash-card-head">
                <h2 className="dash-card-title">
                  <Radar size={19} aria-hidden />
                  Revision radar
                </h2>
              </div>
              {weak.length === 0 ? (
                <p className="radar-hint">
                  Take a quiz and Pip will point at the topics worth revisiting — based on your real answers, not
                  guesses.
                </p>
              ) : (
                <div className="radar-list">
                  {weak.map((cat) => {
                    const modSlug = Object.entries(QUIZ_CATEGORY_BY_MODULE).find(([, c]) => c === cat)?.[0];
                    const mod = modSlug ? getModule(modSlug) : undefined;
                    return (
                      <div key={cat} className="radar-row">
                        <div className="radar-row-top">
                          <span>{categoryLabels[cat as keyof typeof categoryLabels] ?? cat}</span>
                          {mod ? (
                            <Link
                              href={lessonHref({ module: mod, lesson: mod.lessons[0]! })}
                              style={{ color: "var(--accent-text)", textDecoration: "underline" }}
                            >
                              Revise →
                            </Link>
                          ) : (
                            <span>review</span>
                          )}
                        </div>
                        <div className="progress progress-butter">
                          <span style={{ width: "100%" }} />
                        </div>
                      </div>
                    );
                  })}
                  <p className="radar-hint">Topics where you scored under 60% on a recent quiz.</p>
                </div>
              )}
            </section>

            <section className="dash-card" aria-label="Saved for later">
              <div className="dash-card-head">
                <h2 className="dash-card-title">
                  <Bookmark size={19} aria-hidden />
                  Saved for later
                </h2>
                {!savedEmpty ? (
                  <span className="sync-inline" style={{ marginLeft: "auto" }}>
                    {learner.bookmarks.length} bookmarks · {savedNotes.length} notes
                  </span>
                ) : null}
              </div>
              {savedEmpty ? (
                <p className="radar-hint">
                  Bookmark lessons to pin them here, and jot notes on any lesson — they stay private to your
                  learner key and sync with your progress.
                </p>
              ) : (
                <div className="saved-list">
                  {learner.bookmarks.slice(0, 6).map((key) => {
                    const [ms, ls] = key.split("/");
                    const mod = getModule(ms!);
                    const lesson = mod?.lessons.find((l) => l.slug === ls);
                    if (!mod || !lesson) return null;
                    return (
                      <div key={`b-${key}`} className="saved-item">
                        <Link href={lessonHref({ module: mod, lesson })} style={{ minWidth: 0 }}>
                          <Bookmark size={13} aria-hidden style={{ display: "inline", marginRight: 6, color: "var(--accent-text)" }} />
                          {lesson.title}
                          <span className="saved-module">{mod.title}</span>
                        </Link>
                        <button
                          type="button"
                          className="saved-remove"
                          onClick={() => toggleBookmark(mod.slug, lesson.slug)}
                          aria-label={`Remove bookmark from ${lesson.title}`}
                          title="Remove bookmark"
                        >
                          <BookmarkX size={15} aria-hidden />
                        </button>
                      </div>
                    );
                  })}
                  {savedNotes.slice(0, 4).map((note) => {
                    const [ms, ls] = note.key.split("/");
                    const mod = getModule(ms!);
                    const lesson = mod?.lessons.find((l) => l.slug === ls);
                    if (!mod || !lesson) return null;
                    return (
                      <div key={`n-${note.key}`} className="saved-item">
                        <Link href={lessonHref({ module: mod, lesson })} style={{ minWidth: 0 }}>
                          <NotebookPen size={13} aria-hidden style={{ display: "inline", marginRight: 6, color: "var(--sky-text)" }} />
                          {lesson.title}
                          <span className="saved-module">
                            note · {note.text.length > 64 ? `${note.text.slice(0, 64).trimEnd()}…` : note.text}
                          </span>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {recentChallenges.length > 0 ? (
              <section className="dash-card" aria-label="Recent challenges">
                <div className="dash-card-head">
                  <h2 className="dash-card-title">
                    <Sparkles size={19} aria-hidden />
                    Challenge log
                  </h2>
                  <Link href="/challenges" className="text-link dash-card-action">
                    All challenges <ArrowRight size={13} aria-hidden />
                  </Link>
                </div>
                <div className="history-list">
                  {recentChallenges.map((c) => (
                    <div key={c.id} className="history-row">
                      <Badge tone={c.passed ? "good" : "warn"}>{c.passed ? "passed" : `${c.attempts}× tried`}</Badge>
                      <span className="history-label">{c.title}</span>
                      <span className="history-date">{formatDate(c.lastTriedAt)}</span>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="dash-card" aria-label="Achievements">
              <div className="dash-card-head">
                <h2 className="dash-card-title">
                  <Trophy size={19} aria-hidden />
                  Achievements
                </h2>
                <span className="sync-inline" style={{ marginLeft: "auto" }}>
                  {learner.unlockedAchievements.length}/{ACHIEVEMENTS.length} earned
                </span>
              </div>
              <div className="ach-grid">
                {ACHIEVEMENTS.map((a) => {
                  const unlocked = learner.unlockedAchievements.includes(a.id);
                  const Icon = moduleIcon(a.icon);
                  return (
                    <div key={a.id} className={cn("ach-card", unlocked ? "is-earned" : "is-locked")}>
                      <span className="ach-icon" aria-hidden>
                        <Icon size={15} />
                      </span>
                      <span style={{ minWidth: 0 }}>
                        <span className="ach-name" style={{ display: "block" }}>
                          {a.title}
                        </span>
                        <span className="ach-desc" style={{ display: "block" }}>
                          {a.description} {unlocked ? `+${a.xp} XP` : ""}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
