import { cn } from "@/lib/utils";

/**
 * Tagling brand mark: a tilted tag with a punched hole, a tiny bracket face
 * and Pip's two antenna strokes. Pure SVG so it stays sharp everywhere.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("logo-mark", className)}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="8.5" y="12" width="31" height="30" rx="8" transform="rotate(-7 24 27)" fill="#A9D5F5" stroke="#0D2420" strokeWidth="2.5" />
      <rect x="8" y="7" width="32" height="31" rx="8" fill="#FF5A36" stroke="#0D2420" strokeWidth="2.5" />
      <circle cx="15.5" cy="14.5" r="2.3" fill="#EFF2EA" stroke="#0D2420" strokeWidth="1.8" />
      <path d="M25 16.5 21.5 21 25 25.5M31 16.5 34.5 21 31 25.5" fill="none" stroke="#0D2420" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 31.5c1.8 2 6.2 2 8 0" fill="none" stroke="#0D2420" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("brand", className)}>
      <LogoMark />
      <span className="brand-word">
        tagling<span className="brand-dot">.</span>
      </span>
    </span>
  );
}
