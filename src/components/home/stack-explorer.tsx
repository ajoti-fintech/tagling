"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Atom,
  Braces,
  Database,
  Monitor,
  Palette,
  Rocket,
  Server,
  type LucideIcon,
} from "lucide-react";
import { CodeBlock } from "@/components/code-block";
import type { CodeLanguage } from "@/lib/highlight";
import { cn } from "@/lib/utils";

interface Layer {
  id: string;
  label: string;
  tag: string;
  icon: LucideIcon;
  tone: string;
  blurb: string;
  bullets: string[];
  code: string;
  language: CodeLanguage;
  moduleHref: string;
  moduleLabel: string;
}

const LAYERS: Layer[] = [
  {
    id: "browser",
    label: "Browser",
    tag: "HTML",
    icon: Monitor,
    tone: "sky",
    blurb:
      "Every site starts as text. The browser reads your HTML, fixes what it can, and grows a living tree of elements called the DOM — the page you can actually see and touch.",
    bullets: [
      "Semantic elements tell browsers, search engines and screen readers what each chunk means.",
      "Attributes configure elements: links, images, labels, fallbacks, accessibility.",
      "Good HTML still works before a single line of CSS or JavaScript arrives.",
    ],
    code: `<main class="hero">
  <h1>Hello, internet 👋</h1>
  <button id="cheer" type="button">High five</button>
</main>`,
    language: "html",
    moduleHref: "/learn/foundations/welcome-to-html",
    moduleLabel: "HTML Foundations · start here",
  },
  {
    id: "css",
    label: "CSS",
    tag: "Style",
    icon: Palette,
    tone: "vermilion",
    blurb:
      "CSS decides how that tree looks and how it adapts — from a 360px phone to a widescreen monitor. Cascade, flexbox and grid do the heavy lifting; you bring the taste.",
    bullets: [
      "The cascade and specificity decide which rule wins.",
      "Flexbox arranges things in one direction; Grid lays out rows and columns together.",
      "Responsive thinking + container queries make one design fit every screen.",
    ],
    code: `.hero {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 2rem;
  align-items: center;
}
@media (max-width: 720px) {
  .hero { grid-template-columns: 1fr; }
}`,
    language: "css",
    moduleHref: "/learn/css-layout/cascade-and-selectors",
    moduleLabel: "CSS & Layout · 4 lessons",
  },
  {
    id: "javascript",
    label: "JavaScript",
    tag: "Logic",
    icon: Braces,
    tone: "butter",
    blurb:
      "JavaScript is the language that makes pages think: respond to clicks, validate forms, fetch fresh data without a reload, and keep the interface honest about what's happening.",
    bullets: [
      "Values, functions, arrays and objects are the vocabulary.",
      "The DOM + events turn static markup into an interactive page.",
      "Promises, async/await and fetch let the browser talk to servers.",
    ],
    code: `document.getElementById("cheer").addEventListener("click", async () => {
  console.log("High five received! 🖐️");
  const res = await fetch("/api/high-fives", { method: "POST" });
  const data = await res.json();
  console.log(data);
});`,
    language: "js",
    moduleHref: "/learn/javascript-core/values-and-functions",
    moduleLabel: "JavaScript Core · 4 lessons",
  },
  {
    id: "react",
    label: "React",
    tag: "Components",
    icon: Atom,
    tone: "sky",
    blurb:
      "React organises interfaces into small components that take props and own state. Instead of poking every DOM node by hand, you describe what the screen should look like for the current data.",
    bullets: [
      "Components + JSX let you build a UI from reusable pieces.",
      "State drives re-renders; events update state; effects sync with the outside world.",
      "Thinking in components is how real apps scale past one file.",
    ],
    code: `function HighFive({ name }) {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      {name}, you have {count} high fives
    </button>
  );
}`,
    language: "jsx",
    moduleHref: "/learn/react/components-and-jsx",
    moduleLabel: "React: Components & State · 4 lessons",
  },
  {
    id: "api",
    label: "Node API",
    tag: "Server",
    icon: Server,
    tone: "butter",
    blurb:
      "JavaScript leaves the browser and runs a server. Your API receives requests, validates input, talks to the database, and sends back JSON — the same language end to end.",
    bullets: [
      "Node's runtime runs JS outside the browser; Express adds routing and middleware.",
      "A REST API maps resources to URLs and HTTP methods cleanly.",
      "Never trust the client: validate input and grade answers on the server.",
    ],
    code: `app.post("/api/high-fives", async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Name required" });
  const saved = await db.query(
    "INSERT INTO high_fives (name) VALUES ($1) RETURNING id",
    [name],
  );
  res.status(201).json(saved.rows[0]);
});`,
    language: "js",
    moduleHref: "/learn/node-apis/node-runtime",
    moduleLabel: "Node & Express APIs · 3 lessons",
  },
  {
    id: "database",
    label: "PostgreSQL",
    tag: "Data",
    icon: Database,
    tone: "vermilion",
    blurb:
      "Postgres stores the truth: every learner backup, every quiz score on the leaderboard. A good schema and careful queries keep that data correct and fast.",
    bullets: [
      "Tables, rows and primary keys give your data a durable shape.",
      "Constraints and transactions stop half-finished writes.",
      "Joins and aggregates answer real questions across tables.",
    ],
    code: `SELECT display_name, score, total, time_taken_sec
FROM leaderboard_entries
WHERE created_at >= now() - interval '7 days'
ORDER BY (score::numeric / total) DESC, time_taken_sec ASC
LIMIT 10;`,
    language: "sql",
    moduleHref: "/learn/databases/sql-basics",
    moduleLabel: "PostgreSQL & SQL · 3 lessons",
  },
  {
    id: "deploy",
    label: "Deploy",
    tag: "Launch",
    icon: Rocket,
    tone: "sky",
    blurb:
      "Finally, the whole thing goes on the public internet: frontend on Vercel, API and Postgres on Render, environment variables set in the right places, and a checklist to prove it actually works.",
    bullets: [
      "Secrets belong in environment variables — never in git or client bundles.",
      "Know your build step, start command and health check before you ship.",
      "Test the live URL: deep links, real flows, clean console, honest errors.",
    ],
    code: `# Frontend environment (build time)
NEXT_PUBLIC_API_URL=https://tagling-api.onrender.com

# API environment (runtime)
DATABASE_URL=postgres://…      # internal, private network
WEB_ORIGIN=https://tagling-app.vercel.app

curl -i https://tagling-api.onrender.com/api/health`,
    language: "bash",
    moduleHref: "/learn/deploy-fullstack/env-and-builds",
    moduleLabel: "Deploy & Ship Full Stack · 3 lessons",
  },
];

