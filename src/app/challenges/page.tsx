import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/page-head";
import { ChallengesApp } from "@/components/challenges/challenges-app";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Challenges — practice with honest feedback",
  description:
    "Hands-on coding challenges for HTML, CSS, JavaScript, React, Node, SQL and deployment. Built-in exercises are checked deterministically in your browser; fresh challenges can be generated with Pip.",
  alternates: { canonical: "/challenges" },
};

export default function ChallengesPage() {
  return (
    <>
      <PageHead
        kicker="the practice bench"
        title="Challenges"
        mood="think"
        note="Built-ins get graded by real checks. Generated ones are self-confirmed."
        lead={
          <>
            Reading is not the same as building. Pick a built-in exercise and run real checks against your code in
            the browser, or ask Pip to draft a fresh one for any topic on the stack.
          </>
        }
      />
      <main id="main" className="page-body">
        <div className="wrap-wide">
          <Suspense
            fallback={
              <div className="inline-row" role="status" style={{ padding: "24px 0" }}>
                <Spinner size={20} />
                <span>Loading the practice bench…</span>
              </div>
            }
          >
            <ChallengesApp />
          </Suspense>
        </div>
      </main>
    </>
  );
}
