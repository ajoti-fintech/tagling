"use client";

import { useSyncExternalStore } from "react";
import { apiUrl } from "@/lib/api";
import { totalLessons as COURSE_LESSONS } from "@/lib/curriculum";

/* ------------------------------------------------------------------ */
/* Types (mirror server/src/progress.ts exactly)                       */
/* ------------------------------------------------------------------ */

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

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xp: number;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-steps", title: "First Steps", description: "Complete your first lesson.", icon: "footprints", xp: 25 },
  { id: "bookworm", title: "Deep Reader", description: "Complete 5 lessons.", icon: "book-open", xp: 40 },
  { id: "half-way", title: "Half the Journey", description: "Complete half of all lessons.", icon: "milestone", xp: 80 },
  { id: "course-complete", title: "Full Curriculum", description: "Complete every lesson in the course.", icon: "graduation-cap", xp: 200 },
  { id: "first-challenge", title: "Hands On", description: "Pass your first practice challenge.", icon: "hammer", xp: 40 },
  { id: "challenge-streak", title: "Problem Solver", description: "Pass 5 practice challenges.", icon: "puzzle", xp: 75 },
  { id: "first-quiz", title: "Tested", description: "Finish your first quiz.", icon: "clipboard-check", xp: 30 },
  { id: "sharp-shooter", title: "Sharp Shooter", description: "Score 90%+ on any quiz.", icon: "crosshair", xp: 80 },
  { id: "mastery-pass", title: "Full-Stack Master", description: "Pass the 30-question Mastery Exam (70%+).", icon: "trophy", xp: 150 },
  { id: "streak-3", title: "Consistency", description: "Learn 3 days in a row.", icon: "flame", xp: 30 },
  { id: "note-taker", title: "Note Taker", description: "Save 3 lesson notes.", icon: "notebook-pen", xp: 20 },
  { id: "explorer", title: "Explorer", description: "Bookmark 4 lessons to revisit.", icon: "bookmark", xp: 15 },
];

export interface LearnerState {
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

export type SyncStatus = "local" | "syncing" | "synced" | "offline";

export interface SyncMeta {
  status: SyncStatus;
  lastSyncedAt: string | null;
  error: string | null;
  learnerKey: string | null;
}

const KEY = "tagling:v1";
const LEGACY_KEY = "ibukun-html-masterclass:v1";
const LEARNER_KEY_STORAGE = "tagling:learner-key";

/* ------------------------------------------------------------------ */
/* Sanitize + merge (identical rules to the server)                    */
/* ------------------------------------------------------------------ */

function emptyState(): LearnerState {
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

const initialState: LearnerState = emptyState();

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

export function sanitizeState(input: unknown): LearnerState {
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

/** Additive merge: nothing completed is ever lost, XP takes the higher value. */
export function mergeStates(baseRaw: unknown, incomingRaw: unknown): LearnerState {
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
    const duplicateLocal =
      !quizzes.has(q.id) &&
      [...quizzes.values()].some((x) => `${x.takenAt.slice(0, 19)}|${x.score}|${x.total}|${x.size}` === dedupe && x.id.startsWith("q-"));
    if (!quizzes.has(q.id) && !duplicateLocal) quizzes.set(q.id, q);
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

/* ------------------------------------------------------------------ */
/* Local store + cloud backup                                          */
/* ------------------------------------------------------------------ */

let state: LearnerState = initialState;
let hydrated = false;
const listeners = new Set<() => void>();

let syncMeta: SyncMeta = { status: "local", lastSyncedAt: null, error: null, learnerKey: null };
const syncListeners = new Set<() => void>();

const emptySyncMeta: SyncMeta = { status: "local", lastSyncedAt: null, error: null, learnerKey: null };

function emitSync(next: SyncMeta) {
  syncMeta = next;
  for (const l of syncListeners) l();
}

function emit() {
  for (const l of listeners) l();
}

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode / quota — the session still works in memory.
  }
}

function randomKey(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  // RFC 4122 v4 shape without crypto.randomUUID.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getLearnerKey(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(LEARNER_KEY_STORAGE);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const fresh = randomKey();
    window.localStorage.setItem(LEARNER_KEY_STORAGE, fresh);
    return fresh;
  } catch {
    return "";
  }
}

function load(): LearnerState {
  if (typeof window === "undefined") return initialState;
  try {
    let raw = window.localStorage.getItem(KEY);
    if (!raw) {
      raw = window.localStorage.getItem(LEGACY_KEY);
      if (raw) {
        const migrated = sanitizeState(JSON.parse(raw));
        window.localStorage.setItem(KEY, JSON.stringify(migrated));
        return migrated;
      }
      return emptyState();
    }
    const parsed: unknown = JSON.parse(raw);
    return sanitizeState(parsed);
  } catch {
    return emptyState();
  }
}

function hasActivity(s: LearnerState): boolean {
  return (
    Object.keys(s.completed).length > 0 ||
    s.bookmarks.length > 0 ||
    Object.keys(s.notes).length > 0 ||
    s.quizHistory.length > 0 ||
    Object.keys(s.challengeHistory).length > 0 ||
    s.xp > 0
  );
}

let remoteLoaded = false;
let remoteHadData = false;
let syncInFlight = false;
let syncQueued = false;
let syncTimer: ReturnType<typeof setTimeout> | null = null;
let syncStarted = false;

function scheduleSync(delay = 1600) {
  if (typeof window === "undefined") return;
  if (syncInFlight) {
    syncQueued = true;
    return;
  }
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncTimer = null;
    void syncNow();
  }, delay);
}

