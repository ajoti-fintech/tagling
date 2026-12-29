/**
 * Canonical public URL for the site.
 *
 * Set NEXT_PUBLIC_SITE_URL in the Vercel project (Production) to override the
 * default. The default is Tagling's own clean *.vercel.app domain; the bare
 * project-name subdomain belongs to an unrelated site and must not be used.
 */
const FALLBACK_SITE_URL = "https://tagling-app.vercel.app";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || FALLBACK_SITE_URL).replace(/\/+$/, "");

/** Join a root-relative path onto SITE_URL. */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
