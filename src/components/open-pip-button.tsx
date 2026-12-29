"use client";

import type { ReactNode } from "react";

/** Opens the global Pip dock from any server-rendered section. */
export function OpenPipButton({
  mode = "chat",
  className,
  children,
  ariaLabel,
}: {
  mode?: "tutor" | "chat";
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      aria-label={ariaLabel}
      onClick={() =>
        window.dispatchEvent(new CustomEvent("tagling:open-pip", { detail: { mode } }))
      }
    >
      {children}
    </button>
  );
}
