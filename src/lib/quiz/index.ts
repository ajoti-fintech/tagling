import { bank1 } from "./bank-1";
import { bank2 } from "./bank-2";
import { bank3 } from "./bank-3";
import { categoryLabels, type PublicQuestion, type QuizAnswer, type QuizGradeResult, type QuizQuestion } from "./types";
import { seededShuffle } from "../utils";

export const questionBank: QuizQuestion[] = [...bank1, ...bank2, ...bank3];

export const quizPresets = [
  {
    size: 10,
    name: "Quick Quiz",
    description: "A fast knowledge check across every module.",
    minutes: 6,
    xpBonus: 0,
  },
  {
    size: 20,
    name: "Assessment",
    description: "A balanced exam-style assessment of the full curriculum.",
    minutes: 12,
    xpBonus: 10,
  },
  {
    size: 30,
    name: "Mastery Exam",
    description: "The 30-question full-stack mastery exam. 70% to pass.",
    minutes: 20,
    xpBonus: 25,
  },
  {
    size: 50,
    name: "Full Challenge",
    description: "Every question we have. The definitive endurance test.",
    minutes: 32,
    xpBonus: 50,
  },
] as const;

const bankById = new Map(questionBank.map((q) => [q.id, q]));

/**
 * Select questions for a quiz deterministically from a seed.
 * Balances categories by round-robining through shuffled category pools.
 */
export function selectQuestions(size: number, seed: number): PublicQuestion[] {
  const target = Math.min(size, questionBank.length);
  const byCategory = new Map<string, QuizQuestion[]>();
  for (const q of questionBank) {
    const list = byCategory.get(q.category) ?? [];
    list.push(q);
    byCategory.set(q.category, list);
  }
  const pools = [...byCategory.entries()].map(([cat, qs], i) => ({
    cat,
    qs: seededShuffle(qs, seed + i * 7919),
    cursor: 0,
  }));
  const picked: QuizQuestion[] = [];
  let round = 0;
  while (picked.length < target) {
    let advanced = false;
    for (const pool of pools) {
      if (picked.length >= target) break;
      if (pool.cursor < pool.qs.length) {
        picked.push(pool.qs[pool.cursor++]);
        advanced = true;
      }
    }
    if (!advanced || round++ > 500) break;
  }
  return seededShuffle(picked, seed + 31337).map((q) => ({
    id: q.id,
    category: q.category,
    difficulty: q.difficulty,
    question: q.question,
    options: q.options,
  }));
}

/** Server-side grading — the only place scores are computed. */
export function gradeQuiz(answers: QuizAnswer[]): QuizGradeResult {
  const details: QuizGradeResult["details"] = [];
  let score = 0;
  const catTotals = new Map<string, { correct: number; total: number }>();

  for (const a of answers) {
    const q = bankById.get(a.questionId);
    if (!q) continue;
    const correct = a.choice === q.answer;
    if (correct) score++;
    const bucket = catTotals.get(q.category) ?? { correct: 0, total: 0 };
    bucket.total++;
    if (correct) bucket.correct++;
    catTotals.set(q.category, bucket);
    details.push({
      questionId: q.id,
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
      options: q.options,
      correctIndex: q.answer,
      chosenIndex: a.choice,
      correct,
      explanation: q.explanation,
      lesson: q.lesson,
    });
  }

  const total = details.length;
  const percent = total ? Math.round((score / total) * 100) : 0;
  const categoryBreakdown = [...catTotals.entries()].map(([category, v]) => ({
    category: category as QuizGradeResult["weakCategories"][number],
    correct: v.correct,
    total: v.total,
  }));

  const weakCategories = categoryBreakdown
    .filter((c) => c.total >= 2 && c.correct / c.total < 0.6)
    .sort((a, b) => a.correct / a.total - b.correct / b.total)
    .map((c) => c.category);
  const strongCategories = categoryBreakdown
    .filter((c) => c.total >= 2 && c.correct / c.total >= 0.8)
    .map((c) => c.category);

  // XP: 4 per correct answer + size/pass bonuses (server-authoritative).
  const xpEarned = score * 4 + (percent >= 70 && total >= 30 ? 25 : 0) + (total >= 50 && percent >= 70 ? 25 : 0);

  return {
    score,
    total,
    percent,
    passed: percent >= 70,
    xpEarned,
    details,
    categoryBreakdown,
    weakCategories,
    strongCategories,
  };
}

export { categoryLabels };
