import type { MetadataRoute } from "next";
import { allLessons, lessonHref } from "@/lib/curriculum";

import { SITE_URL } from "@/lib/site";

const BASE = SITE_URL;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: { path: string; priority: number; freq: "weekly" | "monthly" | "yearly" }[] = [
    { path: "", priority: 1, freq: "weekly" },
    { path: "/learn", priority: 0.9, freq: "weekly" },
    { path: "/quiz", priority: 0.8, freq: "weekly" },
    { path: "/playground", priority: 0.8, freq: "monthly" },
    { path: "/challenges", priority: 0.8, freq: "weekly" },
    { path: "/review", priority: 0.7, freq: "monthly" },
    { path: "/glossary", priority: 0.7, freq: "monthly" },
    { path: "/leaderboard", priority: 0.6, freq: "weekly" },
    { path: "/search", priority: 0.4, freq: "monthly" },
    { path: "/privacy", priority: 0.3, freq: "yearly" },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${BASE}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));

  const lessonEntries: MetadataRoute.Sitemap = allLessons.map((ref) => ({
    url: `${BASE}${lessonHref(ref)}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticEntries, ...lessonEntries];
}
