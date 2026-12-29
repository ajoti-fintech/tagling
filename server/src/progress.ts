/**
 * Cloud backup of learner progress.
 *
 * The learner's browser owns the source of truth (a local UUID key + local
 * state). The server keeps a merged copy so switching devices can restore it.
 * Merging is additive and idempotent: completing lessons, bookmarking, taking
 * notes/quizzes, and earning achievements all survive; XP takes the higher
 * value so replays can never lower it.
 */

export interface CompletedLesson {
  moduleSlug: string;
  lessonSlug: string;
  completedAt: string;
}

export interface LessonNote {
  key: string;
  text: string;
  updatedAt: string;
}

export interface QuizHistoryEntry {
  id: string;
  size: number;
  score: number;
  total: number;
  percent: number;
  timeTakenSec: number;
  xpEarned: number;
  weakCategories: string[];
  strongCategories: string[];
  takenAt: string;
}

export interface ChallengeHistoryEntry {
  id: string;
  title: string;
  difficulty: string;
  source: "builtin" | "ai";
  attempts: number;
  passed: boolean;
  lastTriedAt: string;
}

export interface ProgressState {
  version: 1;
  completed: Record<string, CompletedLesson>;
  bookmarks: string[];
  notes: Record<string, LessonNote>;
  quizHistory: QuizHistoryEntry[];
  challengeHistory: Record<string, ChallengeHistoryEntry>;
  unlockedAchievements: string[];
  xp: number;
  activeDays: string[];
  lastLessonKey?: string;
  aiChatNudged?: boolean;
}

export function learnerKeyValid(key: string): boolean {
  return /^[a-zA-Z0-9_-]{8,64}$/.test(key);
}

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}

function iso(v: unknown, fallback = new Date(0).toISOString()): string {
  if (typeof v === "string" && !Number.isNaN(Date.parse(v))) return new Date(v).toISOString();
  return fallback;
}

function slugKey(v: unknown): string {
  return typeof v === "string" && /^[a-z0-9-]{1,48}\/[a-z0-9-]{1,64}$/.test(v) ? v : "";
}

function int(v: unknown, min: number, max: number): number {
  const n = typeof v === "number" && Number.isFinite(v) ? Math.floor(v) : 0;
  return Math.min(max, Math.max(min, n));
}

function stringList(v: unknown, itemMax: number, countMax: number): string[] {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const item of v) {
    if (typeof item !== "string") continue;
    const s = item.slice(0, itemMax);
    if (s && !out.includes(s)) out.push(s);
    if (out.length >= countMax) break;
  }
  return out;
}

export function emptyState(): ProgressState {
  return {
    version: 1,
    completed: {},
    bookmarks: [],
    notes: {},
    quizHistory: [],
    challengeHistory: {},
    unlockedAchievements: [],
    xp: 0,
    activeDays: [],
  };
}

/** Coerce arbitrary JSON into a bounded, well-formed ProgressState. */
export function sanitizeState(input: unknown): ProgressState {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out = emptyState();

  const completed = raw.completed;
  if (completed && typeof completed === "object" && !Array.isArray(completed)) {
    let n = 0;
    for (const [key, value] of Object.entries(completed as Record<string, unknown>)) {
      if (n >= 500) break;
      const k = slugKey(key);
      if (!k || !value || typeof value !== "object") continue;
      const v = value as Record<string, unknown>;
      const [moduleSlug, lessonSlug] = k.split("/");
      out.completed[k] = {
        moduleSlug: str(v.moduleSlug, 48) || moduleSlug!,
        lessonSlug: str(v.lessonSlug, 64) || lessonSlug!,
        completedAt: iso(v.completedAt),
      };
      n++;
    }
  }

  out.bookmarks = stringList(raw.bookmarks, 96, 500).filter(Boolean);

  const notes = raw.notes;
  if (notes && typeof notes === "object" && !Array.isArray(notes)) {
    let n = 0;
    for (const [key, value] of Object.entries(notes as Record<string, unknown>)) {
      if (n >= 500) break;
      const k = slugKey(key);
      if (!k || !value || typeof value !== "object") continue;
      const v = value as Record<string, unknown>;
      const text = str(v.text, 4000);
      if (!text.trim()) continue;
      out.notes[k] = { key: k, text, updatedAt: iso(v.updatedAt) };
      n++;
    }
  }

  if (Array.isArray(raw.quizHistory)) {
    for (const item of raw.quizHistory.slice(0, 50)) {
      if (!item || typeof item !== "object") continue;
      const q = item as Record<string, unknown>;
      const total = int(q.total, 0, 500);
      const score = int(q.score, 0, total);
      out.quizHistory.push({
        id: str(q.id, 64) || `q-${out.quizHistory.length}`,
        size: int(q.size, 0, 500),
        score,
        total,
        percent: int(q.percent, 0, 100),
        timeTakenSec: int(q.timeTakenSec, 0, 86400),
        xpEarned: int(q.xpEarned, 0, 10000),
        weakCategories: stringList(q.weakCategories, 32, 16),
        strongCategories: stringList(q.strongCategories, 32, 16),
        takenAt: iso(q.takenAt),
      });
    }
  }

  const challengeHistory = raw.challengeHistory;
  if (challengeHistory && typeof challengeHistory === "object" && !Array.isArray(challengeHistory)) {
    let n = 0;
    for (const [key, value] of Object.entries(challengeHistory as Record<string, unknown>)) {
      if (n >= 300) break;
      const id = str(key, 80);
      if (!id || !value || typeof value !== "object") continue;
      const v = value as Record<string, unknown>;
      out.challengeHistory[id] = {
        id,
        title: str(v.title, 140),
        difficulty: str(v.difficulty, 24),
        source: v.source === "ai" ? "ai" : "builtin",
        attempts: int(v.attempts, 0, 10000),
        passed: v.passed === true,
        lastTriedAt: iso(v.lastTriedAt),
      };
      n++;
    }
  }

  out.unlockedAchievements = stringList(raw.unlockedAchievements, 48, 100);
  out.xp = int(raw.xp, 0, 10_000_000);
  out.activeDays = stringList(raw.activeDays, 10, 800)
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort()
    .slice(-400);
  if (typeof raw.lastLessonKey === "string" && slugKey(raw.lastLessonKey)) out.lastLessonKey = raw.lastLessonKey;
  if (raw.aiChatNudged === true) out.aiChatNudged = true;

  return out;
}

