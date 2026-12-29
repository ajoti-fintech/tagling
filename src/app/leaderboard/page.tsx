import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { LeaderboardApp } from "@/components/leaderboard/leaderboard-app";

export const metadata: Metadata = {
  title: "Leaderboard — verified quiz scores",
  description:
    "All-time, weekly and monthly rankings from real, server-graded Tagling quizzes. Every entry is re-graded and recomputed before publishing — no demo users, no invented scores.",
  alternates: { canonical: "/leaderboard" },
};

export default function LeaderboardPage() {
  return (
    <>
      <PageHead
        kicker="the wall of real attempts"
        title="Leaderboard"
        mood="cheer"
        note="No demo names. No seeded rows. Just attempts people chose to publish."
        lead={
          <>
            Rankings come straight from the Tagling database on Render. Publish a score after any quiz to join —
            it has already been graded and recomputed on the server, and it only appears once you ask for it to.
          </>
        }
      />
      <main id="main" className="page-body">
        <div className="wrap-wide">
          <LeaderboardApp />
        </div>
      </main>
    </>
  );
}
