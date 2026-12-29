"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  RotateCcw,
  Trophy,
} from "lucide-react";
import {
  completeLesson,
  lessonKey,
  markLessonSeen,
  toggleBookmark,
  uncompleteLesson,
  useLearner,
} from "@/lib/state/learner";
import type { LessonRef } from "@/lib/curriculum/types";
import { lessonHref } from "@/lib/curriculum";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

export function LessonTracker({ moduleSlug, lessonSlug }: { moduleSlug: string; lessonSlug: string }) {
  // Records "seen this lesson today" (drives streaks & last-visited) on mount.
  useEffect(() => {
    markLessonSeen(moduleSlug, lessonSlug);
  }, [moduleSlug, lessonSlug]);
  return null;
}

export function LessonActions({
  refModule,
  refLesson,
}: {
  refModule: LessonRef["module"];
  refLesson: LessonRef["lesson"];
}) {
  const learner = useLearner();
  const key = lessonKey(refModule.slug, refLesson.slug);
  const done = Boolean(learner.completed[key]);
  const bookmarked = learner.bookmarks.includes(key);
  const [justCompleted, setJustCompleted] = useState(false);

  function toggleComplete() {
    if (done) {
      uncompleteLesson(refModule.slug, refLesson.slug);
      return;
    }
    completeLesson(refModule.slug, refLesson.slug);
    setJustCompleted(true);
    window.setTimeout(() => setJustCompleted(false), 3200);
  }

  return (
    <div className="lesson-complete-bar">
      <div className="lesson-complete-info">
        <strong>{done ? "Lesson complete" : "Finished reading?"}</strong>
        <span>
          {done
            ? "Nicely done. It's saved to your progress and syncs with your learner key."
            : "Mark it complete to bank +25 XP and keep your streak alive."}
        </span>
      </div>
      <div className="lesson-actions">
        <Button onClick={toggleComplete} variant={done ? "soft" : "primary"} aria-pressed={done}>
          {done ? <RotateCcw size={16} aria-hidden /> : <CheckCircle2 size={16} aria-hidden />}
          {done ? "Mark as not complete" : "Mark complete · +25 XP"}
        </Button>
        <Button
          variant="outline"
          onClick={() => toggleBookmark(refModule.slug, refLesson.slug)}
          aria-pressed={bookmarked}
        >
          {bookmarked ? (
            <BookmarkCheck size={16} aria-hidden style={{ color: "var(--accent-text)" }} />
          ) : (
            <Bookmark size={16} aria-hidden />
          )}
          {bookmarked ? "Bookmarked" : "Bookmark"}
        </Button>
      </div>
      {justCompleted ? (
        <p
          role="status"
          style={{
            flexBasis: "100%",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            margin: 0,
            color: "var(--good)",
            fontSize: 13.5,
            fontWeight: 700,
          }}
        >
          <Trophy size={15} aria-hidden />
          +25 XP banked. On to the next one?
        </p>
      ) : null}
    </div>
  );
}

export function PrevNextNav({ prev, next }: { prev?: LessonRef; next?: LessonRef }) {
  return (
    <nav className="lesson-pager" aria-label="Lesson pagination">
      {prev ? (
        <Link href={lessonHref(prev)} className="lesson-pager-link">
          <span className="lesson-pager-label" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <ArrowLeft size={13} aria-hidden />
            Previous
          </span>
          <span className="lesson-pager-title">{prev.lesson.title}</span>
        </Link>
      ) : (
        <span className="lesson-pager-link is-empty" aria-hidden />
      )}
      {next ? (
        <Link href={lessonHref(next)} className="lesson-pager-link is-next">
          <span className="lesson-pager-label" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            Next lesson
            <ArrowRight size={13} aria-hidden />
          </span>
          <span className="lesson-pager-title">{next.lesson.title}</span>
        </Link>
      ) : (
        <Link href="/quiz" className="lesson-pager-link is-next">
          <span className="lesson-pager-label" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            Course end
            <Trophy size={13} aria-hidden />
          </span>
          <span className="lesson-pager-title">Test yourself with a quiz</span>
        </Link>
      )}
    </nav>
  );
}

/** Small helper so pages can show a compact "done" style without duplicating logic. */
export function isLessonDone(moduleSlug: string, lessonSlug: string, completed: Record<string, unknown>): boolean {
  return Boolean(completed[lessonKey(moduleSlug, lessonSlug)]);
}
