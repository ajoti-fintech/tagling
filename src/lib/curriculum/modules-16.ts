import type { Module } from "./types";

export const deployFullstack: Module = {
  slug: "deploy-fullstack",
  order: 15,
  title: "Deploy & Ship Full Stack",
  tagline: "Put your frontend, API, and database on the public internet",
  description:
    "Configuration, builds, environment variables, secrets, CORS, health checks, cold starts, analytics, and a pre-flight ship checklist — everything between “it works on my machine” and a live URL you can share.",
  icon: "rocket",
  level: "advanced",
  lessons: [
    {
      slug: "env-and-builds",
      title: "Environments, Builds & Secrets",
      summary:
        "Development and production behave differently on purpose. Learn what NODE_ENV changes, what a production build actually does, which configuration belongs in environment variables, and how to keep secrets out of the client bundle and Git history.",
      duration: 13,
      level: "intermediate",
      objectives: [
        "Distinguish development, preview, and production environments",
        "Explain what npm run build produces and why the server should run the built output",
        "Separate public client configuration from server-only secrets",
        "Validate required environment variables at startup",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>“It works locally” is the start of shipping, not the end. A web app runs in at least three places: your <strong>development</strong> machine, one or more <strong>preview</strong> deployments per change, and <strong>production</strong> for real users. Each has its own database URL, API URL, and secrets. Configuration is what differs between them; code should be the same everywhere.</p>`,
        },
        {
          type: "code",
          language: "bash",
          title: "The two commands that matter",
          code: `# Development: fast refresh, unminified, verbose errors, dev server
npm run dev

# Production build: compile, type-check, minify, split bundles
npm run build

# Production start: serve the built output (what your host runs)
npm run start`,
        },
        {
          type: "text",
          html: `<p>In a Next.js app, <code>next build</code> compiles every route, pre-renders static pages, and emits an optimised <code>.next</code> directory. In a Node API, the build step compiles TypeScript into plain JavaScript (for example with esbuild or tsup) that <code>node dist/index.js</code> runs. Two rules follow: never run a development watcher in production, and never commit build output — your host rebuilds from source on every deploy.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "Validate configuration once at boot",
          code: `// config.js — fail fast and loudly if something required is missing
const required = {
  DATABASE_URL: process.env.DATABASE_URL,
  PORT: process.env.PORT ?? "8787",
  WEB_ORIGIN: process.env.WEB_ORIGIN ?? "http://localhost:3000",
};

const missing = Object.entries(required)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missing.length) {
  console.error("Missing required environment variables:", missing.join(", "));
  process.exit(1);
}

export const config = {
  databaseUrl: required.DATABASE_URL,
  port: Number(required.PORT),
  webOrigins: required.WEB_ORIGIN.split(",").map((s) => s.trim()),
};

if (!Number.isInteger(config.port) || config.port <= 0) {
  throw new Error("PORT must be a positive integer");
}`,
        },
        {
          type: "table",
          head: ["Kind of value", "Example", "Where it belongs"],
          rows: [
            ["Public client config", "NEXT_PUBLIC_API_URL", "Build-time environment variable; ends up in the browser bundle"],
            ["Server-only secret", "DATABASE_URL, AI provider key", "Host environment dashboard or secret store; never in client code"],
            ["Feature flag", "ENABLE_AI=true", "Environment variable read at runtime or build time, documented in .env.example"],
            ["Local defaults", "PORT=8787", "Code fallback for development only"],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: "Anything in a client bundle is public",
          html: `<p>In Next.js, only variables prefixed with <code>NEXT_PUBLIC_</code> are exposed to browser code. That prefix is a promise that the value is safe to publish. Never prefix a secret “just to make it work” — anyone can open DevTools and read it. Keep a committed <code>.env.example</code> with empty placeholders so teammates know which variables exist.</p>`,
        },
        {
          type: "code",
          language: "bash",
          title: "Keep secrets out of Git",
          code: `# .gitignore
node_modules/
.next/
dist/
.env
.env.*
!.env.example
.vercel/
*.log`,
        },
        {
          type: "note",
          tone: "tip",
          title: "If a secret leaks, rotate it",
          html: `<p>Deleting a commit does not un-publish a key that was pushed to a public repository — bots scrape them within minutes. Treat any committed secret as compromised: revoke it at the provider, issue a new one, and store it only in the host's environment settings. Then enable your host's secret scanning to catch future slips.</p>`,
        },
      ],
      exercise: {
        title: "Read configuration safely",
        instructions:
          "Write a readConfig(env) function that takes an environment object and returns { apiUrl, port, origins } or throws a descriptive Error. apiUrl comes from API_URL and must start with https:// unless it points at localhost. port comes from PORT (default 8787) and must be an integer between 1 and 65535. origins comes from WEB_ORIGIN (comma-separated, trimmed, default \"http://localhost:3000\"). Do not include any secret in the returned object.",
        starterCode: `function readConfig(env) {
  // your code
}

console.log(readConfig({ API_URL: "https://api.example.com", PORT: "8787" }));
// { apiUrl: "https://api.example.com", port: 8787, origins: ["http://localhost:3000"] }`,
        solution: `function readConfig(env = process.env) {
  const apiUrl = (env.API_URL ?? "").trim();
  if (!apiUrl) throw new Error("API_URL is required");
  const isLocal = apiUrl.startsWith("http://localhost") || apiUrl.startsWith("http://127.0.0.1");
  if (!isLocal && !apiUrl.startsWith("https://")) {
    throw new Error("API_URL must use https in production");
  }

  const port = Number(env.PORT ?? "8787");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  const origins = (env.WEB_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return { apiUrl, port, origins };
}

console.log(readConfig({ API_URL: "https://api.example.com", PORT: "8787" }));`,
        hints: [
          "Trim string values before validating them.",
          "Number(\"8787\") is fine, but Number(\"87x\") is NaN — Number.isInteger catches that.",
          "split(\",\") on WEB_ORIGIN, then trim each entry and filter out empty strings.",
        ],
      },
      keyTakeaways: [
        "Development, preview, and production differ by configuration, not by code.",
        "Build for production and run the built output; never run watch mode on a server.",
        "Only NEXT_PUBLIC_ values reach the browser; everything else is server-only.",
        "Validate required environment variables at startup and rotate any secret that was ever committed.",
      ],
      keywords: ["environment variables", "build", "production", "secrets", "next_public", "dotenv", "configuration", "gitignore"],
    },
    {
      slug: "deploying-frontend-and-api",
      title: "Deploying the Frontend, API & Database",
      summary:
        "The frontend goes to a static/edge host, the API to a Node host, and the database to a managed Postgres service. Learn how the three connect: environment URLs, CORS, health checks, cold starts, and how to verify each piece on the live internet.",
      duration: 15,
      level: "intermediate",
      objectives: [
        "Describe the roles of frontend host, API host, and managed database",
        "Connect a deployed frontend to a deployed API with environment variables and CORS",
        "Implement a health check that verifies the database",
        "Diagnose common failures: CORS, 502s, cold starts, and wrong environment URLs",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>A full-stack deployment has three moving parts. The <strong>frontend host</strong> (for example Vercel) serves your Next.js app from a global network. The <strong>API host</strong> (for example Render) runs your Node server as a long-lived process. The <strong>managed Postgres</strong> service stores your data and is reachable only from your API. Each part has its own URL, and they are wired together with environment variables.</p>`,
        },
        {
          type: "code",
          language: "bash",
          title: "Deploy order: database → API → frontend",
          code: `# 1. Create the Postgres instance and copy its INTERNAL connection URL
#    (internal URLs stay on the provider's private network and are faster and safer)

# 2. Deploy the API with its environment variables
#    Build:  npm install && npm run build
#    Start:  node dist/index.js
#    Health: /api/health
#    Env:    DATABASE_URL, WEB_ORIGIN, PORT (usually injected by the host)

# 3. Verify the live API before touching the frontend
curl -i https://your-api.onrender.com/api/health

# 4. Deploy the frontend with the public API URL baked in at build time
#    Env:    NEXT_PUBLIC_API_URL=https://your-api.onrender.com

# 5. Update the API's WEB_ORIGIN to the final frontend URL and redeploy`,
        },
        {
          type: "text",
          html: `<p>Step 4 and step 5 are the classic chicken-and-egg: the frontend needs the API URL, and the API's CORS allow-list needs the frontend's final URL. Break the loop by deploying the API first with a permissive placeholder, deploying the frontend to get its real domain, then tightening <code>WEB_ORIGIN</code> to that exact origin (plus <code>www</code> or preview origins if you use them).</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "A health endpoint that tells the truth",
          code: `app.get("/api/health", async (_req, res) => {
  let dbOk = false;
  try {
    await pool.query("SELECT 1");
    dbOk = true;
  } catch (error) {
    console.error("[health] database check failed:", error.message);
  }

  res.status(dbOk ? 200 : 503).json({
    ok: dbOk,
    db: dbOk ? "up" : "down",
    uptimeSec: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});`,
        },
        {
          type: "table",
          head: ["Symptom", "Likely cause", "Where to look"],
          rows: [
            ["Browser console: CORS policy blocked", "API's allowed origins don't include the frontend's exact origin", "API env WEB_ORIGIN; check https vs http and trailing slash"],
            ["Frontend fetches localhost:8787 in production", "NEXT_PUBLIC_API_URL was missing at build time", "Frontend host env vars; redeploy after adding it"],
            ["API returns 503 from /api/health", "Database URL wrong, DB asleep, or SSL misconfigured", "API logs; connection string; provider DB status"],
            ["First request after idle takes 30+ seconds", "Free-tier service spun down (cold start)", "Host plan settings; keep a polite warm-up or upgrade"],
            ["404 on /learn/css-layout/flexbox on refresh", "Host isn't routing deep links to the app", "Framework preset / rewrite configuration"],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: "Free tiers sleep",
          html: `<p>Many free service tiers suspend idle processes after a period without traffic, and free databases may expire after a fixed window. The first request after a sleep can take tens of seconds while the service starts again. Design honest loading states, check your host's current limits, and never promise instant responses your plan cannot deliver.</p>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Verify the deployment, not just the build",
          html: `<p>A green build only means the code compiled. After every deploy, open the real URL: check the home page, a deep link, <code>/robots.txt</code>, <code>/sitemap.xml</code>, and one flow that talks to the API. Watch the browser console and network tab for failed requests. If the API is down, the site should still load and say so honestly.</p>`,
        },
      ],
      exercise: {
        title: "Diagnose the broken deployment",
        instructions:
          "A team deployed their Next.js frontend to https://your-frontend.vercel.app and their Express API to https://your-api.onrender.com. The browser shows a CORS error on every API call, and a direct visit to the API's /api/health returns 503 with db: \"down\". List the two most likely misconfigurations and the exact fix for each.",
        starterCode: `// No code to run — write your diagnosis as comments:
// 1. CORS:
// 2. Database:`,
        solution: `// 1. CORS: the API's WEB_ORIGIN env var doesn't list https://your-frontend.vercel.app
//    (or lists a different origin, e.g. http:// or a trailing slash).
//    Fix: set WEB_ORIGIN=https://your-frontend.vercel.app on the API service and redeploy.
//
// 2. Database: /api/health returned 503 with db "down", so the API cannot reach Postgres.
//    Fix: check DATABASE_URL on the API service — it should be the internal connection URL
//    from the same provider/region, with the database running and schema initialized.
//    Confirm by reading the API logs for the connection error, then re-test /api/health.`,
        hints: [
          "CORS compares the exact origin (scheme + host + port) sent by the browser.",
          "A 503 from the health check points at the dependency the check tests.",
        ],
      },
      keyTakeaways: [
        "Deploy database → API → frontend, verifying each live URL before moving on.",
        "Wire parts together with environment variables: NEXT_PUBLIC_ API URL on the frontend, WEB_ORIGIN and DATABASE_URL on the API.",
        "A health check should test real dependencies and return 503 when they're down.",
        "CORS errors, localhost URLs, and sleeping free tiers are the most common post-deploy surprises.",
      ],
      keywords: ["deploy", "vercel", "render", "cors", "health check", "environment variables", "cold start", "postgres", "fullstack"],
    },
    {
      slug: "ship-checklist",
      title: "The Ship Checklist",
      summary:
        "Before you share a URL, run the same checks a careful engineer runs: privacy and analytics, metadata and discoverability, accessibility and keyboard paths, error states and honest copy, and a rollback plan.",
      duration: 12,
      level: "advanced",
      objectives: [
        "Run a pre-flight checklist across content, accessibility, performance, and privacy",
        "Explain what analytics collects and how to disclose it plainly",
        "Confirm real user flows work in a fresh browser session",
        "Know how to roll back and where to look when something breaks",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Shipping is a repeatable routine. The checklist below is short on purpose — every item maps to a failure real users notice. Run it before you post the link anywhere, and run it again after every meaningful change.</p>`,
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Fresh session: open the production URL in a private window with DevTools open. Zero console errors, zero failed requests.",
            "Real flow: complete one end-to-end action a user cares about (start a lesson, submit an answer, send a chat message) and confirm the result is genuinely correct.",
            "Deep links and refresh: open an inner page directly and reload it — no 404s or lost styles.",
            "Robots and sitemap: /robots.txt and /sitemap.xml return 200 and list real URLs on your domain.",
            "Metadata: every page has a unique title and description; Open Graph tags exist for sharing.",
            "Mobile: check 390px width — no horizontal scroll, tap targets at least 44px, text readable without zoom.",
            "Keyboard: Tab through the header, forms, and dialogs; focus is always visible and nothing traps you.",
            "Reduced motion: with prefers-reduced-motion enabled, entrance and scroll animations are not required to understand the page.",
            "Error states: stop the API (or block it) and confirm the UI says what happened instead of spinning forever or showing fake data.",
            "Privacy and analytics: if you collect analytics, say so plainly in a privacy page and never collect more than you need.",
            "Secrets: confirm no keys are in the client bundle or repository; .env files are ignored.",
            "Rollback: know how to redeploy the previous build on each host.",
          ],
        },
        {
          type: "code",
          language: "bash",
          title: "Sixty-second live smoke test",
          code: `# Metadata and static files
curl -sI https://your-domain.example/ | head -n 1
curl -s  https://your-domain.example/robots.txt
curl -s  https://your-domain.example/sitemap.xml | head -n 20

# API health and one real endpoint
curl -s  https://your-api.onrender.com/api/health
curl -s  https://your-api.onrender.com/api/stats | head -c 400

# A deep link must return HTML, not 404
curl -sI https://your-domain.example/learn/css-layout/flexbox | head -n 1

# Analytics script should be served by your own domain (once enabled on the project)
curl -sI https://your-domain.example/_vercel/insights/script.js | head -n 1`,
        },
        {
          type: "text",
          html: `<p><strong>Analytics, honestly.</strong> Privacy-friendly web analytics such as Vercel Web Analytics and Speed Insights are cookieless and aggregate page views and Core Web Vitals. That is still data collection, so tell users in one clear paragraph on a privacy page what is measured, why, and how to opt out (for example with a browser extension or Do Not Track). Never install trackers you would not be comfortable explaining.</p>`,
        },
        {
          type: "note",
          tone: "warning",
          title: "Watch for dark patterns sneaking into your own work",
          html: `<p>Fake activity counters, pre-checked consent boxes, “only 2 spots left” timers, and invented testimonials feel easier than earning trust — and they cost it. If your leaderboard is empty, show an empty state. If a feature is unavailable, say so. Real numbers, even small ones, are more persuasive than decorative ones.</p>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "When something breaks",
          html: `<p>Start with the layer that failed: browser console and network tab for the frontend, service logs for the API, connection and slow-query panels for the database. Check the host's status page if nothing on your side changed. Roll back first if users are affected, then debug calmly with the failing request and timestamp in hand.</p>`,
        },
      ],
      exercise: {
        title: "Audit a launch page",
        instructions:
          "Write a ship-check function that receives a launch report object and returns an array of failing check names. The report has { consoleErrors: number, failedRequests: number, deepLinkStatus: number, robotsStatus: number, sitemapStatus: number, mobileOverflow: boolean, keyboardTraps: number, fakeDataShown: boolean, privacyPage: boolean }. A check fails when: any console error or failed request exists; deepLinkStatus, robotsStatus, or sitemapStatus is not 200; mobileOverflow is true; keyboardTraps > 0; fakeDataShown is true; or privacyPage is false. Return names like \"console\", \"deep-links\", \"robots\", \"sitemap\", \"mobile\", \"keyboard\", \"honest-data\", \"privacy\".",
        starterCode: `function auditLaunch(report) {
  // your code
}

console.log(auditLaunch({
  consoleErrors: 0, failedRequests: 1, deepLinkStatus: 200, robotsStatus: 200,
  sitemapStatus: 200, mobileOverflow: false, keyboardTraps: 0,
  fakeDataShown: true, privacyPage: true,
})); // ["requests", "honest-data"]`,
        solution: `function auditLaunch(report) {
  const failures = [];
  if (report.consoleErrors > 0) failures.push("console");
  if (report.failedRequests > 0) failures.push("requests");
  if (report.deepLinkStatus !== 200) failures.push("deep-links");
  if (report.robotsStatus !== 200) failures.push("robots");
  if (report.sitemapStatus !== 200) failures.push("sitemap");
  if (report.mobileOverflow) failures.push("mobile");
  if (report.keyboardTraps > 0) failures.push("keyboard");
  if (report.fakeDataShown) failures.push("honest-data");
  if (!report.privacyPage) failures.push("privacy");
  return failures;
}

console.log(auditLaunch({
  consoleErrors: 0, failedRequests: 1, deepLinkStatus: 200, robotsStatus: 200,
  sitemapStatus: 200, mobileOverflow: false, keyboardTraps: 0,
  fakeDataShown: true, privacyPage: true,
})); // ["requests", "honest-data"]`,
        hints: [
          "Push check names into an array only when the condition fails.",
          "Use strict inequality against 200 for the status codes.",
          "privacyPage fails when it is false, so check !report.privacyPage.",
        ],
      },
      keyTakeaways: [
        "A ship checklist turns quality into a routine: fresh session, real flow, deep links, mobile, keyboard, honest errors.",
        "Disclose analytics plainly and never present invented data as real.",
        "Verify the live site, not just the build log.",
        "Know your rollback path before you need it.",
      ],
      keywords: ["ship", "checklist", "launch", "analytics", "privacy", "accessibility", "rollback", "qa"],
    },
  ],
};
