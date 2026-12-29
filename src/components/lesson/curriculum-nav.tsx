"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ChevronDown, Compass } from "lucide-react";
import { course, lessonHref, totalLessons } from "@/lib/curriculum";
import { lessonKey, useLearner } from "@/lib/state/learner";
import { moduleIcon } from "@/components/module-icon";
import { cn, percent } from "@/lib/utils";

/**
 * Sticky curriculum rail for lesson pages. Modules expand like a
 * table of contents; nothing is gated — the path is advice, not a wall.
 */
export function CurriculumNav({
  activeModule,
  activeLesson,
}: {
  activeModule: string;
  activeLesson: string;
}) {
  const learner = useLearner();
  const doneCount = Object.keys(learner.completed).length;
  const [openModule, setOpenModule] = useState<string | null>(activeModule);
  const pct = percent(doneCount, totalLessons);

  return (
    <nav className="lesson-nav" aria-label="Course curriculum">
      <div className="lesson-nav-head">
        <span className="lesson-nav-title">The path</span>
        <span style={{ fontFamily: "var(--font-mono-stack)", fontSize: 11, fontWeight: 700, color: "var(--muted)" }}>
          {doneCount}/{totalLessons} · {pct}%
        </span>
      </div>
      <div className="progress progress-sky" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Course progress" style={{ marginBottom: 16 }}>
        <span style={{ width: `${pct}%` }} />
      </div>

      {course.modules.map((mod, mi) => {
        const Icon = moduleIcon(mod.icon);
        const isOpen = openModule === mod.slug;
        const done = mod.lessons.filter((l) => learner.completed[lessonKey(mod.slug, l.slug)]).length;
        const complete = done === mod.lessons.length;
        const isActiveMod = mod.slug === activeModule;
        return (
          <div key={mod.slug} className="lesson-nav-module">
            <button
              type="button"
              onClick={() => setOpenModule(isOpen ? null : mod.slug)}
              aria-expanded={isOpen}
              className="lesson-nav-module-title"
              style={{
                width: "100%",
                border: 0,
                borderRadius: 8,
                background: isActiveMod && !isOpen ? "var(--paper-2)" : "transparent",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  flex: "none",
                  width: 22,
                  height: 22,
                  display: "grid",
                  placeItems: "center",
                  border: "1.5px solid var(--line-mid)",
                  borderRadius: 6,
                  background: complete ? "var(--good-soft)" : "var(--card)",
                  color: complete ? "var(--good)" : "var(--ink)",
                }}
                aria-hidden
              >
                {complete ? <Check size={12} strokeWidth={3} /> : <Icon size={12} />}
              </span>
              <span style={{ flex: 1, minWidth: 0, textTransform: "none", letterSpacing: 0 }}>
                {mi + 1}. {mod.title}
                <span style={{ display: "block", color: "var(--faint)", fontWeight: 500 }}>
                  {done}/{mod.lessons.length} lessons
                </span>
              </span>
              <ChevronDown
                size={14}
                aria-hidden
                style={{ flex: "none", transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.15s ease" }}
              />
            </button>

            {isOpen ? (
              <ol className="lesson-nav-list">
                {mod.lessons.map((lesson) => {
                  const key = lessonKey(mod.slug, lesson.slug);
                  const isDone = Boolean(learner.completed[key]);
                  const isCurrent = mod.slug === activeModule && lesson.slug === activeLesson;
                  return (
                    <li key={lesson.slug}>
                      <Link
                        href={lessonHref({ module: mod, lesson })}
                        aria-current={isCurrent ? "page" : undefined}
                        className={cn("lesson-nav-link", isCurrent && "is-current", isDone && !isCurrent && "is-done")}
                      >
                        <span className="lesson-nav-dot" aria-hidden>
                          {isDone ? <Check size={9} strokeWidth={4} /> : null}
                        </span>
                        <span style={{ flex: 1, minWidth: 0 }}>{lesson.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            ) : null}
          </div>
        );
      })}

      <p
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 8,
          marginTop: 8,
          padding: "10px 11px",
          border: "1.5px dashed var(--line-mid)",
          borderRadius: 10,
          color: "var(--muted)",
          fontSize: 12,
          lineHeight: 1.5,
        }}
      >
        <Compass size={14} aria-hidden style={{ flex: "none", marginTop: 2 }} />
        Nothing is locked. Jump around — the order is a suggestion, not a rule.
      </p>
    </nav>
  );
}