const RUNNABLE: Record<string, boolean> = { html: true, css: true, js: true };

export function StackExplorer() {
  const [activeId, setActiveId] = useState("browser");
  const active = LAYERS.find((l) => l.id === activeId) ?? LAYERS[0]!;

  return (
    <div className="stack-explorer">
      <div className="stack-tabs" role="tablist" aria-label="Layers of a web application" aria-orientation="vertical">
        {LAYERS.map((layer, index) => {
          const selected = layer.id === active.id;
          return (
            <button
              key={layer.id}
              type="button"
              role="tab"
              id={`stack-tab-${layer.id}`}
              aria-selected={selected}
              aria-controls={`stack-panel-${layer.id}`}
              tabIndex={selected ? 0 : -1}
              className={cn("stack-tab", `tone-${layer.tone}`, selected && "is-active")}
              onClick={() => setActiveId(layer.id)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                e.preventDefault();
                const dir = e.key === "ArrowDown" ? 1 : -1;
                const next = LAYERS[(index + dir + LAYERS.length) % LAYERS.length]!;
                setActiveId(next.id);
                document.getElementById(`stack-tab-${next.id}`)?.focus();
              }}
            >
              <span className="stack-tab-icon" aria-hidden>
                <layer.icon size={18} />
              </span>
              <span className="stack-tab-text">
                <span className="stack-tab-label">{layer.label}</span>
                <span className="stack-tab-tag">{layer.tag}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        className={cn("stack-panel", `tone-${active.tone}`)}
        role="tabpanel"
        id={`stack-panel-${active.id}`}
        aria-labelledby={`stack-tab-${active.id}`}
        key={active.id}
      >
        <div className="stack-panel-head">
          <div>
            <p className="eyebrow">layer · {active.tag}</p>
            <h3 className="stack-panel-title">{active.label}</h3>
          </div>
          <span className="stack-panel-icon" aria-hidden>
            <active.icon size={26} />
          </span>
        </div>
        <p className="stack-panel-blurb">{active.blurb}</p>
        <ul className="stack-panel-list">
          {active.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <CodeBlock
          code={active.code}
          language={active.language}
          title={`${active.label} · tiny taste`}
          runnable={RUNNABLE[active.id]}
        />
        <Link href={active.moduleHref} className="stack-panel-link">
          {active.moduleLabel}
          <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
