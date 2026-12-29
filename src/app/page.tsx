import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Brain,
  ChevronDown,
  ClipboardCheck,
  FlaskConical,
  GraduationCap,
  Library,
  MessageCircle,
  Plus,
  ShieldCheck,
  Sparkles,
  Trophy,
  Wand2,
} from "lucide-react";
import { Hero } from "@/components/home/hero";
import { Reveal } from "@/components/home/reveal";
import { StackExplorer } from "@/components/home/stack-explorer";
import { LiveStats } from "@/components/home/live-stats";
import { OpenPipButton } from "@/components/open-pip-button";
import { Pip } from "@/components/pip";
import { moduleIcon } from "@/components/module-icon";
import { SectionHeading } from "@/components/ui";
import { course, phases, totalLessons, courseMinutes } from "@/lib/curriculum";

export const metadata: Metadata = {
  title: "Tagling — Learn the whole web, from first tag to full stack",
  description:
    "A hands-on school for HTML, CSS, JavaScript, React, Node, Postgres and deployment. 16 modules, 53 lessons, real projects and Pip — a cheerful AI tutor who lives between tags.",
  alternates: { canonical: "/" },
};

const TICKER_ITEMS = [
  "HTML that means something",
  "CSS that behaves",
  "JavaScript that thinks",
  "React components",
  "Node APIs",
  "Postgres truth",
  "Ship it live",
  "Pip has your back",
];

const FAQS: { q: string; a: string }[] = [
  {
    q: "Is Tagling really free?",
    a: "Yes. Every lesson, quiz, challenge, playground tool and Pip chat is open without a paywall or account. There is no signup wall — your progress is tied to a private random key stored in your browser.",
  },
  {
    q: "Do I need any experience to start?",
    a: "No. Module 1 assumes you have never written a tag. If you already know some HTML, skim ahead or take a quick quiz and let your results point you at the right module.",
  },
  {
    q: "Who is Pip, and how does it work?",
    a: "Pip is Tagling's AI study buddy. Inside a lesson it receives that lesson's real content (looked up on the server) plus your level and weak quiz topics, so its explanations stay grounded. In the chat dock you can switch between tutor mode and plain conversation. Pip is AI and can be wrong — verify code before you ship it.",
  },
  {
    q: "Where is my progress stored?",
    a: "First in your browser's local storage. It is also backed up — merged, never overwritten — to a private record in Postgres keyed by a random learner ID, so switching browsers can restore your lessons, notes, XP and quiz history. See the privacy page for the full picture.",
  },
  {
    q: "Are the leaderboard scores real?",
    a: "Every name on the leaderboard comes from an actual quiz submission that the server re-graded before saving. There are no demo users, seeded scores or fake activity. If nobody has published a score in a time range, you'll see an honest empty state.",
  },
  {
    q: "What powers Tagling itself?",
    a: "The frontend is Next.js and React, deployed on Vercel. The API is a small TypeScript server and the database is PostgreSQL, both on Render. AI replies come through a hosted model provider. The footer's stack line is not decoration.",
  },
];

