import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { Playground } from "@/components/playground/playground";

export const metadata: Metadata = {
  title: "Playground — HTML, CSS & JavaScript sandbox",
  description:
    "A free in-browser playground for HTML, CSS and JavaScript. Write code in three editors, run it in a sandboxed preview, read console output and errors, and hand snippets over from any lesson or the review bench.",
  alternates: { canonical: "/playground" },
};

export default function PlaygroundPage() {
  return (
    <>
      <PageHead
        kicker="the workbench"
        title="Playground"
        mood="happy"
        note="Sandboxed by design — break anything, nothing leaks out."
        lead={
          <>
            Three files, one running preview, and a console that shows what your JavaScript actually did. Try a
            starter, paste something from a lesson, or hand a fix straight over from the review bench.
          </>
        }
      />
      <main id="main" className="page-body">
        <div className="wrap-wide">
          <Playground />
        </div>
      </main>
    </>
  );
}
