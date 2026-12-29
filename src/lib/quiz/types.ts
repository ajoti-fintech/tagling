export type QuizCategory =
  | "foundations"
  | "structure"
  | "semantics"
  | "content"
  | "forms"
  | "accessibility"
  | "modern"
  | "scripting"
  | "components"
  | "css"
  | "javascript"
  | "react"
  | "backend"
  | "database"
  | "deploy";

export const categoryLabels: Record<QuizCategory, string> = {
  foundations: "HTML Foundations",
  structure: "Document Structure",
  semantics: "Semantic HTML",
  content: "Content & Media",
  forms: "Forms & Validation",
  accessibility: "Accessibility",
  modern: "Modern HTML",
  scripting: "HTML & Scripting",
  components: "Web Components",
  css: "CSS & Layout",
  javascript: "JavaScript Core",
  react: "React",
  backend: "Node, Express & APIs",
  database: "Databases & Postgres",
  deploy: "Shipping & Deploy"
};

export type QuizDifficulty = "easy" | "medium" | "hard";

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: QuizDifficulty;
  question: string;
  /** Exactly 4 options. */
  options: string[];
  /** Index of the correct option. */
  answer: number;
  explanation: string;
  /** Revision pointer. */
  lesson: { module: string; lesson: string };
}

/** Wire format sent to the browser — answer and explanation withheld. */
export interface PublicQuestion {
  id: string;
  category: QuizCategory;
  difficulty: QuizDifficulty;
  question: string;
  options: string[];
}

export interface QuizAnswer {
  questionId: string;
  /** chosen option index, or -1 for unanswered */
  choice: number;
}

export interface QuizResultDetail {
  questionId: string;
  category: QuizCategory;
  difficulty: QuizDifficulty;
  question: string;
  options: string[];
  correctIndex: number;
  chosenIndex: number;
  correct: boolean;
  explanation: string;
  lesson: { module: string; lesson: string };
}

export interface QuizGradeResult {
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  xpEarned: number;
  details: QuizResultDetail[];
  categoryBreakdown: { category: QuizCategory; correct: number; total: number }[];
  weakCategories: QuizCategory[];
  strongCategories: QuizCategory[];
}
