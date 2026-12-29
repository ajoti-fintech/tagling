import type { Course, Lesson, LessonRef, Module } from "./types";
import { foundations, documentStructure, semanticHtml } from "./modules-1-3";
import { content, forms, accessibility } from "./modules-4-6";
import { modernHtml, interactiveApis, webComponents, mastery } from "./modules-7-10";
import { cssLayout } from "./modules-11";
import { javascriptCore } from "./modules-12";
import { react } from "./modules-13";
import { nodeApis } from "./modules-14";
import { databases } from "./modules-15";
import { deployFullstack } from "./modules-16";

export const course: Course = {
  title: "Tagling: From First Tag to Full Stack",
  modules: [
    foundations,
    documentStructure,
    semanticHtml,
    content,
    forms,
    accessibility,
    cssLayout,
    modernHtml,
    javascriptCore,
    interactiveApis,
    webComponents,
    react,
    nodeApis,
    databases,
    deployFullstack,
    mastery,
  ],
};

export interface Phase {
  id: string;
  label: string;
  kicker: string;
  blurb: string;
  moduleSlugs: string[];
  /** One of the brand accents used by the trail index. */
  tone: "vermilion" | "sky" | "butter" | "ink";
}

export const phases: Phase[] = [
  {
    id: "markup",
    label: "Markup & Meaning",
    kicker: "Phase 1 · The document",
    blurb: "Tags, structure, content, forms and accessibility — the layer every screen reader, crawler and browser agrees on.",
    moduleSlugs: ["foundations", "document-structure", "semantic-html", "content", "forms", "accessibility"],
    tone: "vermilion",
  },
  {
    id: "style-logic",
    label: "Style & Logic",
    kicker: "Phase 2 · The browser",
    blurb: "CSS layout, modern HTML primitives, JavaScript, the DOM and web components — making pages look right and think for themselves.",
    moduleSlugs: ["css-layout", "modern-html", "javascript-core", "interactive-apis", "web-components"],
    tone: "sky",
  },
  {
    id: "full-stack",
    label: "The Full-Stack Engine",
    kicker: "Phase 3 · The server",
    blurb: "React on the front, Node and Express behind it, PostgreSQL underneath — the three pieces of a real application.",
    moduleSlugs: ["react", "node-apis", "databases"],
    tone: "butter",
  },
  {
    id: "launch",
    label: "Launch & Mastery",
    kicker: "Phase 4 · The internet",
    blurb: "Configuration, deployment, a pre-flight checklist and a capstone that puts your whole stack online.",
    moduleSlugs: ["deploy-fullstack", "mastery"],
    tone: "ink",
  },
];

export const allLessons: LessonRef[] = course.modules.flatMap((module, moduleIndex) =>
  module.lessons.map((lesson, lessonIndex) => ({ module, lesson, moduleIndex, lessonIndex })),
);

export const totalLessons = allLessons.length;
export const courseMinutes = allLessons.reduce((sum, ref) => sum + ref.lesson.duration, 0);

export function getModule(slug: string): Module | undefined {
  return course.modules.find((m) => m.slug === slug);
}

export function getLesson(moduleSlug: string, lessonSlug: string): LessonRef | undefined {
  const module = getModule(moduleSlug);
  if (!module) return undefined;
  const lesson = module.lessons.find((l) => l.slug === lessonSlug);
  if (!lesson) return undefined;
  const lessonIndex = module.lessons.indexOf(lesson);
  const moduleIndex = course.modules.indexOf(module);
  return { module, lesson, moduleIndex, lessonIndex };
}

export function lessonHref(ref: { module: Module; lesson: Lesson }): string {
  return `/learn/${ref.module.slug}/${ref.lesson.slug}`;
}

export function getAdjacentLessons(ref: LessonRef): { prev?: LessonRef; next?: LessonRef } {
  const flat = allLessons.findIndex(
    (r) => r.module.slug === ref.module.slug && r.lesson.slug === ref.lesson.slug,
  );
  return {
    prev: flat > 0 ? allLessons[flat - 1] : undefined,
    next: flat >= 0 && flat < allLessons.length - 1 ? allLessons[flat + 1] : undefined,
  };
}

export function getPhaseForModule(moduleSlug: string): Phase | undefined {
  return phases.find((p) => p.moduleSlugs.includes(moduleSlug));
}

/** Overall position of a module across the course, 1-based. */
export function modulePosition(moduleSlug: string): number {
  return course.modules.findIndex((m) => m.slug === moduleSlug) + 1;
}

export function totalModules(): number {
  return course.modules.length;
}

export interface SearchDoc {
  kind: "lesson" | "module";
  title: string;
  description: string;
  href: string;
  level: Lesson["level"];
  moduleTitle: string;
  haystack: string;
}

export function buildSearchIndex(): SearchDoc[] {
  const docs: SearchDoc[] = [];
  for (const module of course.modules) {
    docs.push({
      kind: "module",
      title: module.title,
      description: module.tagline,
      href: `/learn#module-${module.slug}`,
      level: module.level,
      moduleTitle: module.title,
      haystack: `${module.title} ${module.tagline} ${module.description}`.toLowerCase(),
    });
    for (const lesson of module.lessons) {
      docs.push({
        kind: "lesson",
        title: lesson.title,
        description: lesson.summary,
        href: `/learn/${module.slug}/${lesson.slug}`,
        level: lesson.level,
        moduleTitle: module.title,
        haystack:
          `${lesson.title} ${lesson.summary} ${module.title} ${lesson.keywords.join(" ")} ${lesson.objectives.join(" ")}`.toLowerCase(),
      });
    }
  }
  return docs;
}

/** Flatten lesson text content for AI context (length-bounded). */
export function lessonContext(ref: LessonRef, maxChars = 2400): string {
  const parts: string[] = [];
  parts.push(`Module: ${ref.module.title} — Lesson: ${ref.lesson.title}`);
  parts.push(`Summary: ${ref.lesson.summary}`);
  for (const block of ref.lesson.blocks) {
    if (block.type === "text" || block.type === "note") {
      parts.push(stripTags(block.html));
    } else if (block.type === "code") {
      parts.push(`Code example (${block.language}):\n${block.code}`);
    } else if (block.type === "list") {
      parts.push(block.items.map((i) => `- ${stripTags(i)}`).join("\n"));
    } else if (block.type === "table") {
      parts.push(block.head.join(" | ") + "\n" + block.rows.map((r) => r.join(" | ")).join("\n"));
    }
    if (parts.join("\n").length > maxChars) break;
  }
  return parts.join("\n").slice(0, maxChars);
}

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}
