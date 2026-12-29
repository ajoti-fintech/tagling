import "dotenv/config";
import http from "node:http";
import { checkDb, dbError, initDb, isDbConfigured, isDbReady, pool } from "./db";
import { learnerKeyValid, mergeStates, sanitizeState, type ProgressState } from "./progress";
import {
  course,
  getAdjacentLessons,
  getLesson,
  lessonContext,
  totalLessons,
  courseMinutes,
} from "../../src/lib/curriculum";
import { gradeQuiz, questionBank, quizPresets, selectQuestions } from "../../src/lib/quiz";
import { glossaryTerms } from "../../src/lib/glossary";
import { builtinChallenges } from "../../src/lib/challenges/builtin";
import { aiComplete, type AIResult } from "../../src/lib/ai/service";
import {
  buildChallengePrompt,
  buildDebugPrompt,
  buildExplainLessonPrompt,
  buildHintPrompt,
  buildPipPrompt,
  buildReviewPrompt,
  type TutorContext,
  type TutorLevel,
} from "../../src/lib/ai/prompts";

/* ------------------------------------------------------------------ */
/*  Tiny zero-dependency HTTP layer (node:http)                        */
/* ------------------------------------------------------------------ */

const MAX_BODY_BYTES = 256 * 1024;

interface ApiReq {
  method: string;
  pathname: string;
  query: URLSearchParams;
  params: Record<string, string>;
  body: Record<string, unknown>;
  ip: string;
  origin: string | undefined;
}

interface ApiRes {
  statusCode: number;
  status(code: number): ApiRes;
  header(name: string, value: string): ApiRes;
  json(body: unknown): void;
  setCookie?(name: string, value: string, options?: Record<string, unknown>): void;
  ended: boolean;
}

type Handler = (req: ApiReq, res: ApiRes) => void | Promise<void>;
type Limiter = "ai" | "write" | null;

interface Route {
  method: string;
  regex: RegExp;
  keys: string[];
  handler: Handler;
  limiter: Limiter;
}

const routes: Route[] = [];

function compilePath(path: string): { regex: RegExp; keys: string[] } {
  const keys: string[] = [];
  const pattern = path
    .split("/")
    .map((segment) => {
      if (segment.startsWith(":")) {
        keys.push(segment.slice(1));
        return "([^/]+)";
      }
      return segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  return { regex: new RegExp(`^${pattern}/?$`), keys };
}

function route(method: string, path: string, limiter: Limiter, handler: Handler): void {
  const { regex, keys } = compilePath(path);
  routes.push({ method, regex, keys, handler, limiter });
}

/* ------------------------------ CORS ------------------------------ */

const rawOrigins = (process.env.WEB_ORIGIN ?? "*")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);
const allowedOrigins = rawOrigins.length ? rawOrigins : ["*"];

function originAllowed(origin: string | undefined): boolean {
  if (!origin) return true;
  if (allowedOrigins.includes("*") || allowedOrigins.includes(origin)) return true;
  try {
    const host = new URL(origin).hostname;
    if (host === "localhost" || host === "127.0.0.1") return true;
    if (host.endsWith(".vercel.app")) return true;
  } catch {
    /* fall through */
  }
  return false;
}

/* ---------------------------- Rate limits ---------------------------- */

const LIMITS: Record<Exclude<Limiter, null>, { windowMs: number; max: number }> = {
  ai: { windowMs: 60_000, max: 24 },
  write: { windowMs: 60_000, max: 80 },
};

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(limiter: Exclude<Limiter, null>, ip: string): { ok: boolean; retryAfterSec: number } {
  const { windowMs, max } = LIMITS[limiter];
  const now = Date.now();
  const key = `${limiter}:${ip}`;
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets) if (v.resetAt <= now) rateBuckets.delete(k);
    }
    return { ok: true, retryAfterSec: 0 };
  }
  if (bucket.count >= max) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }
  bucket.count += 1;
  return { ok: true, retryAfterSec: 0 };
}

/* ------------------------------ Helpers ------------------------------ */

const SERVICE = {
  name: "Tagling API",
  version: "1.0.0",
  description: "Backend for Tagling — the hands-on school from first tag to full stack.",
};

