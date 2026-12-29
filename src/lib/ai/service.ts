/**
 * AIService — the only module that talks to external AI endpoints.
 *
 * Two independent providers are chained, with multiple endpoints each:
 *
 *   1. Prexzy APIs (public, no key) — GET https://prexzyapis.com/ai/<model>?text|prompt=…
 *      Shape:   { status: true, response: "..." }  (some endpoints nest it in result/data)
 *      Failure: { status: false, statusCode: 503, error: "..." } — check data.status,
 *      not only the HTTP status. Measured live: the flagship model endpoints can be
 *      daily-limit exhausted while the smaller chat endpoints still answer, so the chain
 *      walks all of them before moving on.
 *
 *   2. QasimDev proxy (fallback) — GET {BASE}/api/<provider>?…
 *      Auth: X-API-Key header (never in the URL, so the key stays out of logs).
 *      Shape: { success: true, data: { result: string } }
 *
 * All consumers receive a normalized AIResult — never raw provider payloads.
 */

export type AIErrorKind = "rate_limit" | "timeout" | "unavailable" | "empty" | "bad_response" | "misconfigured";

export type AIResult =
  | { ok: true; text: string; provider: string; attempts: number }
  | { ok: false; kind: AIErrorKind; message: string; attempts: number; tried: string[] };

type ProviderKind = "prexzy" | "qasim";

interface Provider {
  name: string;
  kind: ProviderKind;
  path: string;
  param: "text" | "prompt";
  /** In-place retries for transient failures. Prexzy endpoints fail over instead. */
  retries: number;
  timeoutMs: number;
}

/**
 * Prexzy endpoints, strongest general chat models first. Every path here was checked
 * against the public Prexzy index and probed live before wiring.
 */
const PREXZY_PROVIDERS: Provider[] = [
  { name: "prexzy-deepseek-v4-flash", kind: "prexzy", path: "/ai/deepseek-v4-flash", param: "text", retries: 0, timeoutMs: 15_000 },
  { name: "prexzy-deepseek-v4-1-flash", kind: "prexzy", path: "/ai/deepseek-v4-1-flash", param: "text", retries: 0, timeoutMs: 15_000 },
  { name: "prexzy-aiwriter-chat", kind: "prexzy", path: "/ai/aiwriter-chat", param: "prompt", retries: 0, timeoutMs: 12_000 },
  { name: "prexzy-aiserv", kind: "prexzy", path: "/ai/aiserv", param: "prompt", retries: 0, timeoutMs: 12_000 },
  { name: "prexzy-askgpt5", kind: "prexzy", path: "/ai/askgpt5", param: "prompt", retries: 0, timeoutMs: 20_000 },
  { name: "prexzy-gemini", kind: "prexzy", path: "/ai/gemini", param: "prompt", retries: 0, timeoutMs: 15_000 },
];

/** QasimDev proxy, ordered by measured reliability/speed at integration time. */
const QASIM_PROVIDERS: Provider[] = [
  { name: "groq", kind: "qasim", path: "/api/groq/ai", param: "text", retries: 1, timeoutMs: 40_000 },
  { name: "kimi", kind: "qasim", path: "/api/kimi/ai", param: "prompt", retries: 1, timeoutMs: 40_000 },
  { name: "deepseek", kind: "qasim", path: "/api/openrouter/deepseek", param: "prompt", retries: 1, timeoutMs: 40_000 },
  { name: "mistral", kind: "qasim", path: "/api/mistral/ai", param: "text", retries: 1, timeoutMs: 40_000 },
];

const ALL_PROVIDERS: Provider[] = [...PREXZY_PROVIDERS, ...QASIM_PROVIDERS];

const DEFAULT_TIMEOUT_MS = 40_000;
/** Total time spent on the Prexzy stage before handing over to the QasimDev proxy. */
const PREXZY_STAGE_BUDGET_MS = 30_000;

function prexzyBaseUrl(): string {
  return (process.env.PREXZY_BASE_URL ?? "https://prexzyapis.com").replace(/\/$/, "");
}

function qasimBaseUrl(): string {
  return (process.env.QASIMDEV_BASE_URL ?? "https://api.qasimdev.dpdns.org").replace(/\/$/, "");
}

function qasimApiKey(): string {
  return process.env.QASIMDEV_API_KEY ?? "qasim-dev";
}

interface RawAttempt {
  status: "ok" | "retryable" | "rate_limited" | "empty";
  text?: string;
}

function extractPrexzyText(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const body = payload as {
    status?: boolean;
    response?: unknown;
    result?: unknown;
    data?: { response?: unknown };
  };
  if (body.status === false) return null;

  const direct = body.response;
  if (typeof direct === "string" && direct.trim()) return direct.trim();

  const result = body.result;
  if (typeof result === "string" && result.trim()) return result.trim();
  if (result && typeof result === "object") {
    const text = (result as { text?: unknown }).text;
    if (typeof text === "string" && text.trim()) return text.trim();
    if (Array.isArray(text)) {
      const joined = text.filter((part): part is string => typeof part === "string").join("").trim();
      if (joined) return joined;
    }
  }

  const nested = body.data?.response;
  if (typeof nested === "string" && nested.trim()) return nested.trim();
  return null;
}