async function pullRemote(key: string): Promise<void> {
  const res = await fetch(apiUrl(`/api/progress/${encodeURIComponent(key)}`), { cache: "no-store" });
  if (!res.ok) throw new Error(`Progress read failed (${res.status})`);
  const data = (await res.json()) as { found?: boolean; state?: unknown };
  remoteLoaded = true;
  if (data.found && data.state) {
    remoteHadData = true;
    const merged = mergeStates(state, data.state);
    if (JSON.stringify(merged) !== JSON.stringify(state)) {
      state = merged;
      persist();
      evaluateAchievements();
      emit();
    }
  }
}

async function putRemote(key: string): Promise<void> {
  emitSync({ ...syncMeta, status: "syncing", error: null, learnerKey: key });
  const res = await fetch(apiUrl(`/api/progress/${encodeURIComponent(key)}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    state?: unknown;
    updatedAt?: string;
    error?: { message?: string };
  };
  if (!res.ok || !data.state) throw new Error(data.error?.message ?? `Progress sync failed (${res.status})`);
  const merged = mergeStates(state, data.state);
  if (JSON.stringify(merged) !== JSON.stringify(state)) {
    state = merged;
    persist();
    evaluateAchievements();
    emit();
  }
  remoteHadData = true;
  emitSync({
    status: "synced",
    lastSyncedAt: data.updatedAt ?? new Date().toISOString(),
    error: null,
    learnerKey: key,
  });
}

/** Fetch the server copy, merge it in, and push any local work. Safe to call anytime. */
export async function syncNow(): Promise<void> {
  if (typeof window === "undefined") return;
  const key = getLearnerKey();
  if (!key) return;
  if (syncInFlight) {
    syncQueued = true;
    return;
  }
  syncInFlight = true;
  try {
    if (!remoteLoaded) await pullRemote(key);
    if (hasActivity(state) || remoteHadData) {
      await putRemote(key);
    } else {
      emitSync({ status: "synced", lastSyncedAt: syncMeta.lastSyncedAt, error: null, learnerKey: key });
    }
  } catch (err) {
    emitSync({
      status: "offline",
      lastSyncedAt: syncMeta.lastSyncedAt,
      error: err instanceof Error ? err.message : "Sync unavailable",
      learnerKey: key,
    });
  } finally {
    syncInFlight = false;
    if (syncQueued) {
      syncQueued = false;
      scheduleSync(500);
    }
  }
}

function startInitialSync() {
  if (syncStarted || typeof window === "undefined") return;
  syncStarted = true;
  const key = getLearnerKey();
  if (key) emitSync({ ...syncMeta, learnerKey: key });
  // Let the first paint finish before touching the network.
  setTimeout(() => void syncNow(), 0);
}

export function getLearnerState(): LearnerState {
  if (!hydrated && typeof window !== "undefined") {
    state = load();
    hydrated = true;
    startInitialSync();
  }
  return state;
}

function update(mutator: (draft: LearnerState) => LearnerState) {
  state = mutator(state);
  persist();
  evaluateAchievements();
  emit();
  scheduleSync();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = load();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function subscribeSync(listener: () => void): () => void {
  syncListeners.add(listener);
  return () => {
    syncListeners.delete(listener);
  };
}

/** React hook — SSR-safe (initial state) and live after hydration. */
export function useLearner(): LearnerState {
  return useSyncExternalStore(subscribe, getLearnerState, () => initialState);
}

/** React hook — cloud backup status. */
export function useSyncMeta(): SyncMeta {
  return useSyncExternalStore(subscribeSync, () => syncMeta, () => emptySyncMeta);
}

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function touchToday(s: LearnerState): LearnerState {
  const t = todayKey();
  if (s.activeDays.includes(t)) return s;
  return { ...s, activeDays: [...s.activeDays.slice(-400), t] };
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export function lessonKey(moduleSlug: string, lessonSlug: string): string {
  return `${moduleSlug}/${lessonSlug}`;
}

export function completeLesson(moduleSlug: string, lessonSlug: string) {
  const key = lessonKey(moduleSlug, lessonSlug);
  update((s) => {
    if (s.completed[key]) return s;
    const next: LearnerState = {
      ...s,
      completed: { ...s.completed, [key]: { moduleSlug, lessonSlug, completedAt: new Date().toISOString() } },
      xp: s.xp + 25,
      lastLessonKey: key,
    };
    return touchToday(next);
  });
}

export function uncompleteLesson(moduleSlug: string, lessonSlug: string) {
  const key = lessonKey(moduleSlug, lessonSlug);
  update((s) => {
    if (!s.completed[key]) return s;
    const completed = { ...s.completed };
    delete completed[key];
    return { ...s, completed, xp: Math.max(0, s.xp - 25) };
  });
}

let lastSeenKey = "";
export function markLessonSeen(moduleSlug: string, lessonSlug: string) {
  const key = lessonKey(moduleSlug, lessonSlug);
  if (lastSeenKey === key) return;
  lastSeenKey = key;
  update((s) => touchToday({ ...s, lastLessonKey: key }));
}

export function toggleBookmark(moduleSlug: string, lessonSlug: string) {
  const key = lessonKey(moduleSlug, lessonSlug);
  update((s) => ({
    ...s,
    bookmarks: s.bookmarks.includes(key) ? s.bookmarks.filter((b) => b !== key) : [...s.bookmarks, key],
  }));
}

export function saveNote(moduleSlug: string, lessonSlug: string, text: string) {
  const key = lessonKey(moduleSlug, lessonSlug);
  update((s) => {
    const notes = { ...s.notes };
    if (!text.trim()) delete notes[key];
    else notes[key] = { key, text: text.slice(0, 4000), updatedAt: new Date().toISOString() };
    return touchToday({ ...s, notes });
  });
}

/** Mirror of the server-graded result for offline history/stats. */
export function recordQuizResult(entry: Omit<QuizHistoryEntry, "id" | "takenAt">) {
  update((s) => ({
    ...touchToday(s),
    xp: s.xp + entry.xpEarned,
    quizHistory: [
      { ...entry, id: `q-${Date.now()}`, takenAt: new Date().toISOString() },
      ...s.quizHistory,
    ].slice(0, 50),
  }));
}

export function recordChallengeAttempt(
  id: string,
  title: string,
  difficulty: string,
  source: "builtin" | "ai",
  passed: boolean,
) {
  update((s) => {
    const prev = s.challengeHistory[id];
    const firstPass = passed && !prev?.passed;
    return touchToday({
      ...s,
      xp: s.xp + (firstPass ? 40 : 0),
      challengeHistory: {
        ...s.challengeHistory,
        [id]: {
          id,
          title,
          difficulty,
          source,
          attempts: (prev?.attempts ?? 0) + 1,
          passed: prev?.passed ? true : passed,
          lastTriedAt: new Date().toISOString(),
        },
      },
    });
  });
}

export function setAiChatNudged() {
  update((s) => (s.aiChatNudged ? s : { ...s, aiChatNudged: true }));
}

/* ------------------------------------------------------------------ */
/* Achievements — idempotent, no duplicate XP                          */
/* ------------------------------------------------------------------ */

let totalLessonsConfig = COURSE_LESSONS;
export function configureAchievements(cfg: { totalLessons: number }) {
  totalLessonsConfig = cfg.totalLessons;
}

function achievementsEarned(s: LearnerState): string[] {
  const earned: string[] = [];
  const lessonCount = Object.keys(s.completed).length;
  const passedChallenges = Object.values(s.challengeHistory).filter((c) => c.passed).length;
  const bestQuiz = Math.max(0, ...s.quizHistory.map((q) => q.percent));
  const masteryPassed = s.quizHistory.some((q) => q.size >= 30 && q.percent >= 70);
  const streak = currentStreak(s);

  if (lessonCount >= 1) earned.push("first-steps");
  if (lessonCount >= 5) earned.push("bookworm");
  if (lessonCount >= Math.ceil(totalLessonsConfig / 2)) earned.push("half-way");
  if (lessonCount >= totalLessonsConfig) earned.push("course-complete");
  if (passedChallenges >= 1) earned.push("first-challenge");
  if (passedChallenges >= 5) earned.push("challenge-streak");
  if (s.quizHistory.length >= 1) earned.push("first-quiz");
  if (bestQuiz >= 90) earned.push("sharp-shooter");
  if (masteryPassed) earned.push("mastery-pass");
  if (streak >= 3) earned.push("streak-3");
  if (Object.keys(s.notes).length >= 3) earned.push("note-taker");
  if (s.bookmarks.length >= 4) earned.push("explorer");
  return earned;
}

function evaluateAchievements() {
  const earned = achievementsEarned(state);
  const fresh = earned.filter((id) => !state.unlockedAchievements.includes(id));
  if (fresh.length === 0) return;
  const bonus = fresh.reduce((sum, id) => sum + (ACHIEVEMENTS.find((a) => a.id === id)?.xp ?? 0), 0);
  state = { ...state, unlockedAchievements: [...state.unlockedAchievements, ...fresh], xp: state.xp + bonus };
  persist();
}

/* ------------------------------------------------------------------ */
/* Derived stats                                                       */
/* ------------------------------------------------------------------ */

export function currentStreak(s: LearnerState): number {
  const days = new Set(s.activeDays);
  let streak = 0;
  const cursor = new Date();
  if (!days.has(cursor.toISOString().slice(0, 10))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function quizAverage(s: LearnerState): number {
  if (s.quizHistory.length === 0) return 0;
  return Math.round(s.quizHistory.reduce((sum, q) => sum + q.percent, 0) / s.quizHistory.length);
}

export function weakTopics(s: LearnerState): string[] {
  const counts = new Map<string, number>();
  for (const q of s.quizHistory.slice(0, 5)) {
    for (const w of q.weakCategories) counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k]) => k);
}

export function learnerLevel(s: LearnerState): "beginner" | "intermediate" | "advanced" {
  const done = Object.keys(s.completed).length;
  if (done >= 20) return "advanced";
  if (done >= 5) return "intermediate";
  return "beginner";
}

export function passedChallengesCount(s: LearnerState): number {
  return Object.values(s.challengeHistory).filter((c) => c.passed).length;
}
