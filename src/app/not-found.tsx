import Link from "next/link";
import { ArrowLeft, BookOpen, Search } from "lucide-react";
import { Pip } from "@/components/pip";
import { buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <main id="main" className="page-body">
      <div className="wrap">
        <div className="nf">
          <div className="nf-inner">
            <div className="nf-art" aria-hidden="true">
              <Pip mood="oops" size={204} />
            </div>
            <p className="eyebrow" style={{ margin: 0 }}>pip checked every tag</p>
            <p className="nf-code" aria-hidden="true">404</p>
            <h1 className="nf-title">This tag never closed</h1>
            <p className="nf-desc">
              Like an unclosed &lt;div&gt;, this page is missing from the document. Pip looked everywhere between
              the tags — the lessons, quizzes, and Playground are all still exactly where you left them.
            </p>
            <p className="mono" style={{ fontSize: 12, color: "var(--muted)", margin: 0 }}>
              {"<!-- 404: route not found -->"}
            </p>
            <div className="nf-actions">
              <Link href="/learn" className={buttonClass("primary", "md")}>
                <BookOpen size={16} aria-hidden />
                Open the dashboard
              </Link>
              <Link href="/search" className={buttonClass("outline", "md")}>
                <Search size={16} aria-hidden />
                Search Tagling
              </Link>
              <Link href="/" className={buttonClass("ghost", "md")}>
                <ArrowLeft size={16} aria-hidden />
                Back home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