async function callPrexzy(provider: Provider, prompt: string, timeoutMs: number): Promise<RawAttempt> {
  const url = `${prexzyBaseUrl()}${provider.path}?${provider.param}=${encodeURIComponent(prompt)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
      cache: "no-store",
    });
    if (res.status === 429) return { status: "rate_limited" };
    if (!res.ok) return { status: "retryable" };

    let data: unknown;
    try {
      data = await res.json();
    } catch {
      return { status: "retryable" };
    }

    const payload = data as { status?: boolean; error?: unknown };
    if (payload?.status === false) {
      const err = typeof payload.error === "string" ? payload.error.toLowerCase() : "";
      if (err.includes("usage limit") || err.includes("rate limit")) return { status: "rate_limited" };
      return { status: "retryable" };
    }

    const text = extractPrexzyText(data);
    if (!text) return { status: "empty" };
    return { status: "ok", text };
  } catch {
    return { status: "retryable" };
  } finally {
    clearTimeout(timer);
  }
}

async function callQasim(provider: Provider, prompt: string, timeoutMs: number): Promise<RawAttempt> {
  const url = `${qasimBaseUrl()}${provider.path}?${provider.param}=${encodeURIComponent(prompt)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "X-API-Key": qasimApiKey(), Accept: "application/json" },
      signal: controller.signal,
      cache: "no-store",
    });
    if (res.status === 429) return { status: "rate_limited" };
    if (!res.ok) return { status: "retryable" };

    let data: unknown;
    try {
      data = await res.json();
    } catch {
      return { status: "retryable" };
    }

    const payload = data as {
      success?: boolean;
      error?: string;
      data?: { result?: unknown };
      result?: unknown;
    };

    if (payload?.success === false) {
      const err = (payload.error ?? "").toLowerCase();
      if (err.includes("rate limit")) return { status: "rate_limited" };
      return { status: "retryable" };
    }

    const result = payload?.data?.result ?? payload?.result;
    if (typeof result !== "string") return { status: "retryable" };
    const text = result.trim();
    if (!text) return { status: "empty" };
    return { status: "ok", text };
  } catch {
    return { status: "retryable" };
  } finally {
    clearTimeout(timer);
  }
}

function callProvider(provider: Provider, prompt: string, timeoutMs: number): Promise<RawAttempt> {
  return provider.kind === "prexzy"
    ? callPrexzy(provider, prompt, timeoutMs)
    : callQasim(provider, prompt, timeoutMs);
}

export interface AICallOptions {
  timeoutMs?: number;
  /** Skip specific providers (e.g. for fast health probes). */
  only?: string[];
}

/**
 * Complete a single-turn prompt, walking the Prexzy multi-endpoint chain first and
 * falling back to the QasimDev proxy chain. No attempt is ever logged with content.
 */
export async function aiComplete(prompt: string, options: AICallOptions = {}): Promise<AIResult> {
  const providers = options.only ? ALL_PROVIDERS.filter((p) => options.only!.includes(p.name)) : ALL_PROVIDERS;
  const baseTimeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const prexzyStart = Date.now();
  const tried: string[] = [];
  let attempts = 0;
  let sawRateLimit = false;
  let sawEmpty = false;
  let onlyRateLimited = true;

  for (const provider of providers) {
    let timeoutMs = Math.min(provider.timeoutMs, baseTimeoutMs);
    if (provider.kind === "prexzy") {
      const remaining = PREXZY_STAGE_BUDGET_MS - (Date.now() - prexzyStart);
      if (remaining < 1_000) continue; // stage budget spent; hand over to the fallback proxy
      timeoutMs = Math.max(1_000, Math.min(timeoutMs, remaining));
    }

    tried.push(provider.name);
    for (let retry = 0; retry <= provider.retries; retry++) {
      attempts++;
      const outcome = await callProvider(provider, prompt, timeoutMs);
      if (outcome.status === "ok" && outcome.text) {
        return { ok: true, text: outcome.text, provider: provider.name, attempts };
      }
      if (outcome.status === "rate_limited") {
        sawRateLimit = true;
        break; // next provider — retrying the same one wastes the window
      }
      if (outcome.status === "empty") {
        sawEmpty = true;
        onlyRateLimited = false;
        break;
      }
      onlyRateLimited = false;
      // retryable: loop once more when the provider allows it, then continue to the next provider
    }
  }

  const triedLabel = tried.length ? tried.join(", ") : "no providers enabled";
  if (sawRateLimit && onlyRateLimited) {
    return {
      ok: false,
      kind: "rate_limit",
      message: `Every AI endpoint is rate-limiting requests right now (${triedLabel}).`,
      attempts,
      tried,
    };
  }
  if (sawEmpty && !sawRateLimit) {
    return {
      ok: false,
      kind: "empty",
      message: `The AI endpoints returned empty answers (${triedLabel}).`,
      attempts,
      tried,
    };
  }
  return {
    ok: false,
    kind: "unavailable",
    message: `No AI endpoint answered (tried ${triedLabel}).`,
    attempts,
    tried,
  };
}

/** Fast health probe used by the status route. */
export async function aiAvailable(): Promise<boolean> {
  const res = await aiComplete("Reply with the single word: ready", {
    timeoutMs: 12_000,
    only: ["prexzy-deepseek-v4-flash", "prexzy-aiwriter-chat", "groq"],
  });
  return res.ok;
}
