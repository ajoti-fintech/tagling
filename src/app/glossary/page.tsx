import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { GlossaryApp } from "@/components/glossary/glossary-app";
import { glossaryTerms } from "@/lib/glossary";

export const metadata: Metadata = {
  title: "Glossary — web development terms in plain words",
  description:
    "A searchable glossary of web development: HTML, CSS, JavaScript, React, Node, Postgres and deployment terms — each with a plain-words explanation, the technical definition, and an example. Ask Pip to explain any term.",
  alternates: { canonical: "/glossary" },
};

export default function GlossaryPage() {
  return (
    <>
      <PageHead
        kicker="the word bank"
        title="Glossary"
        mood="listen"
        note={`${glossaryTerms.length} terms. Plain words first, jargon second.`}
        lead={
          <>
            Every term you meet in the lessons, collected in one place: what it means in plain words, what it
            means technically, and a small example. Stuck on one? Open it and ask Pip to explain it your way.
          </>
        }
      />
      <main id="main" className="page-body">
        <div className="wrap">
          <GlossaryApp />
        </div>
      </main>
    </>
  );
}
