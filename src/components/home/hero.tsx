"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Pip } from "@/components/pip";
import { highlightCode } from "@/lib/highlight";

const HERO_CODE = `<!DOCTYPE html>
<html lang="en">
  <head>
    <title>My first real page</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <main class="hero">
      <h1>Hello, internet 👋</h1>
      <button id="cheer">High five</button>
    </main>
    <script src="app.js" defer></script>
  </body>
</html>`;

const HERO_CODE_HTML = highlightCode(HERO_CODE, "html");

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(".hero-kicker", { y: 14, opacity: 0, duration: 0.4 })
          .from(".hero-title-line > span", { yPercent: 112, duration: 0.72, stagger: 0.09 }, "-=0.15")
          .from(".hero-lead, .hero-cta, .hero-points", { y: 18, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.35")
          .from(".hero-code-card", { x: 46, rotate: 5, opacity: 0, duration: 0.7 }, "-=0.65")
          .from(".hero-preview-card", { y: 26, scale: 0.92, opacity: 0, duration: 0.5 }, "-=0.35")
          .from(".hero-pip-wrap", { scale: 0.55, opacity: 0, transformOrigin: "50% 100%", duration: 0.55, ease: "back.out(1.8)" }, "-=0.3")
          .from(".hero-float", { scale: 0.4, opacity: 0, stagger: 0.08, duration: 0.35, ease: "back.out(2)" }, "-=0.25");
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="hero" ref={root}>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="hero-kicker">
            <span className="hero-kicker-dot" aria-hidden />
            A hands-on school for the whole web
          </p>

          <h1 className="hero-title">
            <span className="hero-title-line">
              <span>From first</span>
            </span>
            <span className="hero-title-line">
              <span className="hero-tag">&lt;tag&gt;</span>
            </span>
            <span className="hero-title-line">
              <span>
                to <span className="hero-mark">full stack.</span>
              </span>
            </span>
          </h1>

          <p className="hero-lead">
            Learn HTML, CSS, JavaScript, React, Node, Postgres and deployment by building real
            things — with <strong>Pip</strong>, a cheerful little tutor who lives between tags and
            explains whatever you&apos;re stuck on.
          </p>

          <div className="hero-cta">
            <Link href="/learn/foundations/welcome-to-html" className="btn btn-primary btn-lg">
              Start with lesson 1
              <ArrowRight size={18} aria-hidden />
            </Link>
            <Link href="/quiz" className="btn btn-outline btn-lg">
              <Sparkles size={17} aria-hidden />
              Take a quick quiz
            </Link>
          </div>

          <ul className="hero-points">
            <li>
              <Check size={15} aria-hidden /> 16 modules, 53 lessons
            </li>
            <li>
              <Check size={15} aria-hidden /> No signup to start
            </li>
            <li>
              <Check size={15} aria-hidden /> Free, nothing paywalled
            </li>
          </ul>
        </div>

        <div className="hero-stage" aria-label="A code editor writing a web page, with Pip waving">
          <div className="hero-blob" aria-hidden />
          <span className="hero-float hero-float-1" aria-hidden>
            &lt;css&gt;
          </span>
          <span className="hero-float hero-float-2" aria-hidden>
            {"{ js }"}
          </span>
          <span className="hero-float hero-float-3" aria-hidden>
            SELECT *
          </span>

          <div className="hero-code-card">
            <div className="hero-code-bar">
              <span className="hero-dots" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              <span className="hero-code-name">index.html</span>
              <span className="hero-code-live">● unsaved masterpiece</span>
            </div>
            <pre className="hero-code" aria-label="Example HTML document">
              <code dangerouslySetInnerHTML={{ __html: HERO_CODE_HTML }} />
            </pre>
          </div>

          <div className="hero-preview-card">
            <div className="hero-preview-top">
              <span className="hero-preview-dots" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              <span>your page · live</span>
            </div>
            <div className="hero-preview-body">
              <p className="hero-preview-hi">Hello, internet 👋</p>
              <p className="hero-preview-sub">Look what you just made.</p>
              <span className="hero-preview-btn" aria-hidden>
                High five
              </span>
            </div>
          </div>

          <div className="hero-pip-wrap">
            <div className="hero-pip-bubble">
              hi, I&apos;m Pip!
              <span className="hero-pip-bubble-tail" aria-hidden />
            </div>
            <Pip mood="wave" size={196} />
          </div>
        </div>
      </div>
    </section>
  );
}
