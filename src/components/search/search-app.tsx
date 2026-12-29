"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, BookOpen, FlaskConical, Search as SearchIcon, SpellCheck } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui";
import { Pip } from "@/components/pip";
import { buildSearchIndex } from "@/lib/curriculum";
import { glossaryTerms } from "@/lib/glossary";
import { builtinChallenges } from "@/lib/challenges/builtin";
import { lessonKey, useLearner } from "@/lib/state/learner";

type Kind = "Lesson" | "Module" | "Glossary" | "Challenge";

interface Result {
  kind: Kind;
  title: string;
  description: string;
  href: string;
  meta: string;
  done?: boolean;
}

interface Scored {
  result: Result;
  score: number;
  order: number;
}

const LESSON_DOCS = buildSearchIndex();

const KIND_ORDER: Kind[] = ["Lesson", "Module", "Glossary", "Challenge"];
const KIND_TITLE: Record<Kind, { one: string; many: string }> = {
  Lesson: { one: "Lesson", many: "Lessons" },
  Module: { one: "Module", many: "Modules" },
  Glossary: { one: "Glossary term", many: "Glossary terms" },
  Challenge: { one: "Challenge", many: "Challenges" },
};
const KIND_ICON = { Lesson: BookOpen, Module: BookOpen, Glossary: SpellCheck, Challenge: FlaskConical } as const;
const KIND_TONE: Record<Kind, BadgeTone> = {
  Lesson: "accent",
  Module: "neutral",
  Glossary: "info",
  Challenge: "warn",
};
const KIND_LIMIT: Record<Kind, number> = { Lesson: 12, Module: 6, Glossary: 10, Challenge: 8 };

