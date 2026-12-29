import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { QuizApp } from "@/components/quiz/quiz-app";

export const metadata: Metadata = {
  title: "Quizzes & timed assessments",
  description:
    "Test your web knowledge with server-graded, timed quizzes — 10, 20, 30 or 50 questions across HTML, CSS, JavaScript, React, Node, Postgres and deployment, with answer explanations and an optional leaderboard publish.",
  alternates: { canonical: "/quiz" },
};

export default function QuizPage() {
  return (
    <>
      <PageHead
        kicker="quizzes"
        title="Test what stuck"
        mood="cheer"
        note="Short, timed, server-graded. No tricks, just honest feedback."
        lead={
          <>
            Pick a length, beat the clock, and get every answer explained. Scores are graded on the server,
            weak topics feed your revision radar, and you can optionally publish a real attempt to the
            leaderboard.
          </>
        }
      />
      <main id="main" className="page-body">
        <div className="wrap-wide">
          <QuizApp />
        </div>
      </main>
    </>
  );
}
