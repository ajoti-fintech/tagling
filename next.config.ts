import type { NextConfig } from "next";

/**
 * Tagling frontend.
 *
 * In production the browser calls the Render API directly through
 * NEXT_PUBLIC_API_URL. During local development (and `next start` smoke tests
 * without that variable) /api/* is proxied to the local API server on :8787.
 */
const LOCAL_API = process.env.TAGLING_LOCAL_API ?? "http://127.0.0.1:8787";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Pin the workspace root to this project so Turbopack does not walk up into
  // unrelated lockfiles in a parent directory (e.g. a home folder).
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    // Browsers still probe /favicon.ico directly; point them at the real icon.
    return [{ source: "/favicon.ico", destination: "/icon.svg", permanent: true }];
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        {
          source: "/api/:path*",
          destination: `${LOCAL_API}/api/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