export default function HomePage() {
  const phaseModules = phases.map((phase) => ({
    phase,
    modules: phase.moduleSlugs
      .map((slug) => course.modules.find((m) => m.slug === slug))
      .filter((m): m is NonNullable<typeof m> => Boolean(m)),
  }));

  return (
    <main id="main">
      <Hero />

      <div className="ticker" aria-hidden>
        <div className="ticker-track">
          {[0, 1].map((copy) => (
            <div className="ticker-group" key={copy}>
              {TICKER_ITEMS.map((item) => (
                <span className="ticker-item" key={`${copy}-${item}`}>
                  {item}
                  <span className="ticker-star">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Meet Pip */}
      <section className="pip-band" id="pip" aria-labelledby="pip-band-title">
        <div className="wrap pip-band-grid">
          <div className="pip-stage">
            <div className="pip-stage-disc" aria-hidden />
            <div className="pip-stage-dots" aria-hidden />
            <div className="pip-stage-pip">
              <Pip mood="wave" size={300} />
            </div>
            <span className="pip-sticker pip-sticker-1">mood: curious</span>
            <span className="pip-sticker pip-sticker-2">tutor mode</span>
            <span className="pip-sticker pip-sticker-3">just chat</span>
          </div>

          <div className="pip-band-copy">
            <p className="eyebrow eyebrow-light">meet your study buddy</p>
            <h2 id="pip-band-title" className="pip-band-title">
              This is Pip.
              <br />
              It lives between tags.
            </h2>
            <p className="pip-band-lead">
              Part class pet, part patient tutor. Pip reads the lesson you&apos;re on, notices the
              topics your quizzes say you should revisit, and explains things without making you
              feel silly for asking.
            </p>

            <ul className="pip-band-list">
              <li>
                <span className="pip-band-icon" aria-hidden>
                  <GraduationCap size={20} />
                </span>
                <span>
                  <strong>Explains at your level</strong>
                  <span>
                    Plain-English version, quick summary or a deeper dive — in any lesson&apos;s side
                    panel.
                  </span>
                </span>
              </li>
              <li>
                <span className="pip-band-icon" aria-hidden>
                  <MessageCircle size={20} />
                </span>
                <span>
                  <strong>Talks when you need it</strong>
                  <span>
                    Open the chat dock from any page to ask a web question or simply think out loud.
                  </span>
                </span>
              </li>
              <li>
                <span className="pip-band-icon" aria-hidden>
                  <Brain size={20} />
                </span>
                <span>
                  <strong>Reads your code — and your bugs</strong>
                  <span>
                    Paste HTML, CSS, JS, React or SQL into the review bench for structured feedback
                    and a corrected snippet.
                  </span>
                </span>
              </li>
            </ul>

            <div className="pip-band-actions">
              <OpenPipButton mode="chat" className="btn btn-butter btn-lg">
                <MessageCircle size={17} aria-hidden />
                Chat with Pip
              </OpenPipButton>
              <OpenPipButton mode="tutor" className="btn btn-ghost-light btn-lg">
                <Sparkles size={17} aria-hidden />
                Ask a tutor question
              </OpenPipButton>
            </div>
            <p className="pip-band-fine">
              Pip is AI and can make mistakes. Treat its answers like a keen classmate&apos;s notes:
              useful, but worth checking.
            </p>
          </div>
        </div>
      </section>

      {/* Curriculum trail */}
      <section className="trail-section" id="curriculum" aria-labelledby="trail-title">
        <div className="wrap">
          <Reveal>
            <SectionHeading
              kicker="the path"
              title="Sixteen modules. Four phases. One working stack."
              description={`${totalLessons} lessons, ${courseMinutes} minutes of focused reading, and an exercise or demo in nearly every stop. Follow the trail top to bottom, or jump to whatever you need — nothing is locked.`}
            />
          </Reveal>

          <div className="trail">
            {phaseModules.map(({ phase, modules }, index) => (
              <Reveal key={phase.id} className={`trail-phase tone-${phase.tone}`}>
                <div className="phase-head">
                  <div className="phase-head-main">
                    <span className="phase-kicker">{phase.kicker}</span>
                    <h3 className="phase-title">{phase.label}</h3>
                    <p className="phase-blurb">{phase.blurb}</p>
                  </div>
                  <div className="phase-side" aria-hidden>
                    <span className="phase-big">{String(index + 1).padStart(2, "0")}</span>
                    <span className="phase-count">
                      {modules.length} module{modules.length === 1 ? "" : "s"}
                    </span>
                  </div>
                </div>

                <div className="module-grid">
                  {modules.map((mod) => {
                    const Icon = moduleIcon(mod.icon);
                    const minutes = mod.lessons.reduce((sum, l) => sum + l.duration, 0);
                    const first = mod.lessons[0]!;
                    return (
                      <Link
                        key={mod.slug}
                        href={`/learn/${mod.slug}/${first.slug}`}
                        className="module-card"
                      >
                        <div className="module-card-top">
                          <span className="module-icon" aria-hidden>
                            <Icon size={22} />
                          </span>
                          <div className="module-card-heading">
                            <h4>{mod.title}</h4>
                            <p>{mod.tagline}</p>
                          </div>
                        </div>
                        <ul className="module-lessons">
                          {mod.lessons.slice(0, 3).map((lesson) => (
                            <li key={lesson.slug}>{lesson.title}</li>
                          ))}
                          {mod.lessons.length > 3 ? (
                            <li className="module-lessons-more">
                              + {mod.lessons.length - 3} more lesson
                              {mod.lessons.length - 3 === 1 ? "" : "s"}
                            </li>
                          ) : null}
                        </ul>
                        <div className="module-card-foot">
                          <span>
                            {mod.lessons.length} lessons · {minutes} min
                          </span>
                          <span className="module-card-go">
                            Open <ArrowRight size={14} aria-hidden />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Stack explorer */}
      <section className="stack-section" id="stack" aria-labelledby="stack-title">
        <div className="wrap">
          <Reveal>
            <SectionHeading
              kicker="the stack, layer by layer"
              title="One request, seven layers. Poke around."
              description="Every web app you love is the same seven ideas holding hands. Tap a layer to see what it does, a taste of its code, and where Tagling teaches it."
            />
          </Reveal>
          <Reveal className="stack-reveal">
            <StackExplorer />
          </Reveal>
        </div>
      </section>

      <LiveStats />

      {/* Tool bench */}
      <section className="bench-section" aria-labelledby="bench-title">
        <div className="wrap">
          <Reveal>
            <SectionHeading
              kicker="the workbench"
              title="Learn it. Then get your hands dirty."
              description="Reading gets you the idea; typing gets you the skill. Every tool here talks to the same real backend as the lessons."
            />
          </Reveal>

          <Reveal>
            <div className="bench-list">
              <Link href="/playground" className="bench-row">
                <span className="bench-icon tone-sky" aria-hidden>
                  <FlaskConical size={22} />
                </span>
                <span className="bench-main">
                  <span className="bench-title">
                    Code Playground <span className="bench-tag">HTML · CSS · JS</span>
                  </span>
                  <span className="bench-desc">
                    Three highlighted editors, a sandboxed live preview and a real console. Nothing
                    you break here can hurt anything.
                  </span>
                </span>
                <span className="bench-go">
                  Open <ArrowRight size={16} aria-hidden />
                </span>
              </Link>

              <Link href="/challenges" className="bench-row">
                <span className="bench-icon tone-vermilion" aria-hidden>
                  <Wand2 size={22} />
                </span>
                <span className="bench-main">
                  <span className="bench-title">
                    Challenges <span className="bench-tag">12 built-in + AI generator</span>
                  </span>
                  <span className="bench-desc">
                    Short briefs checked against your actual markup, or generate a fresh exercise on
                    24 topics from CSS layout to Postgres schemas.
                  </span>
                </span>
                <span className="bench-go">
                  Open <ArrowRight size={16} aria-hidden />
                </span>
              </Link>

              <Link href="/quiz" className="bench-row">
                <span className="bench-icon tone-butter" aria-hidden>
                  <ClipboardCheck size={22} />
                </span>
                <span className="bench-main">
                  <span className="bench-title">
                    Quizzes <span className="bench-tag">10 · 20 · 30 · 50 questions</span>
                  </span>
                  <span className="bench-desc">
                    Timed, server-graded and explained answer by answer, with links back to the exact
                    lesson to revise. Publish a score to the real leaderboard.
                  </span>
                </span>
                <span className="bench-go">
                  Open <ArrowRight size={16} aria-hidden />
                </span>
              </Link>

              <Link href="/review" className="bench-row">
                <span className="bench-icon tone-mint" aria-hidden>
                  <Brain size={22} />
                </span>
                <span className="bench-main">
                  <span className="bench-title">
                    Pip&apos;s review bench <span className="bench-tag">review · debug</span>
                  </span>
                  <span className="bench-desc">
                    Get structured feedback on HTML, CSS, JavaScript, React or SQL — or paste broken
                    code and an error message and untangle it step by step.
                  </span>
                </span>
                <span className="bench-go">
                  Open <ArrowRight size={16} aria-hidden />
                </span>
              </Link>

              <Link href="/glossary" className="bench-row">
                <span className="bench-icon tone-sky" aria-hidden>
                  <Library size={22} />
                </span>
                <span className="bench-main">
                  <span className="bench-title">
                    Glossary <span className="bench-tag">57 plain-English terms</span>
                  </span>
                  <span className="bench-desc">
                    Every concept gets a plain-words explanation, the technical definition, a runnable
                    example and an “ask Pip” button.
                  </span>
                </span>
                <span className="bench-go">
                  Open <ArrowRight size={16} aria-hidden />
                </span>
              </Link>

              <OpenPipButton mode="chat" className="bench-row bench-row-button">
                <span className="bench-icon tone-vermilion" aria-hidden>
                  <Sparkles size={22} />
                </span>
                <span className="bench-main">
                  <span className="bench-title">
                    Pip chat <span className="bench-tag">tutor or just chat</span>
                  </span>
                  <span className="bench-desc">
                    Not sure what to ask? Open Pip and say hi. Switch modes depending on whether you
                    want a study buddy or a friendly nudge.
                  </span>
                </span>
                <span className="bench-go">
                  Say hi <ArrowRight size={16} aria-hidden />
                </span>
              </OpenPipButton>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq-section" aria-labelledby="faq-title">
        <div className="wrap faq-grid">
          <Reveal className="faq-intro">
            <p className="eyebrow">fair questions</p>
            <h2 id="faq-title" className="faq-title">
              The honest answers.
            </h2>
            <p className="faq-lead">
              No fine print, no dark patterns, no fake social proof. If something here isn&apos;t
              clear, that&apos;s a bug — tell us.
            </p>
            <Link href="/privacy" className="text-link">
              <ShieldCheck size={16} aria-hidden />
              Read the privacy &amp; data page
            </Link>
          </Reveal>

          <Reveal className="faq-list">
            {FAQS.map((item, i) => (
              <details key={item.q} name="faq" className="faq-item" open={i === 0}>
                <summary>
                  <span className="faq-q">{item.q}</span>
                  <span className="faq-icon" aria-hidden>
                    <Plus size={18} />
                  </span>
                </summary>
                <p className="faq-a">{item.a}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Final CTA */}
      <section className="final-cta" aria-labelledby="cta-title">
        <div className="wrap final-cta-grid">
          <div className="final-cta-copy">
            <p className="eyebrow">your move</p>
            <h2 id="cta-title" className="final-cta-title">
              Ready when you are.
            </h2>
            <p className="final-cta-lead">
              One tag is enough to begin. Twelve minutes from now you&apos;ll know what HTML really
              is — and what it isn&apos;t.
            </p>
            <div className="final-cta-actions">
              <Link href="/learn/foundations/welcome-to-html" className="btn btn-ink btn-lg">
                <BookOpen size={18} aria-hidden />
                Start lesson 1
              </Link>
              <Link href="/quiz" className="btn btn-outline btn-lg">
                <Trophy size={17} aria-hidden />
                Test what I know
              </Link>
            </div>
            <p className="final-cta-fine">
              Free · no signup · progress saved locally and backed up privately
            </p>
          </div>
          <div className="final-cta-art" aria-hidden>
            <div className="final-cta-sticker">you&apos;ve got this!</div>
            <Pip mood="cheer" size={250} />
          </div>
        </div>
      </section>
    </main>
  );
}
