import type { Module } from "./types";

export const nodeApis: Module = {
  slug: "node-apis",
  order: 13,
  title: "Node & Express APIs",
  tagline: "JavaScript leaves the browser and powers a server",
  description:
    "What Node.js actually is, how the event loop handles thousands of waiting connections, and how to build a readable Express API with routes, middleware, validation, and honest error responses.",
  icon: "server",
  level: "intermediate",
  lessons: [
    {
      slug: "node-runtime",
      title: "The Node.js Runtime",
      summary:
        "Node runs JavaScript outside the browser on V8 and libuv. Learn the event loop, working with files and environment variables, and serving your first HTTP response with the built-in http module.",
      duration: 13,
      level: "intermediate",
      objectives: [
        "Explain what Node adds on top of the V8 JavaScript engine",
        "Trace how the event loop handles non-blocking I/O",
        "Read environment variables and respond to signals safely",
        "Serve a JSON response with the built-in node:http server",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Browsers give JavaScript the DOM, <code>fetch</code>, and a sandbox. <strong>Node.js</strong> gives the same language something different: access to files, network sockets, and processes. It embeds Google's <strong>V8</strong> engine (the same one in Chrome) and pairs it with <strong>libuv</strong>, a library that performs slow I/O — disk reads, DNS lookups, database round trips — asynchronously and hands the results back to your code.</p><p>The key consequence: a Node process is single-threaded for your JavaScript, but the operating system and libuv handle many waiting operations at once. A server with one Node process can hold thousands of open connections as long as none of your handlers block the thread with heavy synchronous work.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "The event loop in one picture",
          code: `// 1. Synchronous code runs first, top to bottom
console.log("start");

// 2. Timers and I/O are handed off; callbacks queue up
setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => console.log("microtask"));

// 3. After sync code, the loop drains microtasks, then timers / I/O
console.log("end");

// Output order: start, end, microtask, timer`,
        },
        {
          type: "text",
          html: `<p>Blocking the event loop is the classic Node performance bug. A <code>while</code> loop that spins for five seconds stops <em>every</em> request from being answered. File, network, and database work should use asynchronous APIs (the <code>node:fs/promises</code> module, <code>fetch</code>, a database driver); save synchronous calls for startup code and small scripts.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "Files, paths, and environment with Node",
          code: `import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Environment variables are strings (or undefined) — never trust them blindly
const port = Number(process.env.PORT ?? 8787);
if (!Number.isInteger(port) || port <= 0) {
  throw new Error("PORT must be a positive integer");
}

// Paths are resolved relative to the module, not the shell
const here = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(here, "data", "notes.json");

const raw = await readFile(dataFile, "utf8");
const notes = JSON.parse(raw);
console.log(notes.length, "notes loaded");`,
        },
        {
          type: "code",
          language: "js",
          title: "A server with the built-in http module",
          code: `import http from "node:http";

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, uptimeSec: Math.round(process.uptime()) }));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: { kind: "not_found", message: "No such route." } }));
});

