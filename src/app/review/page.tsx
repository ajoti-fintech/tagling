import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/page-head";
import { ReviewApp } from "@/components/review/review-app";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "AI code review & debugger",
  description:
    "Paste your HTML, CSS, JavaScript, React or SQL and get a structured, advisory review — or bring Pip a bug, an error message, and what you expected to happen, and get a corrected version you can run in the Playground.",
  alternates: { canonical: "/review" },
};

export default function ReviewPage() {
  return (
    <>
      <PageHead
        kicker="second pair of eyes"
        title="Review & debug"
        mood="think"
        note="Advisory feedback from AI — not an automated pass/fail grade."
        lead={
          <>
            Two ways to get unstuck. Paste code for a structured review across correctness, structure,
            accessibility, and security — or show Pip the smallest broken snippet and let it trace the bug with
            you.
          </>
        }
      />
      <main id="main" className="page-body">
        <div className="wrap-wide">
          <Suspense
            fallback={
              <div className="inline-row" role="status" style={{ padding: "24px 0" }}>
                <Spinner size={20} />
                <span>Opening the review bench…</span>
              </div>
            }
          >
            <ReviewApp />
          </Suspense>
        </div>
      </main>
    </>
  );
}