const SUGGESTIONS = [
  "flexbox",
  "grid",
  "fetch",
  "dialog",
  "useState",
  "JOIN",
  "CORS",
  "closure",
  "accessibility",
  "box model",
  "REST API",
  "deployment",
];

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Bolds (actually marks) every matched query term in a plain string. */
function Highlight({ text, terms }: { text: string; terms: string[] }) {
  const usable = terms.filter(Boolean).map(escapeRegExp);
  if (usable.length === 0) return <>{text}</>;
  const re = new RegExp(`(${usable.join("|")})`, "gi");
  const parts = text.split(re);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            style={{
              padding: "0 2px",
              borderRadius: 4,
              background: "var(--butter)",
              color: "var(--ink-fixed)",
            }}
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function searchAll(query: string, completed: Record<string, unknown>): Scored[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  const score = (hay: string): number => {
    let s = 0;
    for (const t of terms) {
      if (hay.includes(t)) s += hay.startsWith(t) ? 6 : hay.includes(` ${t}`) ? 3 : 1;
      else return -1;
    }
    return s;
  };

  const out: Scored[] = [];
  let order = 0;

  for (const doc of LESSON_DOCS) {
    const titleScore = score(doc.title.toLowerCase());
    const bodyScore = score(doc.haystack);
    const s = (titleScore > 0 ? titleScore * 4 : 0) + Math.max(0, bodyScore);
    if (s > 0) {
      const parts = doc.href.replace("/learn/", "").replace("/learn", "").split("/").filter(Boolean);
      const done =
        doc.kind === "lesson" && parts.length >= 2
          ? Boolean(completed[lessonKey(parts[0], parts[1])])
          : false;
      out.push({
        score: s * 10 + (doc.kind === "lesson" ? 3 : 0),
        order: order++,
        result: {
          kind: doc.kind === "lesson" ? "Lesson" : "Module",
          title: doc.title,
          description: doc.description,
          href: doc.href,
          meta: `${doc.kind === "lesson" ? `${doc.moduleTitle} · ` : ""}${doc.level}`,
          done,
        },
      });
    }
  }

  for (const term of glossaryTerms) {
    const nameScore = score(term.term.toLowerCase());
    const hay = `${term.term} ${term.short} ${term.simple} ${term.technical} ${term.category}`.toLowerCase();
    const bodyScore = score(hay);
    const s = (nameScore > 0 ? nameScore * 5 : 0) + Math.max(0, bodyScore);
    if (s > 0) {
      out.push({
        score: s * 10 - 2,
        order: order++,
        result: {
          kind: "Glossary",
          title: term.term,
          description: term.short,
          href: `/glossary#${term.slug}`,
          meta: term.category,
        },
      });
    }
  }

  for (const c of builtinChallenges) {
    const titleScore = score(c.title.toLowerCase());
    const hay = `${c.title} ${c.objective} ${c.topic} ${c.difficulty} ${c.requirements.join(" ")}`.toLowerCase();
    const bodyScore = score(hay);
    const s = (titleScore > 0 ? titleScore * 4 : 0) + Math.max(0, bodyScore);
    if (s > 0) {
      out.push({
        score: s * 10 - 4,
        order: order++,
        result: {
          kind: "Challenge",
          title: c.title,
          description: c.objective,
          href: `/challenges`,
          meta: `${c.topic} · ${c.difficulty}`,
        },
      });
    }
  }

  return out.sort((a, b) => b.score - a.score || a.order - b.order);
}

export function SearchApp() {
  const params = useSearchParams();
  const learner = useLearner();
  const initial = params.get("q") ?? "";
  const [query, setQuery] = useState(initial);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep local state in sync if the URL query changes via navigation (e.g. header search).
  const lastParam = useRef(initial);
  useEffect(() => {
    if (params.get("q") !== lastParam.current) {
      lastParam.current = params.get("q") ?? "";
      setQuery(lastParam.current);
    }
  }, [params]);

  function updateQuery(next: string) {
    setQuery(next);
    lastParam.current = next;
    try {
      const url = next.trim() ? `/search?q=${encodeURIComponent(next)}` : "/search";
      window.history.replaceState(null, "", url);
    } catch {
      /* history unavailable — search still works */
    }
  }

  const trimmed = query.trim();
  const terms = useMemo(() => trimmed.toLowerCase().split(/\s+/).filter(Boolean), [trimmed]);
  const all = useMemo(() => searchAll(trimmed, learner.completed), [trimmed, learner.completed]);

  const grouped = useMemo(() => {
    const map = new Map<Kind, Result[]>();
    for (const k of KIND_ORDER) map.set(k, []);
    for (const item of all) {
      const bucket = map.get(item.result.kind)!;
      if (bucket.length < KIND_LIMIT[item.result.kind]) bucket.push(item.result);
    }
    return map;
  }, [all]);

  const shownCount = Array.from(grouped.values()).reduce((n, list) => n + list.length, 0);

  return (
    <div>
      <div className="search-big">
        <SearchIcon className="search-big-icon" size={22} aria-hidden />
        <label htmlFor="global-search" className="sr-only">
          Search lessons, glossary terms, and challenges
        </label>
        <input
          ref={inputRef}
          id="global-search"
          type="search"
          className="input"
          value={query}
          onChange={(e) => updateQuery(e.target.value)}
          placeholder="Try “flexbox”, “fetch”, “JOIN”, “dialog”, “hydration”…"
          autoComplete="off"
          autoFocus
          enterKeyHint="search"
        />
        {trimmed ? (
          <span className="search-big-count" aria-hidden>
            {all.length} {all.length === 1 ? "match" : "matches"}
          </span>
        ) : (
          <span className="search-big-count" aria-hidden>
            local · private
          </span>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {trimmed
          ? `${all.length} ${all.length === 1 ? "result" : "results"} for ${trimmed}`
          : "Type to search lessons, glossary terms, and challenges."}
      </p>

      {!trimmed ? (
        <div className="search-section">
          <h2 className="search-section-title">
            <SearchIcon size={14} aria-hidden />
            Try one of these
          </h2>
          <div className="gloss-cats">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className="chip" onClick={() => updateQuery(s)}>
                {s}
              </button>
            ))}
          </div>
          <div className="tool-note" style={{ marginTop: 8 }}>
            <BookOpen size={15} aria-hidden />
            <span>
              Search covers all {LESSON_DOCS.filter((d) => d.kind === "lesson").length} lessons,{" "}
              {LESSON_DOCS.filter((d) => d.kind === "module").length} modules, {glossaryTerms.length} glossary
              terms, and {builtinChallenges.length} built-in challenges. It runs entirely in your browser —
              nothing you type leaves this page.
            </span>
          </div>
        </div>
      ) : all.length === 0 ? (
        <div className="search-empty">
          <div style={{ width: 96, height: 96, overflow: "hidden", display: "grid", placeItems: "center", border: "2px solid var(--line)", borderRadius: "50%", background: "var(--butter)", boxShadow: "4px 4px 0 var(--shadow-color)" }}>
            <Pip mood="oops" size={104} />
          </div>
          <strong style={{ color: "var(--ink)", fontSize: 17 }}>No matches for “{trimmed}”</strong>
          <span style={{ maxWidth: "44ch" }}>
            Check the spelling, try a shorter word, or browse the glossary — every concept in the course has an
            entry there.
          </span>
          <div className="inline-row" style={{ justifyContent: "center", marginTop: 6 }}>
            <Link href="/glossary" className="btn btn-outline btn-sm">
              Browse the glossary
            </Link>
            <Link href="/learn" className="btn btn-ghost btn-sm">
              See all lessons
            </Link>
          </div>
        </div>
      ) : (
        <>
          {KIND_ORDER.map((kind) => {
            const list = grouped.get(kind) ?? [];
            if (list.length === 0) return null;
            const Icon = KIND_ICON[kind];
            const totalForKind = all.filter((a) => a.result.kind === kind).length;
            return (
              <section key={kind} className="search-section" aria-label={KIND_TITLE[kind].many}>
                <h2 className="search-section-title">
                  <Icon size={14} aria-hidden />
                  {KIND_TITLE[kind].many} · {totalForKind}
                  {totalForKind > list.length ? ` (showing top ${list.length})` : ""}
                </h2>
                <div className="search-results">
                  {list.map((r, i) => (
                    <Link key={`${r.href}-${i}`} href={r.href} className="search-result">
                      <span className="inline-row" style={{ gap: 8 }}>
                        <span className="search-result-title">
                          <Highlight text={r.title} terms={terms} />
                        </span>
                        <Badge tone={KIND_TONE[r.kind]}>{r.kind}</Badge>
                        {r.done ? <Badge tone="good">completed</Badge> : null}
                      </span>
                      <span className="search-result-snippet">
                        <Highlight text={r.description} terms={terms} />
                      </span>
                      <span className="search-result-meta">
                        {r.meta} <ArrowRight size={11} aria-hidden style={{ display: "inline", verticalAlign: "-1px" }} />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
          <p className="tool-note" style={{ marginTop: 22 }}>
            <span>
              Showing {shownCount} of {all.length} {all.length === 1 ? "result" : "results"} · search runs entirely
              in your browser — no keystroke leaves your device.
            </span>
          </p>
        </>
      )}
    </div>
  );
}