server.listen(8787, () => console.log("listening on :8787"));`,
        },
        {
          type: "note",
          tone: "info",
          title: "ES modules vs CommonJS",
          html: `<p>Modern Node supports <code>import</code>/<code>export</code> natively when the package has <code>"type": "module"</code> (or the file ends in <code>.mjs</code>). Older code — and plenty of production servers — still uses <code>require()</code> and <code>module.exports</code>. Both work; pick one per project and stay consistent. In TypeScript, configure <code>module</code> to match your target and let a bundler such as esbuild or tsup produce the CommonJS file Node starts with.</p>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Configuration comes from the environment",
          html: `<p>Ports, database URLs, and API keys belong in environment variables loaded at boot (for example with a git-ignored <code>.env</code> file in development and the host's dashboard in production). Never hard-code secrets, and validate every value once at startup so a typo fails loudly instead of halfway through a request.</p>`,
        },
      ],
      exercise: {
        title: "A JSON status server",
        instructions:
          "Using only node:http, write a server that listens on process.env.PORT (default 8787). GET /api/ping returns 200 with JSON { \"ok\": true, \"now\": <ISO timestamp> }. Every other route returns 404 JSON { \"error\": \"not found\" }. Set Content-Type: application/json on both responses.",
        starterCode: `import http from "node:http";

const port = Number(process.env.PORT ?? 8787);

const server = http.createServer((req, res) => {
  // your routes here
});

server.listen(port, () => console.log("listening on " + port));`,
        solution: `import http from "node:http";

const port = Number(process.env.PORT ?? 8787);

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/api/ping") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, now: new Date().toISOString() }));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "not found" }));
});

server.listen(port, () => console.log("listening on " + port));`,
        hints: [
          "Check both req.method and req.url before responding.",
          "res.end() needs a string or Buffer — JSON.stringify the object first.",
          "Return after sending the 200 so the 404 branch does not also run.",
        ],
      },
      keyTakeaways: [
        "Node = V8 + libuv: single-threaded JavaScript with non-blocking I/O underneath.",
        "Never block the event loop with heavy synchronous work inside a request handler.",
        "Prefer async fs APIs; read configuration from process.env and validate at startup.",
        "The built-in node:http module is enough to serve JSON — frameworks only remove boilerplate.",
      ],
      keywords: ["node", "nodejs", "runtime", "event loop", "libuv", "modules", "node:http", "process.env"],
    },
    {
      slug: "express-routing",
      title: "Express: Routing, Middleware & Errors",
      summary:
        "Express turns raw requests into readable route handlers. Learn route parameters, middleware order, body parsing, routers for larger APIs, and a central error handler that never leaks stack traces.",
      duration: 15,
      level: "intermediate",
      objectives: [
        "Define routes for GET, POST, PUT, and DELETE with parameters and query strings",
        "Explain middleware order and when to call next()",
        "Split an API into routers by resource",
        "Handle errors centrally with the right status code",
      ],
      blocks: [
        {
          type: "text",
          html: `<p><strong>Express</strong> is a thin routing and middleware layer over <code>node:http</code>. A request enters at the top of your middleware stack and travels down through functions that can read it, modify it, end it with a response, or pass it along with <code>next()</code>. Routes are simply middleware mounted at a URL pattern and an HTTP method.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "A first Express API",
          code: `import express from "express";

const app = express();

// Parse JSON bodies once for every route below
app.use(express.json({ limit: "64kb" }));

// Middleware runs in registration order
app.use((req, res, next) => {
  const start = performance.now();
  res.on("finish", () => {
    console.log(req.method, req.url, res.statusCode, Math.round(performance.now() - start) + "ms");
  });
  next();
});

app.get("/api/lessons", (req, res) => {
  const { level } = req.query;          // /api/lessons?level=beginner
  const lessons = [{ slug: "flexbox", level: "beginner" }, { slug: "grid", level: "intermediate" }];
  res.json({ lessons: level ? lessons.filter((l) => l.level === level) : lessons });
});

app.get("/api/lessons/:slug", (req, res) => {
  const lesson = { slug: req.params.slug, title: "Flexbox" };
  if (!lesson) return res.status(404).json({ error: { message: "Lesson not found" } });
  res.json(lesson);
});

app.listen(3001, () => console.log("API on :3001"));`,
        },
        {
          type: "text",
          html: `<p>Order matters. <code>express.json()</code> must be registered before any handler that reads <code>req.body</code>. A catch-all 404 handler goes after every real route. And an <strong>error-handling middleware</strong> — one with four parameters, <code>(err, req, res, next)</code> — goes last so thrown errors and rejected promises land in one predictable place.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "Routers and a central error handler",
          code: `import { Router } from "express";

// routes/notes.js — a router keeps one resource together
export const notes = Router();

const store = new Map();

notes.get("/", (req, res) => {
  res.json({ notes: [...store.values()] });
});

notes.post("/", (req, res, next) => {
  try {
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (!text) {
      return res.status(400).json({ error: { kind: "bad_request", message: "text is required" } });
    }
    const note = { id: crypto.randomUUID(), text };
    store.set(note.id, note);
    res.status(201).json(note);
  } catch (error) {
    next(error);
  }
});

// app.js — mount and finish with fallbacks
app.use("/api/notes", notes);

app.use((req, res) => {
  res.status(404).json({ error: { kind: "not_found", message: "Route not found" } });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ error: { kind: "server_error", message: "Something went wrong." } });
});`,
        },
        {
          type: "table",
          head: ["Piece", "Responsibility"],
          rows: [
            ["express.json()", "Reads JSON request bodies into req.body; rejects malformed JSON with 400"],
            ["req.params", "Named segments from the route pattern, e.g. /notes/:id → req.params.id"],
            ["req.query", "The query string as an object, e.g. ?range=weekly → req.query.range"],
            ["Router()", "Groups related routes into a mini-app mounted at a path prefix"],
            ["Error middleware", "Four arguments (err, req, res, next); the single place that formats unexpected failures"],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: "A rejected promise is not caught by Express 4",
          html: `<p>In Express 4, an <code>async</code> handler that throws produces an unhandled rejection and the request hangs. Either wrap async handlers in <code>try/catch</code> and call <code>next(error)</code>, or wrap them in a small helper that forwards rejections. Express 5 forwards rejected promises automatically — check which major version your project installs.</p>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Express is not a security shield",
          html: `<p>Validate and cap every input (body size, string length, array length), restrict CORS to origins you own, and rate-limit expensive or state-changing routes. Most API incidents start with trusting a number or string that arrived from the network.</p>`,
        },
      ],
      exercise: {
        title: "A notes router with validation",
        instructions:
          "Complete the POST / handler: reject a missing or non-string body.text with 400 JSON { error: { message: \"text is required\" } }; trim the text; store a note with crypto.randomUUID() and respond 201 with the created note. In the GET /:id handler return 404 when the id is unknown. Finish with a 404 fallback and a four-argument error handler.",
        starterCode: `import express from "express";

const app = express();
app.use(express.json());
const store = new Map();

app.get("/api/notes", (req, res) => res.json([...store.values()]));

app.post("/api/notes", (req, res, next) => {
  // validate, create, respond 201
});

app.get("/api/notes/:id", (req, res) => {
  // find or 404
});

// 404 fallback + error handler`,
        solution: `import express from "express";

const app = express();
app.use(express.json());
const store = new Map();

app.get("/api/notes", (req, res) => res.json([...store.values()]));

app.post("/api/notes", (req, res, next) => {
  try {
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (!text) {
      return res.status(400).json({ error: { message: "text is required" } });
    }
    const note = { id: crypto.randomUUID(), text };
    store.set(note.id, note);
    res.status(201).json(note);
  } catch (error) {
    next(error);
  }
});

app.get("/api/notes/:id", (req, res) => {
  const note = store.get(req.params.id);
  if (!note) return res.status(404).json({ error: { message: "Note not found" } });
  res.json(note);
});

app.use((req, res) => {
  res.status(404).json({ error: { message: "Route not found" } });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ error: { message: "Something went wrong." } });
});`,
        hints: [
          "Check typeof req.body?.text === \"string\" before calling trim().",
          "A create endpoint traditionally answers 201 Created.",
          "The error handler must declare all four parameters for Express to recognise it.",
        ],
      },
      keyTakeaways: [
        "Middleware runs in registration order; call next() to continue or send a response to stop.",
        "express.json() must come before any handler that reads req.body.",
        "Routers keep each resource's routes in its own file, mounted under a path prefix.",
        "Catch async errors and send them to a single four-argument error handler.",
      ],
      keywords: ["express", "routing", "middleware", "router", "req.params", "req.query", "error handling", "rest api"],
    },
    {
      slug: "rest-api-design",
      title: "REST API Design That Ages Well",
      summary:
        "Resources, nouns in URLs, verbs as HTTP methods, meaningful status codes, consistent JSON shapes, validation at the boundary, pagination, and statelessness — the conventions that make an API pleasant for every client.",
      duration: 14,
      level: "intermediate",
      objectives: [
        "Model data as resources with nouns in URLs and HTTP methods as verbs",
        "Choose accurate status codes for success and failure cases",
        "Validate request bodies at the boundary with a reusable helper",
        "Design consistent success and error envelopes and cursor pagination",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>REST is not a library; it is a set of conventions that make an API predictable. A <strong>resource</strong> is a noun — <code>/api/courses</code>, <code>/api/courses/css-layout/lessons/flexbox</code>, <code>/api/leaderboard</code> — and the HTTP method is the verb. Each request carries everything the server needs to answer it (a token, a learner key, query parameters), so any instance of the server can handle any request: the API is <strong>stateless</strong>.</p>`,
        },
        {
          type: "table",
          head: ["Method + path", "Meaning", "Typical success status"],
          rows: [
            ["GET /api/lessons", "List a collection", "200 OK"],
            ["GET /api/lessons/:slug", "Read one item", "200 OK, or 404 Not Found"],
            ["POST /api/lessons", "Create a new item", "201 Created with Location header"],
            ["PUT /api/progress/:key", "Replace or upsert the resource at this URL", "200 OK"],
            ["PATCH /api/lessons/:slug", "Partial update", "200 OK, or 404"],
            ["DELETE /api/lessons/:slug", "Remove an item", "204 No Content, or 404"],
          ],
        },
        {
          type: "text",
          html: `<p><strong>Status codes are part of the interface.</strong> A client should not need to parse a message to know whether a request succeeded. 2xx means success (200, 201, 204), 4xx means the caller needs to fix something (400 validation, 401 unauthenticated, 403 forbidden, 404 missing, 409 conflict, 429 rate limited), and 5xx means the server failed (500 unexpected, 503 dependency down, 504 upstream timeout).</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "A consistent envelope and status codes",
          code: `// Success: return data directly with a descriptive key
// 200 { "entries": [...], "total": 12 }

// Errors: always the same shape, so clients handle them once
app.post("/api/quiz/submit", async (req, res) => {
  const answers = req.body?.answers;
  if (!Array.isArray(answers) || answers.length === 0 || answers.length > 200) {
    return res.status(400).json({
      error: { kind: "bad_request", message: "answers must be a non-empty array." },
    });
  }

  try {
    const result = await gradeAnswers(answers);
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof UpstreamError) {
      return res.status(503).json({
        error: { kind: "upstream_unavailable", message: "Grading is temporarily unavailable." },
      });
    }
    throw error;
  }
});`,
        },
        {
          type: "code",
          language: "js",
          title: "Validate at the boundary, not deep inside",
          code: `// Small validator helper: returns a list of problems, never throws
function validateReview(body) {
  const problems = [];
  const code = typeof body?.code === "string" ? body.code.trim() : "";
  if (code.length < 10) problems.push("code must be at least 10 characters");
  if (code.length > 12_000) problems.push("code must be under 12,000 characters");
  const focus = ["html", "css", "javascript", "react", "sql", "mixed"].includes(body?.focus)
    ? body.focus
    : "mixed";
  return { problems, value: { code, focus } };
}

app.post("/api/review", (req, res) => {
  const { problems, value } = validateReview(req.body);
  if (problems.length) {
    return res.status(400).json({ error: { kind: "bad_request", message: problems.join("; ") } });
  }
  // value is now guaranteed to be well-formed
  res.json({ received: value.code.length, focus: value.focus });
});`,
        },
        {
          type: "list",
          items: [
            "Use plural nouns in URLs; avoid verbs like /getUsers or /createLesson.",
            "Never send secrets, stack traces, or raw database errors to clients.",
            "Paginate any list that can grow: ?limit=20&cursor=… with a nextCursor in the response.",
            "Rate-limit expensive routes (AI, writes, auth) and return 429 with a retry hint.",
            "Document every endpoint — even a short README list beats tribal knowledge.",
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: "Idempotency and retries",
          html: `<p><code>GET</code>, <code>PUT</code>, and <code>DELETE</code> should be safe to retry: sending the same request twice has the same end state as sending it once. <code>POST</code> creates something new each time, so make create endpoints accept an idempotency key, or make them idempotent by design (for example, upserting a progress snapshot keyed by learner id).</p>`,
        },
      ],
      exercise: {
        title: "Design and validate an endpoint",
        instructions:
          "POST /api/leaderboard should accept { displayName, score, total }. Validate: displayName is a trimmed string of 2–24 characters; score and total are integers with 0 ≤ score ≤ total and total > 0. Return 400 with { error: { kind: \"bad_request\", message } } on the first problem, and 201 with { entry: { displayName, score, total, percent } } on success, where percent is rounded to one decimal place.",
        starterCode: `app.post("/api/leaderboard", (req, res) => {
  const { displayName, score, total } = req.body ?? {};
  const fail = (message) => res.status(400).json({ error: { kind: "bad_request", message } });

  // 1. validate displayName
  // 2. validate score and total
  // 3. respond 201 with the entry
});`,
        solution: `app.post("/api/leaderboard", (req, res) => {
  const { displayName, score, total } = req.body ?? {};
  const fail = (message) => res.status(400).json({ error: { kind: "bad_request", message } });

  const name = typeof displayName === "string" ? displayName.trim() : "";
  if (name.length < 2 || name.length > 24) {
    return fail("displayName must be 2 to 24 characters");
  }
  if (!Number.isInteger(score) || !Number.isInteger(total) || total <= 0 || score < 0 || score > total) {
    return fail("score must be an integer between 0 and a positive integer total");
  }

  const percent = Math.round((score / total) * 1000) / 10;
  res.status(201).json({ entry: { displayName: name, score, total, percent } });
});`,
        hints: [
          "Number.isInteger(x) rejects strings like \"10\" and floats like 7.5.",
          "Return immediately from the fail() call so the 201 branch does not also run.",
          "Math.round((score / total) * 1000) / 10 keeps one decimal place.",
        ],
      },
      keyTakeaways: [
        "Resources are nouns; HTTP methods are the verbs; requests are self-contained.",
        "Return accurate status codes: 2xx success, 4xx caller error, 5xx server/dependency error.",
        "Validate and cap input at the boundary and use one consistent error envelope.",
        "GET, PUT, and DELETE should be safe to retry; protect POST with idempotency where needed.",
      ],
      keywords: ["rest", "api design", "http methods", "status codes", "validation", "json envelope", "pagination", "idempotency"],
    },
  ],
};
