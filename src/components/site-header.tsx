"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Brain,
  ClipboardCheck,
  FlaskConical,
  Library,
  Menu,
  Search,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/learn", label: "Learn", icon: BookOpen },
  { href: "/playground", label: "Playground", icon: FlaskConical },
  { href: "/challenges", label: "Challenges", icon: Sparkles },
  { href: "/quiz", label: "Quiz", icon: ClipboardCheck },
  { href: "/review", label: "Pip's review", icon: Brain },
  { href: "/glossary", label: "Glossary", icon: Library },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/learn") return pathname === "/learn" || pathname.startsWith("/learn/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand-link" aria-label="Tagling home">
          <Logo />
        </Link>

        <nav className="main-nav" aria-label="Primary">
          <ul>
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn("nav-link", active && "is-active")}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="header-actions">
          <Link href="/search" className="icon-btn" aria-label="Search Tagling" title="Search">
            <Search size={18} aria-hidden />
          </Link>
          <ThemeToggle />
          <button
            type="button"
            className="icon-btn menu-toggle"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="mobile-menu" id="mobile-nav">
          <nav aria-label="Mobile primary">
            <ul>
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn("mobile-nav-link", active && "is-active")}
                      aria-current={active ? "page" : undefined}
                    >
                      <item.icon size={18} aria-hidden />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/search"
                  className={cn("mobile-nav-link", isActive(pathname, "/search") && "is-active")}
                >
                  <Search size={18} aria-hidden />
                  Search everything
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
