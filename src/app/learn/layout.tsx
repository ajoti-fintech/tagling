import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Dashboard & learning path",
  description:
    "Track your progress across the Tagling path: lessons done, streaks, quiz average, challenge history, achievements, revision radar, and all 16 modules from first tag to full stack.",
  alternates: { canonical: "/learn" },
};

export default function LearnLayout({ children }: { children: ReactNode }) {
  return children;
}
