"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RefreshCw, ShieldCheck, Trophy, Users } from "lucide-react";
import { Badge, Button, buttonClass, Spinner } from "@/components/ui";
import { apiUrl } from "@/lib/api";
import { cn, formatDate, formatTime } from "@/lib/utils";

type Range = "global" | "weekly" | "monthly";

interface Entry {
  id: string;
  displayName: string;
  quizSize: number;
  score: number;
  total: number;
  percent: number;
  timeTakenSec: number;
  xp: number;
  createdAt: string;
}

interface BoardResponse {
  range?: string;
  entries?: Entry[];
  total?: number;
  unavailable?: boolean;
  message?: string;
  generatedAt?: string;
}

const RANGES: { id: Range; label: string }[] = [
  { id: "global", label: "All time" },
  { id: "weekly", label: "This week" },
  { id: "monthly", label: "This month" },
];

const EMPTY_COPY: Record<Range, string> = {
  global: "No verified scores have been published yet.",
  weekly: "Nobody has published a score this week yet.",
  monthly: "Nobody has published a score this month yet.",
};

export function LeaderboardApp() {
  const [range, setRange] = useState<Range>("global");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [fresh, setFresh] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const requestRef = useRef(0);

  const load = useCallback(async (r: Range) => {
    const requestId = ++requestRef.current;
    setLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/leaderboard?range=${r}`), { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as BoardResponse;
      if (requestId !== requestRef.current) return;
      if (!res.ok && !data.unavailable) {
        setEntries([]);
        setUnavailable(true);
        setMessage(
          data.message ??
            (res.status === 503
              ? "The leaderboard database isn't reachable right now, so rankings can't be loaded. Everything else in Tagling keeps working."
              : "The leaderboard couldn't be loaded just now. Try again in a moment."),
        );
        setFresh(false);
        return;
      }
      setEntries(Array.isArray(data.entries) ? data.entries : []);
      setUnavailable(Boolean(data.unavailable));
      setMessage(typeof data.message === "string" && data.message ? data.message : null);
      setFresh(true);
    } catch {
      if (requestId !== requestRef.current) return;
      setEntries([]);
      setUnavailable(true);
      setMessage("The leaderboard couldn't be reached — check your connection and try again.");
      setFresh(false);
    } finally {
      if (requestId === requestRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(range);
  }, [range, load]);

  const activeRange = RANGES.find((r) => r.id === range) ?? RANGES[0];

  return (
    <div>
      <div className="lb-bar">
        <div className="seg-tabs" role="tablist" aria-label="Leaderboard time range">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={range === r.id}
              className={cn("seg-tab", range === r.id && "is-active")}
              onClick={() => setRange(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <p className="lb-note" style={{ margin: 0 }}>
          Every row is a real quiz attempt, graded on the server before it was published. Ties break by faster
          time. No demo users — ever.
        </p>
      </div>

      <div aria-live="polite">
        {loading ? (
          <div className="lb-card" role="status" aria-label="Loading leaderboard">
            <div className="rv-empty">
              <Spinner size={26} />
              <span>Loading {activeRange.label.toLowerCase()} rankings…</span>
            </div>
          </div>
        ) : unavailable ? (
          <div className="lb-card">
            <div className="empty" style={{ border: 0, background: "transparent", borderRadius: 0 }}>
              <div className="empty-icon" aria-hidden>
                <RefreshCw size={22} />
              </div>
              <h2 className="empty-title">Rankings are temporarily unavailable</h2>
              <p className="empty-desc">
                {message ??
                  "The leaderboard database isn't reachable right now. Everything else in Tagling keeps working — try again shortly."}
              </p>
              <div className="empty-action">
                <Button size="sm" variant="outline" onClick={() => void load(range)} loading={loading}>
                  <RefreshCw size={14} aria-hidden />
                  Try again
                </Button>
              </div>
            </div>
          </div>
        ) : entries.length === 0 ? (
          <div className="lb-card">
            <div className="empty" style={{ border: 0, background: "transparent", borderRadius: 0 }}>
              <div className="empty-icon" aria-hidden>
                <Users size={22} />
              </div>
              <h2 className="empty-title">{activeRange.label === "All time" ? "No scores yet" : "No scores in this window"}</h2>
              <p className="empty-desc">
                {EMPTY_COPY[range]} Take a quiz and choose &ldquo;Publish score&rdquo; on the results screen to claim
                the first spot.
              </p>
              <div className="empty-action">
                <Link href="/quiz" className={buttonClass("primary", "sm")}>
                  <Trophy size={14} aria-hidden />
                  Take a quiz
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="lb-card">
            <div className="lb-table-scroll">
              <table className="lb-table">
                <caption className="sr-only">
                  Leaderboard — {activeRange.label}, {entries.length} {entries.length === 1 ? "entry" : "entries"}, sorted by
                  score then fastest time
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Rank</th>
                    <th scope="col">Learner</th>
                    <th scope="col">Quiz</th>
                    <th scope="col">Score</th>
                    <th scope="col" className="lb-num">Time</th>
                    <th scope="col" className="lb-num">XP</th>
                    <th scope="col">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e, i) => {
                    const rank = i + 1;
                    return (
                      <tr key={e.id}>
                        <td>
                          <span
                            className={cn(
                              "lb-rank",
                              rank === 1 && "lb-rank-1",
                              rank === 2 && "lb-rank-2",
                              rank === 3 && "lb-rank-3",
                            )}
                          >
                            {rank}
                          </span>
                        </td>
                        <td>
                          <span className="lb-name">{e.displayName}</span>
                        </td>
                        <td>
                          {e.quizSize} questions
                        </td>
                        <td>
                          <Badge tone={e.percent >= 70 ? "good" : e.percent >= 40 ? "warn" : "bad"} className="lb-pct">
                            {e.score}/{e.total} · {e.percent}%
                          </Badge>
                        </td>
                        <td className="lb-num mono" style={{ fontSize: 13 }}>
                          {formatTime(e.timeTakenSec)}
                        </td>
                        <td className="lb-num mono" style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-text)" }}>
                          {e.xp}
                        </td>
                        <td>
                          <span className="lb-date">{formatDate(e.createdAt)}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {fresh && !loading && !unavailable && entries.length > 0 ? (
        <p className="lb-note" style={{ marginTop: 12, maxWidth: "none" }}>
          Showing {entries.length} {entries.length === 1 ? "entry" : "entries"} · {activeRange.label.toLowerCase()} ·
          sorted by percentage, then fastest time.
        </p>
      ) : null}

      <div className="lb-cta">
        <div className="lb-cta-text">
          <strong>How scores get here:</strong> the server grades your answers against the private question bank
          (the browser never sees the answer key), recomputes the score before storing it, and only real attempts
          that pass through grading can be published with a display name.
          <span className="inline-row" style={{ gap: 6, marginTop: 8, fontSize: 13 }}>
            <ShieldCheck size={15} aria-hidden style={{ color: "var(--accent-text)" }} />
            <span>Server-graded · recomputed on publish · ties break by time</span>
          </span>
        </div>
        <Link href="/quiz" className={buttonClass("ink", "md")}>
          <Trophy size={16} aria-hidden />
          Take a quiz and compete
        </Link>
      </div>
    </div>
  );
}
