import { cn } from "@/lib/utils";

export type PipMood = "happy" | "wave" | "think" | "cheer" | "listen" | "oops";

const MOODS: PipMood[] = ["happy", "wave", "think", "cheer", "listen", "oops"];

/** The model is asked to open with "[mood:cheer]" — pull it off before display. */
export function splitMood(raw: string): { mood: PipMood; text: string } {
  const match = raw.match(/^\s*\[mood:\s*([a-zA-Z]+)\s*\]\s*/);
  if (!match) return { mood: "happy", text: raw.trim() };
  const word = (match[1] ?? "").toLowerCase() as PipMood;
  const mood = MOODS.includes(word) ? word : "happy";
  return { mood, text: raw.slice(match[0].length).trim() };
}

/**
 * Pip — a small tagling who lives between tags.
 * One hand-drawn SVG, six honest moods. Body first, face on top, arms tucked
 * behind so raised hands stay clean at any size.
 */
export function Pip({
  mood = "happy",
  size = 120,
  className,
  decorative = true,
}: {
  mood?: PipMood;
  size?: number;
  className?: string;
  decorative?: boolean;
}) {
  const ink = "#0D2420";
  const cream = "#FFF7E8";
  const butter = "#F5C84C";
  const sky = "#A9D5F5";

  const bodyPath =
    "M90 34 C132 34 154 60 154 96 C154 134 128 158 90 158 C52 158 26 134 26 96 C26 60 48 34 90 34 Z";

  return (
    <svg
      viewBox="0 0 180 180"
      width={size}
      height={size}
      className={cn("pip-svg", className)}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : `Pip the tagling, looking ${mood}`}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
    >
      {/* Risograph offset slab */}
      <g transform="translate(8 7)">
        <path d={bodyPath} fill={butter} stroke={ink} strokeWidth="5.5" strokeLinejoin="round" />
      </g>

      {/* Antennae with butter bobbles */}
      <path
        d="M62 44 C52 27 42 24 33 32"
        fill="none"
        stroke={ink}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle cx="30" cy="35" r="7.5" fill={butter} stroke={ink} strokeWidth="4.5" />
      <path
        d="M118 44 C128 27 138 24 147 32"
        fill="none"
        stroke={ink}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle cx="150" cy="35" r="7.5" fill={butter} stroke={ink} strokeWidth="4.5" />

      {/* Feet */}
      <ellipse cx="66" cy="163" rx="20" ry="11" fill={butter} stroke={ink} strokeWidth="5.5" />
      <ellipse cx="114" cy="163" rx="20" ry="11" fill={butter} stroke={ink} strokeWidth="5.5" />
      <path d="M56 162 v5 M70 163 v4 M104 163 v4 M118 162 v5" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />

      {/* Arms (behind body, overlapping its edge) */}
      {mood === "wave" ? (
        <g>
          <path d="M30 108 C18 114 13 126 12 138" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round" />
          <path d="M30 108 C18 114 13 126 12 138" fill="none" stroke="#FF5A36" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="12" cy="142" r="9" fill={butter} stroke={ink} strokeWidth="5" />
          <path d="M150 104 C164 94 170 78 168 64" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round" />
          <path d="M150 104 C164 94 170 78 168 64" fill="none" stroke="#FF5A36" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="168" cy="58" r="9.5" fill={butter} stroke={ink} strokeWidth="5" />
          <path d="M162 54 l4 -5 M168 52 l1 -6" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ) : null}

      {mood === "cheer" ? (
        <g>
          <path d="M32 102 C18 94 12 80 13 66" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round" />
          <path d="M32 102 C18 94 12 80 13 66" fill="none" stroke="#FF5A36" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="13" cy="60" r="9.5" fill={butter} stroke={ink} strokeWidth="5" />
          <path d="M148 102 C162 94 168 80 167 66" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round" />
          <path d="M148 102 C162 94 168 80 167 66" fill="none" stroke="#FF5A36" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="167" cy="60" r="9.5" fill={butter} stroke={ink} strokeWidth="5" />
        </g>
      ) : null}

      {mood === "think" ? (
        <g>
          <path d="M32 104 C18 112 12 126 14 138" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round" />
          <path d="M32 104 C18 112 12 126 14 138" fill="none" stroke="#FF5A36" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="14" cy="142" r="9" fill={butter} stroke={ink} strokeWidth="5" />
          <path d="M148 108 C152 120 136 124 122 122" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round" />
          <path d="M148 108 C152 120 136 124 122 122" fill="none" stroke="#FF5A36" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="118" cy="122" r="9" fill={butter} stroke={ink} strokeWidth="5" />
        </g>
      ) : null}

      {mood === "happy" || mood === "listen" || mood === "oops" ? (
        <g>
          <path d="M31 104 C19 112 13 124 13 136" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round" />
          <path d="M31 104 C19 112 13 124 13 136" fill="none" stroke="#FF5A36" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="13" cy="140" r="9" fill={butter} stroke={ink} strokeWidth="5" />
          <path d="M149 104 C161 112 167 124 167 136" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round" />
          <path d="M149 104 C161 112 167 124 167 136" fill="none" stroke="#FF5A36" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="167" cy="140" r="9" fill={butter} stroke={ink} strokeWidth="5" />
        </g>
      ) : null}

      {/* Main body */}
      <path d={bodyPath} fill="#FF5A36" stroke={ink} strokeWidth="5.5" strokeLinejoin="round" />
      {/* Paper highlight */}
      <path
        d="M44 84 C46 62 62 50 82 48"
        fill="none"
        stroke="rgba(255,247,232,.55)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Halftone corner */}
      <g fill="rgba(13,36,32,.22)">
        <circle cx="132" cy="136" r="3" />
        <circle cx="142" cy="127" r="2.2" />
        <circle cx="124" cy="145" r="2.2" />
        <circle cx="140" cy="141" r="1.8" />
      </g>

      {/* Cream face patch */}
      <ellipse cx="90" cy="92" rx="45" ry="36" fill={cream} stroke={ink} strokeWidth="4.5" />

      {/* Blush */}
      <ellipse cx="57" cy="110" rx="8.5" ry="5" fill="#FFB39B" />
      <ellipse cx="123" cy="110" rx="8.5" ry="5" fill="#FFB39B" />

      {/* Eyes */}
      {mood === "cheer" ? (
        <g fill="none" stroke={ink} strokeWidth="5.5" strokeLinecap="round">
          <path d="M61 93 Q70 81 79 93" />
          <path d="M101 93 Q110 81 119 93" />
        </g>
      ) : mood === "think" ? (
        <g>
          <ellipse cx="70" cy="89" rx="10" ry="12" fill="#FFFDF6" stroke={ink} strokeWidth="4" />
          <ellipse cx="110" cy="89" rx="10" ry="12" fill="#FFFDF6" stroke={ink} strokeWidth="4" />
          <circle cx="74" cy="85" r="4.6" fill={ink} />
          <circle cx="114" cy="85" r="4.6" fill={ink} />
          <circle cx="72.5" cy="83.3" r="1.4" fill={cream} />
          <circle cx="112.5" cy="83.3" r="1.4" fill={cream} />
        </g>
      ) : mood === "oops" ? (
        <g>
          <ellipse cx="70" cy="89" rx="11" ry="13" fill="#FFFDF6" stroke={ink} strokeWidth="4" />
          <ellipse cx="110" cy="89" rx="11" ry="13" fill="#FFFDF6" stroke={ink} strokeWidth="4" />
          <circle cx="70" cy="91" r="3.4" fill={ink} />
          <circle cx="110" cy="91" r="3.4" fill={ink} />
        </g>
      ) : mood === "listen" ? (
        <g>
          <ellipse cx="70" cy="90" rx="10" ry="12.5" fill="#FFFDF6" stroke={ink} strokeWidth="4" />
          <ellipse cx="110" cy="90" rx="10" ry="9.5" fill="#FFFDF6" stroke={ink} strokeWidth="4" />
          <circle cx="70" cy="92" r="4.6" fill={ink} />
          <circle cx="108" cy="92" r="4.6" fill={ink} />
          <circle cx="68.3" cy="90" r="1.5" fill={cream} />
          <circle cx="106.3" cy="90" r="1.5" fill={cream} />
          <path d="M101 76 Q110 72 119 78" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <ellipse cx="70" cy="90" rx="10" ry="12.5" fill="#FFFDF6" stroke={ink} strokeWidth="4" />
          <ellipse cx="110" cy="90" rx="10" ry="12.5" fill="#FFFDF6" stroke={ink} strokeWidth="4" />
          <circle cx={mood === "wave" ? 73 : 70} cy="91" r="4.8" fill={ink} />
          <circle cx={mood === "wave" ? 113 : 110} cy="91" r="4.8" fill={ink} />
          <circle cx={mood === "wave" ? 71.3 : 68.3} cy="89" r="1.6" fill={cream} />
          <circle cx={mood === "wave" ? 111.3 : 108.3} cy="89" r="1.6" fill={cream} />
        </g>
      )}

      {/* Mouth */}
      {mood === "cheer" ? (
        <g>
          <path d="M77 111 Q90 134 103 111 Q90 117 77 111 Z" fill={ink} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M84 122 Q90 118 96 122 Q90 128 84 122 Z" fill="#FF8D70" />
        </g>
      ) : mood === "wave" ? (
        <g>
          <path d="M80 112 Q90 125 100 112 Z" fill={ink} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M85 119 Q90 116 95 119 Q90 124 85 119 Z" fill="#FF8D70" />
        </g>
      ) : mood === "think" ? (
        <ellipse cx="89" cy="116" rx="4.5" ry="5.5" fill={ink} />
      ) : mood === "oops" ? (
        <path d="M82 117 Q86 113 90 117 T98 117" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
      ) : (
        <path d="M82 113 Q90 121 98 113" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      )}

      {/* Mood extras */}
      {mood === "think" ? (
        <g fill={ink}>
          <circle cx="141" cy="46" r="3.4" />
          <circle cx="150" cy="34" r="4.4" />
          <circle cx="161" cy="19" r="5.4" />
        </g>
      ) : null}
      {mood === "oops" ? (
        <path
          d="M148 66 C148 66 141 76 141 81 C141 86 144.5 89 148 89 C151.5 89 155 86 155 81 C155 76 148 66 148 66 Z"
          fill={sky}
          stroke={ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      ) : null}
      {mood === "listen" ? (
        <path d="M149 62 Q158 68 156 80" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      ) : null}
      {mood === "cheer" ? (
        <g stroke={butter} strokeWidth="5" strokeLinecap="round">
          <path d="M22 34 v12 M16 40 h12" />
          <path d="M158 28 v10 M153 33 h10" />
        </g>
      ) : null}
    </svg>
  );
}
