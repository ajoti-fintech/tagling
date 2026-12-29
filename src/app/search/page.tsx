import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/page-head";
import { SearchApp } from "@/components/search/search-app";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Search lessons, glossary & challenges",
  description:
    "Search every Tagling lesson, module, glossary term and built-in challenge instantly — locally in your browser, with nothing you type ever sent anywhere.",
  alternates: { canonical: "/search" },
};

export default function SearchPage() {
  return (
    <>
      <PageHead
        kicker="find anything"
        title="Search Tagling"
        mood="listen"
        note="Runs in your browser. No queries are logged or sent anywhere."
        lead={
          <>
            Looking for a specific tag, a half-remembered term, or a challenge on a topic? Search across the
            whole school — lessons, modules, glossary entries and the practice bench — and jump straight there.
          </>
        }
      />
      <main id="main" className="page-body">
        <div className="wrap">
          <Suspense
            fallback={
              <div className="inline-row" role="status" style={{ padding: "24px 0" }}>
                <Spinner size={20} />
                <span>Preparing search…</span>
              </div>
            }
          >
            <SearchApp />
          </Suspense>
        </div>
      </main>
    </>
  );
}
