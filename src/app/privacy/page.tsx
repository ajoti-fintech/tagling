import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy & data",
  description:
    "What Tagling stores in your browser, what syncs to the cloud, what publishing a leaderboard score makes public, where AI conversations go, and which privacy-friendly analytics run on this site.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "29 December 2026";

const TOC = [
  { href: "#short-version", label: "The short version" },
  { href: "#on-this-device", label: "What stays in your browser" },
  { href: "#progress-sync", label: "Cloud progress backup" },
  { href: "#leaderboard", label: "Publishing a leaderboard score" },
  { href: "#ai", label: "Pip and the AI tools" },
  { href: "#analytics", label: "Analytics & performance" },
  { href: "#third-parties", label: "Who processes data for Tagling" },
  { href: "#your-choices", label: "Your choices & deleting data" },
];

export default function PrivacyPage() {
  return (
    <main id="main" className="page-body">
      <div className="wrap">
        <article className="legal">
          <p className="eyebrow">the small print</p>
          <h1 className="page-title" style={{ marginTop: 10 }}>
            Privacy &amp; data
          </h1>
          <p style={{ marginTop: 14 }}>
            <span className="legal-updated">
              <ShieldCheck size={14} aria-hidden />
              Last updated · {UPDATED}
            </span>
          </p>
          <p className="page-lead" style={{ marginTop: 14 }}>
            Tagling needs no account, no email address, and no password. This page explains exactly what the site
            stores, where it goes, and how to remove it — in plain words first, with the specifics underneath.
          </p>

          <ul className="legal-toc" aria-label="On this page">
            {TOC.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>

          <h2 id="short-version">The short version</h2>
          <ul>
            <li>
              <strong>No accounts, no emails, no ads.</strong> Tagling never asks who you are and does not sell or
              rent data to anyone.
            </li>
            <li>
              <strong>Your learning progress lives in your browser first.</strong> It is also backed up to Tagling&apos;s
              own database under a random ID that your browser generates — not under your name.
            </li>
            <li>
              <strong>Leaderboard entries are public — but only if you publish one.</strong> Taking a quiz is private;
              typing a display name and pressing &ldquo;Publish score&rdquo; makes that name and score visible to
              everyone.
            </li>
            <li>
              <strong>AI messages are processed to answer you and aren&apos;t saved by Tagling.</strong> They are sent
              through a third-party AI provider, so don&apos;t paste secrets or other people&apos;s private data.
            </li>
            <li>
              <strong>Analytics are cookieless and aggregate.</strong> Vercel Web Analytics and Speed Insights measure
              page views and real-user performance without advertising trackers.
            </li>
          </ul>

          <h2 id="on-this-device">What stays in your browser</h2>
          <p>
            Tagling keeps the following in your browser&apos;s <code>localStorage</code> so the site remembers you
            between visits without an account:
          </p>
          <ul>
            <li>
              <code>tagling:v1</code> — your learning state: completed lessons, bookmarks, lesson notes, quiz history
              (score, time, weak and strong categories), challenge attempts, unlocked achievements, XP, the days you
              were active, and the last lesson you opened.
            </li>
            <li>
              <code>tagling:learner-key</code> — a random identifier (a UUID) generated in your browser. It is the key
              used for the cloud backup described below.
            </li>
            <li>
              <code>tagling-theme</code> — whether you chose the light or dark palette.
            </li>
            <li>
              <code>tagling:follow-popup-dismissed</code> — the time you closed the follow-channels card, so it stays
              quiet for 30 days.
            </li>
          </ul>
          <p>
            In <code>sessionStorage</code>, a <code>tagling:playground-load</code> entry carries a code snippet from a
            lesson, the glossary, the review bench, or a challenge over to the Playground. It is deleted as soon as
            the Playground reads it, and it disappears when you close the tab anyway. A <code>tagling:follow-popup-seen</code>{" "}
            flag remembers that the follow-channels card already appeared during this tab session so it does not
            reopen on every page. The Playground preview itself runs in a sandboxed iframe that cannot read this
            site&apos;s storage, cookies, or page.
          </p>
          <p>
            Search queries and Playground code never leave your device unless you explicitly send code for an AI review
            or debugging session (see <a href="#ai">Pip and the AI tools</a>).
          </p>

          <h2 id="progress-sync">Cloud progress backup</h2>
          <p>
            So that your progress can survive a cleared browser or a new device, Tagling backs up the state described
            above to its API on Render, which stores it in a PostgreSQL table called <code>learner_progress</code>.
            The row is keyed only by your random <code>tagling:learner-key</code>. It is not linked to your name, email
            address, or any account, because none exist.
          </p>
          <p>
            Backup is merge-based: the server combines the copy it already has with the copy you send, field by field
            (newest-wins per lesson, note, or bookmark), so finishing a lesson on one browser does not erase notes
            from another. The dashboard shows the live sync status — <em>local</em>, <em>syncing</em>, <em>synced</em>,
            or <em>offline</em>. If the API or database is unreachable, Tagling keeps working entirely on this device.
          </p>
          <p>
            Because the key is random and lives only in your browser, Tagling cannot look up &ldquo;your&rdquo; record
            from the server side. Clearing your browser&apos;s site data therefore disconnects you from the backup; the
            old row remains in the database unlinked to your identity. To start fresh, clear site data or use a
            private window.
          </p>

          <h2 id="leaderboard">Publishing a leaderboard score</h2>
          <p>
            Quiz results are private by default and stay in your progress. After a quiz is graded, you can optionally
            type a display name (2–24 characters) and press &ldquo;Publish score&rdquo;. When you do, the server
            re-grades the attempt and writes a row to the <code>leaderboard_entries</code> table containing:
          </p>
          <ul>
            <li>the display name you typed,</li>
            <li>the quiz length, score, total, percentage, time taken, and XP earned,</li>
            <li>the date and time of the attempt.</li>
          </ul>
          <p>
            That row is public: anyone can see it on the <Link href="/leaderboard">leaderboard</Link>. Please don&apos;t
            use your full legal name or anything you wouldn&apos;t want strangers to read. Published entries cannot be
            edited or deleted from the site because there is no account to prove they are yours — think before you
            publish.
          </p>

          <h2 id="ai">Pip and the AI tools</h2>
          <p>
            Pip&apos;s chat, the lesson tutor, the glossary&apos;s &ldquo;Ask Pip&rdquo; button, AI code review, the
            debugger, and AI-generated challenges all work the same way: your browser sends text to Tagling&apos;s API
            on Render, which forwards a prepared prompt to Prexzy APIs&apos; public, keyless AI endpoints first and
            falls back to AI model providers through the QasimDev proxy service when those endpoints do not answer.
            What gets sent depends on the tool:
          </p>
          <ul>
            <li>
              <strong>Pip chat &amp; lesson tutor:</strong> your message, the title and an excerpt of the lesson
              you&apos;re viewing, your self-assessed level (beginner / intermediate / advanced), weak topics from
              recent quizzes, and the last few messages of the current conversation.
            </li>
            <li>
              <strong>Code review &amp; debugger:</strong> the code you paste, the focus you picked, and any error
              message, expected result, or actual result you typed.
            </li>
            <li>
              <strong>Generated challenges &amp; hints:</strong> the topic and difficulty you chose, or the challenge
              title, requirements, and code you wrote for a hint.
            </li>
            <li>
              <strong>Glossary:</strong> the term you asked about and its short definition.
            </li>
          </ul>
          <p>
            Tagling&apos;s server does not save these prompts or replies in its database — they exist only in the
            page&apos;s memory for the current visit. As with any hosted AI service, the AI endpoints and model
            providers process the request to produce a reply and may keep their own logs under their policies. Treat AI output as
            a helpful second opinion, not a fact you shouldn&apos;t check. Never paste passwords, API keys, personal
            data about other people, or anything confidential.
          </p>

          <h2 id="analytics">Analytics &amp; performance</h2>
          <p>
            Tagling uses two Vercel features to understand which pages are useful and how fast the site feels:{" "}
            <strong>Vercel Web Analytics</strong> (aggregate page views and referrers) and{" "}
            <strong>Vercel Speed Insights</strong> (real-user performance measurements such as Core Web Vitals).
            Both are designed to be cookieless and privacy-friendly, and they run only in the production build — never
            during local development. Tagling does not combine these measurements with your learner key, your
            progress, or your leaderboard entries, and blocking both scripts with a browser extension has no effect
            on any feature.
          </p>
          <p>
            Tagling&apos;s API also keeps short-lived, in-memory counters keyed by IP address solely to rate-limit
            abusive request bursts on AI endpoints and writes. They are not persisted to the database.
          </p>

          <h2 id="third-parties">Who processes data for Tagling</h2>
          <ul>
            <li>
              <strong>Vercel</strong> — serves the website&apos;s pages and runs the two analytics products above, which
              means Vercel sees standard web request data (such as IP address and browser type) when you load a page.
            </li>
            <li>
              <strong>Render</strong> — hosts Tagling&apos;s API and its PostgreSQL database (in Render&apos;s Oregon
              region), where progress backups and leaderboard entries are stored.
            </li>
            <li>
              <strong>Prexzy APIs</strong> — a public, keyless AI gateway that receives the AI prompts described
              above and routes them to its model providers to generate replies.
            </li>
            <li>
              <strong>QasimDev proxy &amp; AI model providers</strong> — receive the same prompts as a fallback when
              the Prexzy endpoints fail, so that Pip can still answer.
            </li>
          </ul>
          <p>
            There are no advertising networks, social plug-ins, or third-party cookies on Tagling. The fonts are
            self-hosted, so loading a page makes no requests to font services.
          </p>

          <h2 id="your-choices">Your choices &amp; deleting data</h2>
          <ul>
            <li>
              <strong>Remove everything on this device:</strong> clear site data for the Tagling domain in your
              browser settings. That deletes your local progress, notes, theme choice, and the random learner key
              that links you to the cloud backup.
            </li>
            <li>
              <strong>Keep progress local only:</strong> the site keeps working even if the API is unreachable — the
              dashboard simply shows an <em>offline</em> sync state and your browser remains the source of truth.
            </li>
            <li>
              <strong>Stay out of the AI tools:</strong> every AI action is opt-in. Reading lessons, taking quizzes,
              practising in the Playground, and running built-in challenges never sends anything to an AI provider.
            </li>
            <li>
              <strong>Don&apos;t publish:</strong> skip the display-name box after a quiz and nothing is added to the
              public leaderboard.
            </li>
            <li>
              <strong>Block analytics:</strong> use a content blocker or privacy extension — all features still work.
            </li>
          </ul>
          <p>
            Tagling is an independent learning project with no account system, newsletter, or contact form. If
            you&apos;re reading this in the project&apos;s source repository, questions and data concerns can be raised
            there. If the code changes how data is handled, this page is updated with it.
          </p>
        </article>
      </div>
    </main>
  );
}
