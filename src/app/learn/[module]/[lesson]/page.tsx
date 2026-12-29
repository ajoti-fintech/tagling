import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Bookmark,
  Clock,
  GraduationCap,
  Layers,
  ListChecks,
  Sparkles,
} from "lucide-react";
import { allLessons, getAdjacentLessons, getLesson } from "@/lib/curriculum";
import { Badge } from "@/components/ui";
import { BlocksRenderer } from "@/components/lesson/blocks-renderer";
import { CurriculumNav } from "@/components/lesson/curriculum-nav";
import { LessonActions, LessonTracker, PrevNextNav } from "@/components/lesson/lesson-actions";
import { LessonSideRail, LessonTopbar } from "@/components/lesson/side-panel";
import { ExerciseCard } from "@/components/lesson/exercise-card";

interface PageProps {
  params: Promise<{ module: string; lesson: string }>;
}

export function generateStaticParams() {
  return allLessons.map((ref) => ({ module: ref.module.slug, lesson: ref.lesson.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { module: m, lesson: l } = await params;
  const ref = getLesson(m, l);
  if (!ref) return { title: "Lesson not found" };
  return {
    title: `${ref.lesson.title} — ${ref.module.title}`,
    description: ref.lesson.summary,
    alternates: { canonical: `/learn/${m}/${l}` },
    openGraph: {
      title: `${ref.lesson.title} · Tagling`,
      description: ref.lesson.summary,
      type: "article",
    },
  };
}

const LEVEL_TONE = { beginner: "good", intermediate: "warn", advanced: "bad" } as const;

export default async function LessonPage({ params }: PageProps) {
  const { module: m, lesson: l } = await params;
  const ref = getLesson(m, l);
  if (!ref) notFound();
  const { prev, next } = getAdjacentLessons(ref);
  const total = ref.module.lessons.length;

  return (
    <div className="lesson-page">
      <LessonTracker moduleSlug={ref.module.slug} lessonSlug={ref.lesson.slug} />
      <LessonTopbar
        moduleSlug={ref.module.slug}
        lessonSlug={ref.lesson.slug}
        lessonTitle={ref.lesson.title}
      />

      <div className="lesson-shell">
        <CurriculumNav activeModule={ref.module.slug} activeLesson={ref.lesson.slug} />

        <main id="main" className="lesson-main">
          <nav aria-label="Breadcrumb" className="lesson-breadcrumb">
            <Link href="/learn">Learn</Link>
            <span className="lesson-breadcrumb-sep" aria-hidden>
              /
            </span>
            <span>{ref.module.title}</span>
            <span className="lesson-breadcrumb-sep" aria-hidden>
              /
            </span>
            <span aria-current="page" style={{ color: "var(--ink)" }}>
              {ref.lesson.title}
            </span>
          </nav>

          <header className="lesson-head anim-rise">
            <div className="lesson-kicker">
              <Badge tone={LEVEL_TONE[ref.lesson.level]}>{ref.lesson.level}</Badge>
              <Badge tone="neutral">
                <Clock size={11} aria-hidden />
                {ref.lesson.duration} min
              </Badge>
              <Badge tone="sky">
                <Layers size={11} aria-hidden />
                Lesson {ref.lessonIndex + 1} of {total}
              </Badge>
            </div>
            <h1 className="lesson-title">{ref.lesson.title}</h1>
            <p className="lesson-summary">{ref.lesson.summary}</p>
            <div className="lesson-meta">
              <span className="lesson-meta-item">
                <Sparkles size={12} aria-hidden />
                {ref.module.title}
              </span>
              <span className="lesson-meta-item">
                <ListChecks size={12} aria-hidden />
                {ref.lesson.objectives.length} objectives
              </span>
              <span className="lesson-meta-item">
                <GraduationCap size={12} aria-hidden />
                {ref.module.level} track
              </span>
            </div>
          </header>

          <section className="lesson-objectives" aria-label="Learning objectives">
            <h2 className="lesson-objectives-title">After this lesson you can…</h2>
            <ul>
              {ref.lesson.objectives.map((obj) => (
                <li key={obj}>
                  <ListChecks size={15} aria-hidden />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="lesson-body">
            <BlocksRenderer blocks={ref.lesson.blocks} />
          </div>

          <section className="lesson-takeaways" aria-label="Key takeaways">
            <h2 className="lesson-takeaways-title">
              <Bookmark size={17} aria-hidden />
              Key takeaways
            </h2>
            <ul>
              {ref.lesson.keyTakeaways.map((t) => (
                <li key={t}>
                  <Sparkles size={14} aria-hidden />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </section>

          <ExerciseCard exercise={ref.lesson.exercise} moduleSlug={ref.module.slug} />

          <LessonActions refModule={ref.module} refLesson={ref.lesson} />
          <PrevNextNav prev={prev} next={next} />
        </main>

        <LessonSideRail
          moduleSlug={ref.module.slug}
          lessonSlug={ref.lesson.slug}
          lessonTitle={ref.lesson.title}
        />
      </div>
    </div>
  );
}