function clampString(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function fail(res: ApiRes, status: number, kind: string, message: string): void {
  res.status(status).json({ error: { kind, message } });
}

function aiErrorResponse(res: ApiRes, result: Extract<AIResult, { ok: false }>): void {
  const status = result.kind === "rate_limit" ? 429 : result.kind === "timeout" ? 504 : 503;
  const tried = result.tried?.length ? ` Tried: ${result.tried.join(", ")}.` : "";
  const message =
    result.kind === "rate_limit"
      ? `Pip is getting too many requests right now.${tried} Wait a moment and try again.`
      : `Pip can't reach any AI endpoint at the moment.${tried} Everything else still works - try again shortly.`;
  fail(res, status, result.kind, message);
}

function dbUnavailable(res: ApiRes): void {
  fail(res, 503, "db_unavailable", "The learning database is not reachable right now. Please try again shortly.");
}

async function dbCount(sql: string, params: unknown[] = []): Promise<number | null> {
  if (!pool) return null;
  try {
    const r = await pool.query<{ count: string }>(sql, params);
    return Number(r.rows[0]?.count ?? 0);
  } catch {
    return null;
  }
}

/* ------------------------------- Meta ------------------------------- */

route("GET", "/", null, (_req, res) => {
  res.json({
    ...SERVICE,
    status: "ok",
    database: isDbReady() ? "connected" : isDbConfigured() ? "connecting" : "not-configured",
    docs: "https://github.com/codekingibk/tagling#readme",
    endpoints: [
      "GET /api/health",
      "GET /api/stats",
      "GET /api/courses",
      "GET /api/courses/:module/:lesson",
      "GET /api/glossary",
      "GET /api/quiz/questions?size=10",
      "POST /api/quiz/submit",
      "GET /api/leaderboard?range=global|weekly|monthly",
      "POST /api/pip/chat",
      "POST /api/ai/review",
      "POST /api/ai/debug",
      "POST /api/ai/challenge",
      "GET /api/progress/:learnerKey",
      "PUT /api/progress/:learnerKey",
    ],
  });
});

route("GET", "/api/health", null, async (_req, res) => {
  const dbOk = await checkDb();
  res.status(dbOk ? 200 : 503).json({
    ok: dbOk,
    db: dbOk ? "up" : "down",
    databaseConfigured: isDbConfigured(),
    ...(dbOk ? {} : { detail: dbError() ?? "Database not reachable" }),
    uptimeSec: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

route("GET", "/api/stats", null, async (_req, res) => {
  const [leaderboardEntries, learners] = await Promise.all([
    dbCount("SELECT count(*)::text AS count FROM leaderboard_entries"),
    dbCount("SELECT count(*)::text AS count FROM learner_progress"),
  ]);
  res.json({
    course: course.title,
    modules: course.modules.length,
    lessons: totalLessons,
    minutes: courseMinutes,
    questions: questionBank.length,
    glossaryTerms: glossaryTerms.length,
    builtinChallenges: builtinChallenges.length,
    quizPresets: quizPresets.map((p) => ({ size: p.size, name: p.name, minutes: p.minutes })),
    leaderboardEntries,
    learners,
    db: leaderboardEntries !== null,
    timestamp: new Date().toISOString(),
  });
});

/* ----------------------------- Curriculum ----------------------------- */

route("GET", "/api/courses", null, (_req, res) => {
  res.json({
    title: course.title,
    totalLessons,
    courseMinutes,
    modules: course.modules.map((m) => ({
      slug: m.slug,
      order: m.order,
      title: m.title,
      tagline: m.tagline,
      description: m.description,
      icon: m.icon,
      level: m.level,
      lessonCount: m.lessons.length,
      minutes: m.lessons.reduce((sum, l) => sum + l.duration, 0),
      lessons: m.lessons.map((l) => ({
        slug: l.slug,
        title: l.title,
        summary: l.summary,
        duration: l.duration,
        level: l.level,
      })),
    })),
  });
});

route("GET", "/api/courses/:module/:lesson", null, (req, res) => {
  const ref = getLesson(req.params.module ?? "", req.params.lesson ?? "");
  if (!ref) return fail(res, 404, "not_found", "That lesson does not exist.");
  const { prev, next } = getAdjacentLessons(ref);
  res.json({
    module: {
      slug: ref.module.slug,
      order: ref.module.order,
      title: ref.module.title,
      tagline: ref.module.tagline,
      level: ref.module.level,
    },
    lesson: ref.lesson,
    index: {
      moduleIndex: ref.moduleIndex,
      lessonIndex: ref.lessonIndex,
      lessonNumber: ref.lessonIndex + 1,
      moduleLessons: ref.module.lessons.length,
    },
    prev: prev ? { module: prev.module.slug, lesson: prev.lesson.slug, title: prev.lesson.title } : null,
    next: next ? { module: next.module.slug, lesson: next.lesson.slug, title: next.lesson.title } : null,
    context: lessonContext(ref, 2200),
  });
});

route("GET", "/api/glossary", null, (_req, res) => {
  res.json({ count: glossaryTerms.length, terms: glossaryTerms });
});

/* -------------------------------- Quiz -------------------------------- */

route("GET", "/api/quiz/questions", null, (req, res) => {
  const sizeParam = Number(req.query.get("size") ?? "10");
  const size = [10, 20, 30, 50].includes(sizeParam) ? sizeParam : 10;
  const seed = Date.now() % 2_147_483_647;
  const questions = selectQuestions(size, seed);
  res.json({ seed, size: questions.length, available: questionBank.length, questions });
});

interface SubmitBody {
  answers?: { questionId: string; choice: number }[];
  timeTakenSec?: number;
  displayName?: string;
  learnerKey?: string;
}

route("POST", "/api/quiz/submit", "write", async (req, res) => {
  const body = (req.body ?? {}) as SubmitBody;
  if (!Array.isArray(body.answers) || body.answers.length === 0 || body.answers.length > questionBank.length) {
    return fail(res, 400, "bad_request", "Answers must be a non-empty array within the question bank size.");
  }

  const seen = new Set<string>();
  const answers: { questionId: string; choice: number }[] = [];
  for (const a of body.answers) {
    if (typeof a?.questionId !== "string" || seen.has(a.questionId)) continue;
    seen.add(a.questionId);
    if (!questionBank.some((q) => q.id === a.questionId)) continue;
    const choice = typeof a.choice === "number" && a.choice >= -1 && a.choice <= 3 ? Math.floor(a.choice) : -1;
    answers.push({ questionId: a.questionId, choice });
  }
  if (answers.length === 0) return fail(res, 400, "bad_request", "No recognizable question answers submitted.");

  const result = gradeQuiz(answers);
  const timeTakenSec =
    typeof body.timeTakenSec === "number" && body.timeTakenSec >= 0 && body.timeTakenSec < 24 * 3600
      ? Math.floor(body.timeTakenSec)
      : 0;

  let leaderboardId: string | null = null;
  let leaderboardUnavailable = false;
  const displayName = clampString(body.displayName, 24).trim();
  if (displayName.length >= 2) {
    if (!pool) {
      leaderboardUnavailable = true;
    } else {
      try {
        const inserted = await pool.query<{ id: string }>(
          `INSERT INTO leaderboard_entries (display_name, quiz_size, score, total, percent, time_taken_sec, xp)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
          [displayName, result.total, result.score, result.total, result.percent, timeTakenSec, result.xpEarned],
        );
        leaderboardId = inserted.rows[0]?.id ?? null;
      } catch (err) {
        leaderboardUnavailable = true;
        console.error("[quiz] leaderboard insert failed:", err instanceof Error ? err.message : "unknown error");
      }
    }
  }

  res.json({ ...result, timeTakenSec, leaderboardId, leaderboardUnavailable });
});

/* ----------------------------- Leaderboard ----------------------------- */

type Range = "global" | "weekly" | "monthly";

route("GET", "/api/leaderboard", null, async (req, res) => {
  const rangeParam = req.query.get("range") ?? "global";
  const range: Range = ["global", "weekly", "monthly"].includes(rangeParam) ? (rangeParam as Range) : "global";

  if (!pool) {
    return res.json({ range, entries: [], unavailable: true, message: "The leaderboard database is not configured yet." });
  }

  try {
    const since =
      range === "weekly"
        ? new Date(Date.now() - 7 * 24 * 3600 * 1000)
        : range === "monthly"
          ? new Date(Date.now() - 30 * 24 * 3600 * 1000)
          : null;

    const result = since
      ? await pool.query(
          `SELECT id, display_name, quiz_size, score, total, percent, time_taken_sec, xp, created_at
           FROM leaderboard_entries WHERE created_at >= $1
           ORDER BY percent DESC, time_taken_sec ASC, created_at ASC LIMIT 100`,
          [since],
        )
      : await pool.query(
          `SELECT id, display_name, quiz_size, score, total, percent, time_taken_sec, xp, created_at
           FROM leaderboard_entries
           ORDER BY percent DESC, time_taken_sec ASC, created_at ASC LIMIT 100`,
        );

    const entries = result.rows.map((r) => ({
      id: r.id as string,
      displayName: r.display_name as string,
      quizSize: r.quiz_size as number,
      score: r.score as number,
      total: r.total as number,
      percent: r.percent as number,
      timeTakenSec: r.time_taken_sec as number,
      xp: r.xp as number,
      createdAt: new Date(r.created_at as string).toISOString(),
    }));

    res.json({ range, entries, total: entries.length, generatedAt: new Date().toISOString() });
  } catch (err) {
    console.error("[leaderboard] query failed:", err instanceof Error ? err.message : "unknown error");
    res.json({ range, entries: [], unavailable: true, message: "The leaderboard service is not reachable right now." });
  }
});

/* ------------------------- Learner progress sync ------------------------- */

route("GET", "/api/progress/:learnerKey", null, async (req, res) => {
  const key = String(req.params.learnerKey ?? "");
  if (!learnerKeyValid(key)) return fail(res, 400, "bad_request", "Invalid learner key.");
  if (!pool) return res.json({ found: false, db: false });

  try {
    const result = await pool.query<{ state: unknown; updated_at: Date }>(
      "SELECT state, updated_at FROM learner_progress WHERE learner_key = $1",
      [key],
    );
    const row = result.rows[0];
    if (!row) return res.json({ found: false, db: true });
    res.json({ found: true, db: true, state: sanitizeState(row.state), updatedAt: new Date(row.updated_at).toISOString() });
  } catch (err) {
    console.error("[progress] read failed:", err instanceof Error ? err.message : "unknown error");
    return dbUnavailable(res);
  }
});

route("PUT", "/api/progress/:learnerKey", "write", async (req, res) => {
  const key = String(req.params.learnerKey ?? "");
  if (!learnerKeyValid(key)) return fail(res, 400, "bad_request", "Invalid learner key.");
  if (!pool) return dbUnavailable(res);

  const body = (req.body ?? {}) as { state?: unknown };
  if (!body.state || typeof body.state !== "object") return fail(res, 400, "bad_request", "A progress state object is required.");
  const incoming = sanitizeState(body.state);

  let client;
  try {
    client = await pool.connect();
  } catch {
    return dbUnavailable(res);
  }

  try {
    await client.query("BEGIN");
    const existing = await client.query<{ state: unknown }>(
      "SELECT state FROM learner_progress WHERE learner_key = $1 FOR UPDATE",
      [key],
    );
    const merged: ProgressState = mergeStates(existing.rows[0]?.state ?? null, incoming);
    const lessonsDone = Object.keys(merged.completed).length;
    const saved = await client.query<{ updated_at: Date }>(
      `INSERT INTO learner_progress (learner_key, state, xp, lessons_done, updated_at)
       VALUES ($1, $2::jsonb, $3, $4, now())
       ON CONFLICT (learner_key) DO UPDATE
       SET state = EXCLUDED.state, xp = EXCLUDED.xp, lessons_done = EXCLUDED.lessons_done, updated_at = now()
       RETURNING updated_at`,
      [key, JSON.stringify(merged), merged.xp, lessonsDone],
    );
    await client.query("COMMIT");
    res.json({
      learnerKey: key,
      state: merged,
      lessonsDone,
      updatedAt: new Date(saved.rows[0]?.updated_at ?? Date.now()).toISOString(),
    });
  } catch (err) {
    try {
      await client.query("ROLLBACK");
    } catch {
      /* ignore */
    }
    console.error("[progress] write failed:", err instanceof Error ? err.message : "unknown error");
    return dbUnavailable(res);
  } finally {
    client.release();
  }
});

/* --------------------------------- Pip --------------------------------- */

interface ChatBody {
  message?: string;
  task?: "chat" | "eli12" | "summary" | "deeper";
  mode?: "tutor" | "chat";
  moduleSlug?: string;
  lessonSlug?: string;
  level?: TutorLevel;
  weakTopics?: string[];
  history?: { role: "user" | "assistant"; content: string }[];
}

const chatHandler: Handler = async (req, res) => {
  const body = (req.body ?? {}) as ChatBody;
  const task = body.task ?? "chat";
  const mode = body.mode === "chat" ? "chat" : "tutor";
  const message = clampString(body.message, 4000).trim();
  if (task === "chat" && !message) return fail(res, 400, "bad_request", "A message is required.");
  if (!["chat", "eli12", "summary", "deeper"].includes(task)) return fail(res, 400, "bad_request", "Unknown task.");

  const level: TutorLevel = ["beginner", "intermediate", "advanced"].includes(body.level ?? "")
    ? (body.level as TutorLevel)
    : "beginner";

  const ctx: TutorContext = {
    level,
    weakTopics: Array.isArray(body.weakTopics)
      ? body.weakTopics.filter((t): t is string => typeof t === "string").map((t) => t.slice(0, 40)).slice(0, 5)
      : undefined,
    recentUserMessages: Array.isArray(body.history)
      ? body.history
          .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
          .slice(-6)
          .map((m) => ({ role: m.role, content: clampString(m.content, 800) }))
      : undefined,
  };

  // Ground the tutor in real lesson text — looked up server-side, never trusted from the client.
  if (typeof body.moduleSlug === "string" && typeof body.lessonSlug === "string") {
    const ref = getLesson(body.moduleSlug, body.lessonSlug);
    if (ref) {
      ctx.lessonTitle = ref.lesson.title;
      ctx.moduleTitle = ref.module.title;
      ctx.lessonSummary = ref.lesson.summary;
      ctx.lessonContent = lessonContext(ref, 2200);
    }
  }

  const prompt = task === "chat" ? buildPipPrompt(message, ctx, mode) : buildExplainLessonPrompt(ctx, task);
  const result = await aiComplete(prompt);
  if (!result.ok) return aiErrorResponse(res, result);
  res.json({ reply: result.text, provider: result.provider, mode, task });
};

route("POST", "/api/pip/chat", "ai", chatHandler);
route("POST", "/api/ai/chat", "ai", chatHandler);

route("POST", "/api/ai/review", "ai", async (req, res) => {
  const body = (req.body ?? {}) as { code?: string; focus?: string };
  const MAX_CODE = 12_000;
  const code = clampString(body.code, MAX_CODE + 1).trim();
  if (code.length < 10) return fail(res, 400, "bad_request", "Paste at least a few lines of code to review.");
  if (code.length > MAX_CODE) {
    return fail(res, 400, "bad_request", `Code is too long for one review (max ${MAX_CODE.toLocaleString()} characters). Split it up.`);
  }
  const focus = ["html", "css", "javascript", "react", "sql", "mixed"].includes(body.focus ?? "") ? body.focus! : "mixed";
  const result = await aiComplete(buildReviewPrompt(code, focus));
  if (!result.ok) return aiErrorResponse(res, result);
  res.json({ review: result.text, provider: result.provider, aiGenerated: true });
});

route("POST", "/api/ai/debug", "ai", async (req, res) => {
  const body = (req.body ?? {}) as { code?: string; errorMessage?: string; expected?: string; actual?: string };
  const MAX_CODE = 10_000;
  const code = clampString(body.code, MAX_CODE + 1).trim();
  if (code.length < 5) return fail(res, 400, "bad_request", "Paste the broken code first.");
  if (code.length > MAX_CODE) {
    return fail(res, 400, "bad_request", `Keep the snippet under ${MAX_CODE.toLocaleString()} characters — isolate the smallest failing case.`);
  }
  const result = await aiComplete(
    buildDebugPrompt({
      code,
      errorMessage: clampString(body.errorMessage, 500),
      expected: clampString(body.expected, 400),
      actual: clampString(body.actual, 400),
    }),
  );
  if (!result.ok) return aiErrorResponse(res, result);
  res.json({ analysis: result.text, provider: result.provider, aiGenerated: true });
});

const CHALLENGE_TOPICS = [
  "basics", "structure", "semantics", "content", "forms", "tables", "accessibility", "media",
  "modern", "dialog-popover", "web-components", "shadow-dom",
  "css-layout", "responsive-css", "javascript", "dom-scripting", "async-fetch",
  "react-components", "react-state", "node-express", "rest-api", "sql-queries", "postgres-schema", "deployment",
] as const;
const DIFFICULTIES = ["beginner", "intermediate", "advanced", "expert"] as const;

interface GeneratedChallenge {
  title: string;
  objective: string;
  requirements: string[];
  starterCode: string;
  expectedOutcome: string;
  hints: string[];
  solution: string;
  explanation: string;
  relatedTopic: string;
}

/** Strict structural validation — AI output is only rendered if it matches. */
function parseChallenge(raw: string): GeneratedChallenge | null {
  let text = raw.trim();
  text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(text.slice(start, end + 1)) as Partial<GeneratedChallenge>;
    const isStrArr = (v: unknown): v is string[] =>
      Array.isArray(v) && v.length > 0 && v.every((s) => typeof s === "string" && s.length < 600);
    if (
      typeof parsed.title !== "string" || parsed.title.length < 3 || parsed.title.length > 120 ||
      typeof parsed.objective !== "string" || parsed.objective.length < 5 ||
      !isStrArr(parsed.requirements) || parsed.requirements.length > 6 ||
      typeof parsed.starterCode !== "string" || parsed.starterCode.length > 6000 ||
      typeof parsed.expectedOutcome !== "string" ||
      !isStrArr(parsed.hints) || parsed.hints.length > 5 ||
      typeof parsed.solution !== "string" || parsed.solution.length > 8000 ||
      typeof parsed.explanation !== "string" ||
      typeof parsed.relatedTopic !== "string"
    ) {
      return null;
    }
    return parsed as GeneratedChallenge;
  } catch {
    return null;
  }
}

route("POST", "/api/ai/challenge", "ai", async (req, res) => {
  const body = (req.body ?? {}) as {
    topic?: string; difficulty?: string; mode?: string; challengeTitle?: string; requirements?: string[]; code?: string;
  };

  if (body.mode === "hint") {
    const title = clampString(body.challengeTitle, 120);
    const code = clampString(body.code, 6000).trim();
    const reqs = Array.isArray(body.requirements)
      ? body.requirements.filter((r): r is string => typeof r === "string").map((r) => r.slice(0, 300)).slice(0, 8)
      : [];
    if (!title || !code) return fail(res, 400, "bad_request", "Challenge title and current code are required for a hint.");
    const result = await aiComplete(buildHintPrompt(title, reqs, code));
    if (!result.ok) return aiErrorResponse(res, result);
    return res.json({ hint: result.text, provider: result.provider, aiGenerated: true });
  }

  const topic = CHALLENGE_TOPICS.includes(body.topic as (typeof CHALLENGE_TOPICS)[number]) ? body.topic! : "basics";
  const difficulty = DIFFICULTIES.includes(body.difficulty as (typeof DIFFICULTIES)[number]) ? body.difficulty! : "beginner";
  const result = await aiComplete(buildChallengePrompt(topic, difficulty));
  if (!result.ok) return aiErrorResponse(res, result);

  const challenge = parseChallenge(result.text);
  if (!challenge) {
    return fail(res, 502, "bad_response", "The AI returned an unreadable challenge. Try again, or use a built-in challenge below.");
  }
  res.json({ challenge, topic, difficulty, provider: result.provider, aiGenerated: true });
});

/* ------------------------------- Server ------------------------------- */

function readJsonBody(req: http.IncomingMessage): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; status: number; message: string }> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let size = 0;
    let done = false;
    req.on("data", (chunk: Buffer) => {
      if (done) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        done = true;
        resolve({ ok: false, status: 413, message: "Request body too large." });
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (done) return;
      done = true;
      if (chunks.length === 0) return resolve({ ok: true, body: {} });
      const text = Buffer.concat(chunks).toString("utf8").trim();
      if (!text) return resolve({ ok: true, body: {} });
      try {
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          return resolve({ ok: false, status: 400, message: "Invalid JSON body." });
        }
        resolve({ ok: true, body: parsed as Record<string, unknown> });
      } catch {
        resolve({ ok: false, status: 400, message: "Invalid JSON body." });
      }
    });
    req.on("error", () => {
      if (done) return;
      done = true;
      resolve({ ok: false, status: 400, message: "Could not read request body." });
    });
  });
}

function clientIp(req: http.IncomingMessage): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) return forwarded.split(",")[0]!.trim();
  if (Array.isArray(forwarded) && forwarded.length > 0) return forwarded[0]!.split(",")[0]!.trim();
  return req.socket.remoteAddress ?? "unknown";
}

const server = http.createServer(async (rawReq, rawRes) => {
  const started = Date.now();
  const method = (rawReq.method ?? "GET").toUpperCase();
  const url = new URL(rawReq.url ?? "/", "http://internal.local");
  const pathname = url.pathname;
  const origin = typeof rawReq.headers.origin === "string" ? rawReq.headers.origin : undefined;

  const corsAllowed = originAllowed(origin);
  const res: ApiRes = {
    statusCode: 200,
    ended: false,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    header(name: string, value: string) {
      rawRes.setHeader(name, value);
      return this;
    },
    json(body: unknown) {
      if (this.ended) return;
      this.ended = true;
      const payload = JSON.stringify(body);
      rawRes.statusCode = this.statusCode;
      rawRes.setHeader("Content-Type", "application/json; charset=utf-8");
      rawRes.setHeader("Content-Length", Buffer.byteLength(payload));
      rawRes.end(payload);
    },
  };

  // CORS headers
  rawRes.setHeader("X-Content-Type-Options", "nosniff");
  rawRes.setHeader("Referrer-Policy", "no-referrer");
  if (corsAllowed) {
    rawRes.setHeader("Access-Control-Allow-Origin", origin ?? "*");
    if (origin) rawRes.setHeader("Vary", "Origin");
    rawRes.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
    rawRes.setHeader("Access-Control-Allow-Headers", "Content-Type");
    rawRes.setHeader("Access-Control-Max-Age", "86400");
  }

  if (method === "OPTIONS") {
    rawRes.statusCode = corsAllowed ? 204 : 403;
    rawRes.end();
    return;
  }

  const finish = () => {
    if (process.env.NODE_ENV !== "test") {
      // Lightweight access log line; keep it short for Render logs.
      console.log(`[api] ${method} ${pathname} ${res.statusCode} ${Date.now() - started}ms`);
    }
  };

  try {
    // Match route first so we only parse bodies for real handlers.
    let matched: { route: Route; params: Record<string, string> } | null = null;
    let pathMatchedOtherMethod = false;
    for (const r of routes) {
      const m = r.regex.exec(pathname);
      if (!m) continue;
      if (r.method !== method) {
        pathMatchedOtherMethod = true;
        continue;
      }
      const params: Record<string, string> = {};
      r.keys.forEach((key, i) => {
        try {
          params[key] = decodeURIComponent(m[i + 1] ?? "");
        } catch {
          params[key] = m[i + 1] ?? "";
        }
      });
      matched = { route: r, params };
      break;
    }

    if (!matched) {
      if (pathMatchedOtherMethod) {
        fail(res, 405, "method_not_allowed", "That method is not allowed on this route.");
      } else {
        fail(res, 404, "not_found", "That API route does not exist.");
      }
      finish();
      return;
    }

    const ip = clientIp(rawReq);
    if (matched.route.limiter) {
      const limit = checkRateLimit(matched.route.limiter, ip);
      if (!limit.ok) {
        rawRes.setHeader("Retry-After", String(limit.retryAfterSec));
        fail(
          res,
          429,
          "rate_limit",
          matched.route.limiter === "ai"
            ? "Pip is handling a lot of questions right now. Wait a moment and try again."
            : "Too many requests — slow down for a moment and try again.",
        );
        finish();
        return;
      }
    }

    let body: Record<string, unknown> = {};
    if (method === "POST" || method === "PUT" || method === "PATCH") {
      const parsed = await readJsonBody(rawReq);
      if (!parsed.ok) {
        fail(res, parsed.status, "bad_request", parsed.message);
        finish();
        return;
      }
      body = parsed.body;
    }

    const req: ApiReq = { method, pathname, query: url.searchParams, params: matched.params, body, ip, origin };
    await matched.route.handler(req, res);
    if (!res.ended) {
      fail(res, 500, "server_error", "Something went wrong on the server.");
    }
    finish();
  } catch (err) {
    console.error("[server] unhandled error:", err instanceof Error ? err.message : "unknown error");
    if (!res.ended) fail(res, 500, "server_error", "Something went wrong on the server.");
    finish();
  }
});

/* -------------------------------- Boot -------------------------------- */

const port = Number(process.env.PORT ?? 8787);
server.listen(port, "0.0.0.0", () => {
  console.log(`[tagling-api] listening on :${port}`);
  void initDb();
});

process.on("unhandledRejection", (reason) => {
  console.error("[server] unhandled rejection:", reason instanceof Error ? reason.message : "unknown");
});
