"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bot, ListChecks, NotebookPen, X } from "lucide-react";
import { CurriculumNav } from "@/components/lesson/curriculum-nav";
import { NotesEditor, PipTutor } from "@/components/pip-panel";
import { totalLessons } from "@/lib/curriculum";
import { useLearner } from "@/lib/state/learner";
import { percent } from "@/lib/utils";

interface Props {
  moduleSlug: string;
  lessonSlug: string;
  lessonTitle: string;
}

type Sheet = "curriculum" | "tools" | null;

/**
 * Lesson top bar (client): back link, live progress, and the drawer buttons
 * that open the curriculum or the Pip + notes sheet on narrower screens.
 */
export function LessonTopbar({ moduleSlug, lessonSlug, lessonTitle }: Props) {
  const learner = useLearner();
  const [sheet, setSheet] = useState<Sheet>(null);
  const doneCount = Object.keys(learner.completed).length;
  const pct = percent(doneCount, totalLessons);

  // Close the sheet when navigating to another lesson.
  useEffect(() => {
    setSheet(null);
  }, [moduleSlug, lessonSlug]);

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheet(null);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [sheet]);

  return (
    <>
      <div className="lesson-topbar">
        <div className="lesson-topbar-inner">
          <Link href="/learn" className="lesson-back">
            <ArrowLeft size={15} aria-hidden />
            Dashboard
          </Link>
          <div className="lesson-topbar-progress">
            <div
              className="progress progress-sky"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label="Course progress"
              style={{ flex: 1, maxWidth: 200, height: 10 }}
            >
              <span style={{ width: `${pct}%` }} />
            </div>
            <span>
              {doneCount}/{totalLessons} lessons
            </span>
          </div>
          <div className="lesson-topbar-title">{lessonTitle}</div>
          <div className="lesson-topbar-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm lesson-drawer-btn"
              onClick={() => setSheet("curriculum")}
              aria-haspopup="dialog"
            >
              <ListChecks size={15} aria-hidden />
              Lessons
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm lesson-drawer-btn"
              onClick={() => setSheet("tools")}
              aria-haspopup="dialog"
            >
              <Bot size={15} aria-hidden />
              Ask Pip
            </button>
          </div>
        </div>
      </div>

      {sheet ? (
        <div
          className={`lesson-sheet-layer ${sheet === "curriculum" ? "is-left" : "is-right"}`}
          role="dialog"
          aria-modal="true"
          aria-label={sheet === "curriculum" ? "Course curriculum" : "Pip tutor and notes"}
        >
          <button
            type="button"
            className="lesson-sheet-backdrop"
            aria-label="Close panel"
            tabIndex={-1}
            onClick={() => setSheet(null)}
          />
          <div className="lesson-sheet">
            <div className="lesson-sheet-head">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                {sheet === "curriculum" ? <ListChecks size={18} aria-hidden /> : <NotebookPen size={18} aria-hidden />}
                {sheet === "curriculum" ? "Lessons" : "Pip & notes"}
              </span>
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                onClick={() => setSheet(null)}
                aria-label="Close panel"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <div className="lesson-sheet-body">
              {sheet === "curriculum" ? (
                <CurriculumNav activeModule={moduleSlug} activeLesson={lessonSlug} />
              ) : (
                <div className="lesson-aside-stack">
                  <PipTutor moduleSlug={moduleSlug} lessonSlug={lessonSlug} lessonTitle={lessonTitle} />
                  <NotesEditor moduleSlug={moduleSlug} lessonSlug={lessonSlug} />
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

/** Desktop right rail: Pip tutor + notes, sticky beside the lesson. */
export function LessonSideRail({ moduleSlug, lessonSlug, lessonTitle }: Props) {
  return (
    <aside className="lesson-aside" aria-label="Pip tutor and notes">
      <div className="lesson-aside-stack">
        <PipTutor moduleSlug={moduleSlug} lessonSlug={lessonSlug} lessonTitle={lessonTitle} />
        <NotesEditor moduleSlug={moduleSlug} lessonSlug={lessonSlug} />
      </div>
    </aside>
  );
}
