import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PipDock } from "@/components/pip-dock";
import { FollowPopup } from "@/components/follow-popup";
import { SITE_URL } from "@/lib/site";

/* Self-hosted, preloaded variable fonts — no third-party font requests. */
const displayFont = localFont({
  src: "./fonts/big-shoulders-display.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-display",
  fallback: ["Arial Narrow", "Helvetica Neue", "sans-serif"],
});
const bodyFont = localFont({
  src: "./fonts/instrument-sans.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-body",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
const monoFont = localFont({
  src: "./fonts/jetbrains-mono.woff2",
  weight: "100 800",
  style: "normal",
  display: "swap",
  variable: "--font-mono",
  fallback: ["ui-monospace", "SFMono-Regular", "monospace"],
});

const DESCRIPTION =
  "Tagling is a hands-on school for the whole web: HTML, CSS, JavaScript, React, Node, Postgres and deployment. Learn with Pip, a cheerful tutor who lives between tags.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tagling — Learn the whole web, from first tag to full stack",
    template: "%s · Tagling",
  },
  description: DESCRIPTION,
  applicationName: "Tagling",
  authors: [{ name: "Tagling" }],
  creator: "Tagling",
  keywords: [
    "learn HTML",
    "learn CSS",
    "learn JavaScript",
    "learn React",
    "learn Node.js",
    "learn PostgreSQL",
    "full-stack course",
    "web development school",
    "Tagling",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Tagling",
    title: "Tagling — From first tag to full stack",
    description: DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tagling — From first tag to full stack",
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EFF2EA" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1816" },
  ],
  width: "device-width",
  initialScale: 1,
};

/* Runs before first paint so the right palette is showing from the first frame. */
const THEME_BOOT = `(function(){try{var s=localStorage.getItem("tagling-theme");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark");}catch(e){}})();`;

/* Structured data for search engines: the site, its publisher and the course it offers. */
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: "Tagling",
      description: DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: "Tagling",
      url: `${SITE_URL}/`,
      description: DESCRIPTION,
      founder: { "@type": "Person", name: "Ibukun", url: "https://ibukun.devs.surf/" },
    },
    {
      "@type": "Course",
      "@id": `${SITE_URL}/#course`,
      name: "Tagling: Learn the whole web, from first tag to full stack",
      description: DESCRIPTION,
      inLanguage: "en",
      isAccessibleForFree: true,
      provider: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};
const JSON_LD_TEXT = JSON.stringify(JSON_LD).replace(/</g, "\\u003c");

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD_TEXT }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <PipDock />
        <FollowPopup />
        {process.env.NODE_ENV === "production" ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}