function laterIso(a: string, b: string): string {
  return Date.parse(a) >= Date.parse(b) ? a : b;
}

function earlierIso(a: string, b: string): string {
  return Date.parse(a) <= Date.parse(b) ? a : b;
}

/** Merge two progress states without ever losing completed work. */
export function mergeStates(baseRaw: unknown, incomingRaw: unknown): ProgressState {
  const a = sanitizeState(baseRaw);
  const b = sanitizeState(incomingRaw);
  const out = emptyState();

  for (const [key, value] of Object.entries(a.completed)) out.completed[key] = value;
  for (const [key, value] of Object.entries(b.completed)) {
    const prev = out.completed[key];
    out.completed[key] = prev
      ? { ...prev, completedAt: earlierIso(prev.completedAt, value.completedAt) }
      : value;
  }

  out.bookmarks = stringList([...a.bookmarks, ...b.bookmarks], 96, 500);

  for (const [key, value] of Object.entries(a.notes)) out.notes[key] = value;
  for (const [key, value] of Object.entries(b.notes)) {
    const prev = out.notes[key];
    if (!prev || Date.parse(value.updatedAt) >= Date.parse(prev.updatedAt)) out.notes[key] = value;
  }

  const quizzes = new Map<string, QuizHistoryEntry>();
  for (const q of [...a.quizHistory, ...b.quizHistory]) {
    const dedupe = `${q.takenAt.slice(0, 19)}|${q.score}|${q.total}|${q.size}`;
    if (!quizzes.has(q.id) && ![...quizzes.values()].some((x) => `${x.takenAt.slice(0, 19)}|${x.score}|${x.total}|${x.size}` === dedupe && x.id.startsWith("q-"))) {
      quizzes.set(q.id, q);
    }
  }
  out.quizHistory = [...quizzes.values()].sort((x, y) => Date.parse(y.takenAt) - Date.parse(x.takenAt)).slice(0, 50);

  for (const [key, value] of Object.entries(a.challengeHistory)) out.challengeHistory[key] = value;
  for (const [key, value] of Object.entries(b.challengeHistory)) {
    const prev = out.challengeHistory[key];
    if (!prev) {
      out.challengeHistory[key] = value;
      continue;
    }
    out.challengeHistory[key] = {
      id: key,
      title: prev.title || value.title,
      difficulty: prev.difficulty || value.difficulty,
      source: prev.passed ? prev.source : value.source,
      attempts: Math.max(prev.attempts, value.attempts),
      passed: prev.passed || value.passed,
      lastTriedAt: laterIso(prev.lastTriedAt, value.lastTriedAt),
    };
  }

  out.unlockedAchievements = stringList([...a.unlockedAchievements, ...b.unlockedAchievements], 48, 100);
  out.xp = Math.max(a.xp, b.xp);
  out.activeDays = [...new Set([...a.activeDays, ...b.activeDays])].sort().slice(-400);
  out.lastLessonKey = b.lastLessonKey ?? a.lastLessonKey;
  if (a.aiChatNudged || b.aiChatNudged) out.aiChatNudged = true;

  return out;
}
