import Link from "next/link";
import { LogoMark } from "./logo";

const COLS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Learn",
    links: [
      { href: "/learn", label: "Dashboard & path" },
      { href: "/learn/foundations/welcome-to-html", label: "First lesson" },
      { href: "/glossary", label: "Glossary" },
      { href: "/search", label: "Search everything" },
    ],
  },
  {
    title: "Build & practise",
    links: [
      { href: "/playground", label: "Code playground" },
      { href: "/challenges", label: "Challenges" },
      { href: "/challenges?tab=ai", label: "Practice generator" },
      { href: "/quiz", label: "Quizzes" },
      { href: "/leaderboard", label: "Leaderboard" },
    ],
  },
  {
    title: "Pip & the small print",
    links: [
      { href: "/review", label: "Code reviewer" },
      { href: "/review?tab=debug", label: "Debugger" },
      { href: "/privacy", label: "Privacy & data" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap-wide">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="footer-brand-link" aria-label="Tagling home">
              <LogoMark />
              <span>tagling.</span>
            </Link>
            <p className="footer-blurb">
              A hands-on school for the whole web. Start with a tag, leave with a full stack deployed
              on the internet — with Pip keeping you company.
            </p>
            <p className="footer-stamp">
              Next.js on Vercel · Node API + Postgres on Render
            </p>
          </div>

          {COLS.map((col) => (
            <nav key={col.title} className="footer-col" aria-label={col.title}>
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Tagling. Built in the open, tested for real.</p>
          <p className="footer-motto">
            No fake users. No fake scores. Just the work.
          </p>
          <p className="footer-credit">
            <a href="https://ibukun.devs.surf/" target="_blank" rel="noopener">
              Built by Ibukun
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
