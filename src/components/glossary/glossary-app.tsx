"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bot, ChevronDown, Search, TriangleAlert } from "lucide-react";
import { Badge, Button, EmptyState, type BadgeTone } from "@/components/ui";
import { CodeBlock } from "@/components/code-block";
import { Markdown } from "@/components/markdown";
import { Pip, splitMood, type PipMood } from "@/components/pip";
import { PipOrb } from "@/components/pip-orb";
import { apiErrorMessage, apiUrl } from "@/lib/api";
import { getRelatedTerms, glossaryTerms, type GlossaryTerm } from "@/lib/glossary";
import { guessCodeLanguage } from "@/lib/lang";
import { learnerLevel, useLearner, weakTopics } from "@/lib/state/learner";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", ...Array.from(new Set(glossaryTerms.map((t) => t.category)))] as const;

const CATEGORY_TONE: Record<string, BadgeTone> = {
  Core: "neutral",
  Semantics: "info",
  Accessibility: "good",
  Forms: "warn",
  Media: "butter",
  Components: "accent",
  Scripting: "sky",
  CSS: "sky",
  JavaScript: "butter",
  React: "info",
  Backend: "neutral",
  Database: "accent",
  Deploy: "good",
};

function TermCard({
  term,
  open,
  onToggle,
  onJump,
}: {
  term: GlossaryTerm;
  open: boolean;
  onToggle: () => void;
  onJump: (slug: string) => void;
}) {
  const learner = useLearner();
  const [answer, setAnswer] = useState<{ mood: PipMood; text: string } | null>(null);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);
  const related = getRelatedTerms(term);
  const bodyId = `term-body-${term.slug}`;

  async function askPip() {
    if (asking) return;
    const requestId = ++requestRef.current;
    setAsking(true);
    setError(null);
    try {
      const res = await fetch(apiUrl("/api/pip/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Explain the web development concept "${term.term}" in simple words, with one practical example I can try in the playground. Context: ${term.short}`,
          mode: "tutor",
          level: learnerLevel(learner),
          weakTopics: weakTopics(learner),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string };
      if (!res.ok || typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error(apiErrorMessage(data, "Pip couldn't answer just now. Try again in a moment."));
      }
      if (requestId !== requestRef.current) return;
      setAnswer(splitMood(data.reply));
    } catch (err) {
      if (requestId !== requestRef.current) return;
      setError(
        err instanceof Error && err.message && !/fetch|network|load failed/i.test(err.message)
          ? err.message
          : "Pip can't reach the API right now. The plain-words and technical explanations above still apply.",
      );
    } finally {
      if (requestId === requestRef.current) setAsking(false);
    }
  }

  return (
    <article id={term.slug} className={cn("gloss-term", open && "is-open")}>
      <button
        type="button"
        className="gloss-term-head"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={onToggle}
      >
        <span className="gloss-term-word">{term.term}</span>
        <Badge tone={CATEGORY_TONE[term.category] ?? "neutral"} className="gloss-term-cat">
          {term.category}
        </Badge>
        <ChevronDown className="gloss-term-chev" size={18} aria-hidden />
      </button>

      {open ? (
        <div className="gloss-term-body" id={bodyId}>
          <p className="gloss-plain">
            <span className="gloss-sub" style={{ display: "block" }}>in plain words</span>
            {term.simple}
          </p>
          <p className="gloss-tech">
            <span className="gloss-sub" style={{ display: "block" }}>technically</span>
            {term.technical}
          </p>

          <CodeBlock
            code={term.example}
            language={guessCodeLanguage(term.example)}
            title="Example"
            runnable
          />

          {related.length > 0 ? (
            <div className="gloss-actions">
              <span className="eyebrow" style={{ margin: 0 }}>related</span>
              {related.map((r) => (
                <a
                  key={r.slug}
                  href={`#${r.slug}`}
                  className="chip"
                  onClick={(e) => {
                    e.preventDefault();
                    onJump(r.slug);
                  }}
                >
                  {r.term}
                </a>
              ))}
            </div>
          ) : null}

          <div className="gloss-actions" style={{ borderTop: "1.5px dashed var(--line-soft)", paddingTop: 12 }}>
            <Button size="sm" variant="ink" onClick={() => void askPip()} loading={asking}>
              <Bot size={14} aria-hidden />
              {asking ? "Asking Pip…" : answer ? "Ask Pip again" : "Ask Pip to explain this"}
            </Button>
            <span className="gloss-count">Sent to the AI tutor — not stored by Tagling.</span>
          </div>

          {asking ? (
            <div className="gloss-explain" role="status">
              <div className="inline-row" style={{ gap: 8 }}>
                <PipOrb size={34} />
                <strong style={{ fontSize: 13.5 }}>Pip is thinking…</strong>
              </div>
            </div>
          ) : null}

          {error ? (
            <div className="rv-error-note" role="alert">
              <TriangleAlert size={15} aria-hidden style={{ flex: "none", marginTop: 2 }} />
              <span style={{ flex: "1 1 auto" }}>{error}</span>
              <Button size="sm" variant="outline" onClick={() => void askPip()} disabled={asking}>
                Retry
              </Button>
            </div>
          ) : null}

          {answer ? (
            <div className="gloss-explain">
              <div className="inline-row" style={{ gap: 8 }}>
                <Pip mood={answer.mood} size={36} />
                <strong style={{ fontSize: 13.5 }}>Pip explains</strong>
                <Badge tone="accent">AI answer</Badge>
              </div>
              <Markdown text={answer.text} />
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

export function GlossaryApp() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [openSet, setOpenSet] = useState<Set<string>>(new Set());

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: glossaryTerms.length };
    for (const t of glossaryTerms) counts[t.category] = (counts[t.category] ?? 0) + 1;
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    return glossaryTerms.filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      if (terms.length === 0) return true;
      const hay = `${t.term} ${t.short} ${t.simple} ${t.technical} ${t.category}`.toLowerCase();
      return terms.every((part) => hay.includes(part));
    });
  }, [query, category]);

  const openSlug = useCallback((slug: string, scroll = true) => {
    const term = glossaryTerms.find((t) => t.slug === slug);
    if (!term) return;
    setCategory("All");
    setQuery("");
    setOpenSet((prev) => {
      const next = new Set(prev);
      next.add(slug);
      return next;
    });
    try {
      window.history.replaceState(null, "", `#${slug}`);
    } catch {
      /* ignore */
    }
    if (scroll) {
      window.setTimeout(() => {
        const el = document.getElementById(slug);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }, []);

  // Deep links like /glossary#dom open the matching term.
  useEffect(() => {
    function openFromHash() {
      const slug = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      if (slug) openSlug(slug, true);
    }
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [openSlug]);

  function toggle(slug: string) {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  function clearFilters() {
    setQuery("");
    setCategory("All");
  }

  const filtering = query.trim() !== "" || category !== "All";

  return (
    <div>
      <div className="gloss-toolbar">
        <div className="gloss-search">
          <Search className="gloss-search-icon" size={18} aria-hidden />
          <label htmlFor="glossary-search" className="sr-only">Search the glossary</label>
          <input
            id="glossary-search"
            type="search"
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search: ARIA, closure, JOIN, CORS, hydration…"
            autoComplete="off"
          />
        </div>
        <div className="gloss-cats" role="group" aria-label="Filter by category">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={cn("chip", category === c && "is-active")}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
              <span className="chip-count">{categoryCounts[c] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="inline-row" style={{ justifyContent: "space-between" }}>
          <span className="gloss-count" role="status" aria-live="polite">
            Showing {filtered.length} of {glossaryTerms.length} terms
            {category !== "All" ? ` · ${category}` : ""}
            {query.trim() ? ` · matching “${query.trim()}”` : ""}
          </span>
          {filtering ? (
            <Button size="sm" variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ marginTop: 18 }}>
          <EmptyState
            icon={<Search size={22} />}
            title="No terms match"
            description="Try a broader or shorter word — or clear the category filter and browse the whole word bank."
            action={
              <Button size="sm" variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        </div>
      ) : (
        <div className="gloss-list">
          {filtered.map((term) => (
            <TermCard
              key={term.slug}
              term={term}
              open={openSet.has(term.slug)}
              onToggle={() => toggle(term.slug)}
              onJump={(slug) => openSlug(slug, true)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
