export type LessonLevel = "beginner" | "intermediate" | "advanced";

export type LessonBlock =
  | { type: "text"; html: string }
  | {
      type: "code";
      language: "html" | "css" | "js" | "jsx" | "ts" | "sql" | "json" | "bash";
      title?: string;
      code: string;
      /** Offer an "Open in Playground" action. */
      runnable?: boolean;
    }
  | { type: "note"; tone: "tip" | "warning" | "info"; title: string; html: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | {
      type: "demo";
      title: string;
      description?: string;
      html: string;
      css?: string;
      js?: string;
      height?: number;
    };

export interface LessonExercise {
  title: string;
  instructions: string;
  starterCode: string;
  solution: string;
  hints: string[];
}

export interface Lesson {
  slug: string;
  title: string;
  summary: string;
  /** Estimated completion time in minutes. */
  duration: number;
  level: LessonLevel;
  objectives: string[];
  blocks: LessonBlock[];
  exercise: LessonExercise;
  keyTakeaways: string[];
  /** Extra search keywords. */
  keywords: string[];
}

export interface Module {
  slug: string;
  order: number;
  title: string;
  tagline: string;
  description: string;
  /** Lucide icon key resolved in the UI layer. */
  icon: string;
  level: LessonLevel;
  lessons: Lesson[];
}

export interface Course {
  title: string;
  modules: Module[];
}

export interface LessonRef {
  module: Module;
  lesson: Lesson;
  moduleIndex: number;
  lessonIndex: number;
}
