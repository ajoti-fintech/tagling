/**
 * Where the Tagling API lives.
 *
 * - Local dev: leave NEXT_PUBLIC_API_URL unset and Next.js rewrites /api/* to
 *   http://127.0.0.1:8787 (see next.config.ts).
 * - Production (Vercel): NEXT_PUBLIC_API_URL is the Render service origin.
 */
export const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${clean}`;
}

export interface ApiErrorShape {
  error?: { kind?: string; message?: string };
}

export function apiErrorMessage(data: unknown, fallback: string): string {
  const d = data as ApiErrorShape | null | undefined;
  return d?.error?.message || fallback;
}

export const API_OFFLINE_MESSAGE =
  "Pip can't reach the Tagling API right now. Everything you've done is safe on this device — try again in a moment.";
