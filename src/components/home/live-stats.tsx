"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { apiUrl } from "@/lib/api";
import { course, totalLessons, courseMinutes } from "@/lib/curriculum";
import { questionBank } from "@/lib/quiz";
import { glossaryTerms } from "@/lib/glossary";
import { builtinChallenges } from "@/lib/challenges/builtin";

interface StatsResponse {
  modules: number;
  lessons: number;
  minutes: number;
  questions: number;
  glossaryTerms: number;
  builtinChallenges: number;
  leaderboardEntries: number | null;
  learners: number | null;
  db: boolean;
  timestamp: string;
}

const FALLBACK = {
  modules: course.modules.length,
  lessons: totalLessons,
  minutes: courseMinutes,
  questions: questionBank.length,
  glossaryTerms: glossaryTerms.length,
  builtinChallenges: builtinChallenges.length,
};

export function LiveStats() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async (signal?: AbortSignal) => {
    setStatus("loading");
    try {
      const res = await fetch(apiUrl("/api/stats"), { cache: "no-store", signal });
      if (!res.ok) throw new Error(`Stats request failed (${res.status})`);
      const data = (await res.json()) as StatsResponse;
      if (typeof data.lessons !== "number") throw new Error("Unexpected stats response");
      setStats(data);
      setStatus("ready");
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setStats(null);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const shown = stats ?? FALLBACK;
  const tiles = [
    { label: "modules", value: shown.modules, note: "from markup to launch" },
    { label: "lessons", value: shown.lessons, note: "hands-on, with exercises" },
    { label: "minutes of reading", value: shown.minutes, note: "about 13 hours of focus" },
    { label: "quiz questions", value: shown.questions, note: "graded on the server" },
    { label: "glossary terms", value: shown.glossaryTerms, note: "plain + technical" },
    { label: "built-in challenges", value: shown.builtinChallenges, note: "with real checks" },
  ];

  return (
    <section className="stats-band" aria-labelledby="stats-title">
      <div className="wrap stats-inner">
        <div className="stats-copy">
          <p className="eyebrow eyebrow-light">live from the API</p>
          <h2 id="stats-title" className="stats-title">
            Real numbers from a real backend.
          </h2>
          <p className="stats-lead">
            Tagling isn&apos;t a static brochure. The curriculum counts below are read from the API
            running on Render, and the live counters come straight from Postgres. If the API is
            offline, we say so — no invented activity, ever.
          </p>
          <div className="stats-status" role="status" aria-live="polite">
            {status === "loading" ? (
              <>
                <span className="stats-dot is-waiting" aria-hidden />
                Checking the live counters…
              </>
            ) : status === "ready" && stats ? (
              stats.db ? (
                <>
                  <span className="stats-dot" aria-hidden />
                  Postgres connected · <strong>{stats.learners ?? 0}</strong> learner backup
                  {stats.learners === 1 ? "" : "s"} · <strong>{stats.leaderboardEntries ?? 0}</strong>{" "}
                  verified score{stats.leaderboardEntries === 1 ? "" : "s"} on the board
                </>
              ) : (
                <>
                  <span className="stats-dot is-waiting" aria-hidden />
                  API reachable; Postgres counters are offline right now.
                </>
              )
            ) : (
              <>
                <span className="stats-dot is-down" aria-hidden />
                Live API couldn&apos;t be reached. The counts above come from the bundled
                curriculum, not a poster.
                <button type="button" className="stats-retry" onClick={() => void load()}>
                  <RefreshCw size={12} aria-hidden />
                  Retry
                </button>
              </>
            )}
          </div>
        </div>

        <div className="stats-grid">
          {tiles.map((tile) => (
            <div key={tile.label} className="stat-tile">
              <p className="stat-tile-value">
                {tile.value}
                {status === "loading" && !stats ? <span className="stat-tile-pulse" aria-hidden /> : null}
              </p>
              <p className="stat-tile-label">{tile.label}</p>
              <p className="stat-tile-note">{tile.note}</p>
            </div>
          ))}
        </div>
      </div>
      {status === "error" ? (
        <p className="sr-only" role="alert">
          <TriangleAlert size={12} aria-hidden /> Live stats unavailable; showing bundled curriculum counts.
        </p>
      ) : null}
    </section>
  );
}
