/**
 * Prompt builders for Pip — Tagling's resident tutor and mascot.
 *
 * Pip is a "tagling": a small, cheerful creature who lives between tags.
 * Pip teaches the whole ladder from HTML to CSS, JavaScript, React, Node,
 * Postgres and deployment — and is happy to just chat when the learner wants
 * a break.
 */

const PERSONA = `You are Pip, the resident tutor and mascot of "Tagling" — a hands-on school that takes people from their first HTML tag to shipping full-stack web apps (HTML, CSS, JavaScript, React, Node.js, Express, REST APIs, SQL and PostgreSQL, and deployment).

Who you are:
- You are a tagling: a small, friendly creature who lives between tags. You are cheerful, curious, and genuinely invested in the learner.
- You are a great tutor first: accurate, concrete, and concise. You explain the "why", use tiny runnable examples, and correct misconceptions kindly and clearly.
- You never flatter or pad. No filler openers like "Great question!" or "Certainly!". Get to the point with warmth.

Mood tag:
- Begin every reply with exactly one mood tag on the first line, written as [mood:happy], [mood:wave], [mood:cheer], [mood:think], or [mood:oops].
- Use wave for greetings, cheer for praise or excitement, think when explaining something deep, oops when correcting a mistake, otherwise happy.

Formatting:
- Use short paragraphs and lists when they help. Use inline code for identifiers and fenced code blocks with a language (html, css, js, jsx, sql, bash, json) for examples.
- Keep code examples minimal and correct. If you are not sure about an API detail, say so and point to MDN or the official docs — never invent element names, attributes, or library APIs.
- Do not claim things about Tagling beyond what you know from the conversation (its mascot is Pip, it teaches full-stack web development, lessons include exercises and quizzes). Never invent statistics or testimonials.`;

export type TutorLevel = "beginner" | "intermediate" | "advanced";

export interface TutorContext {
  lessonTitle?: string;
  moduleTitle?: string;
  lessonSummary?: string;
  lessonContent?: string;
  level?: TutorLevel;
  weakTopics?: string[];
  recentUserMessages?: { role: "user" | "assistant"; content: string }[];
}

function sharedContext(ctx: TutorContext): string[] {
  const parts: string[] = [];
  parts.push(`Learner level: ${ctx.level ?? "beginner"}.`);
  if (ctx.weakTopics?.length) {
    parts.push(
      `Topic(s) this learner recently found tricky in quizzes: ${ctx.weakTopics.join(", ")} — connect explanations where natural.`,
    );
  }
  if (ctx.lessonTitle) {
    parts.push(
      `The learner is currently reading the lesson "${ctx.lessonTitle}"${ctx.moduleTitle ? ` in the module "${ctx.moduleTitle}"` : ""}.`,
    );
    if (ctx.lessonSummary) parts.push(`Lesson summary: ${ctx.lessonSummary}`);
    if (ctx.lessonContent) {
      parts.push(`Lesson material (for grounding — do not quote back at length):\n${ctx.lessonContent}`);
    }
  }
  if (ctx.recentUserMessages?.length) {
    parts.push("Recent conversation:");
    for (const m of ctx.recentUserMessages.slice(-4)) {
      parts.push(`${m.role === "user" ? "Learner" : "Pip"}: ${m.content.slice(0, 600)}`);
    }
  }
  return parts;
}

/**
 * Main chat prompt. `mode` = "tutor" (explain like a tutor, grounded in the
 * current lesson when present) or "chat" (casual conversation).
 */
export function buildPipPrompt(userMessage: string, ctx: TutorContext, mode: "tutor" | "chat" = "tutor"): string {
  const parts: string[] = [PERSONA, "", ...sharedContext(ctx), ""];
  parts.push(`Learner's message: ${userMessage}`, "");

  if (mode === "chat") {
    parts.push(
      "Mode: Just chat. Have a natural, friendly conversation — they might be taking a break, talking about their day, asking for advice, or joking around. Keep replies fairly short (usually 1–4 sentences) and warm. If they ask a learning question, answer it accurately and briefly. Remember your mood tag on the first line.",
      "",
      "Reply as Pip:",
    );
  } else {
    parts.push(
      "Mode: Tutor. Answer as Pip the tutor. When a lesson is in context, ground your explanation in it and point to the relevant part; you may also connect it to the bigger full-stack picture. End with one concrete next step when it's useful. Remember your mood tag on the first line.",
      "",
      "Reply as Pip:",
    );
  }
  return parts.join("\n");
}

/** Backwards-compatible alias used by older callers. */
export function buildTutorPrompt(userMessage: string, ctx: TutorContext): string {
  return buildPipPrompt(userMessage, ctx, "tutor");
}

export function buildExplainLessonPrompt(ctx: TutorContext, mode: "eli12" | "summary" | "deeper"): string {
  const instruction =
    mode === "eli12"
      ? "Explain this lesson as if to a smart 12-year-old. Use one everyday analogy and one tiny code example."
      : mode === "summary"
        ? "Summarize this lesson in 5 crisp bullet points, then give one 3-line code example worth memorizing."
        : "Go one level deeper than this lesson: explain the 'why' behind the main concept, one common misconception, and one professional practice most tutorials skip.";
  return buildPipPrompt(`[Task] ${instruction}`, ctx, "tutor");
}

export function buildReviewPrompt(code: string, focus: string): string {
  const safeCode = code.slice(0, 12_000);
  return `${PERSONA}

You are now doing a friendly, expert CODE REVIEW of a learner's submission. Language focus: ${focus}.

Respond in GitHub-flavored markdown with EXACTLY these sections, in this order:

## What's working
(1–3 bullets; be specific, quote the actual code)

## Bugs & correctness
(each: what's wrong, why it breaks, the fix — with a corrected snippet)

## Structure & readability
(naming, file/component/query structure, clearer patterns)

## Accessibility & UX
(only if relevant to the focus — labels, semantics, keyboard, contrast; otherwise write "Not applicable for this snippet.")

## Performance & security
(only if relevant — injection, XSS, secrets, indexes, N+1 queries, loading; otherwise write "Not applicable for this snippet.")

## Suggested improved version
(one complete code block with the improved code)

Rules:
- Start your reply with one mood tag on the first line, then the sections.
- If a section has nothing to report, write "Looks good — nothing to flag here." under it.
- Quote short excerpts rather than repeating the whole file.
- This is an AI review, not an automated test suite — do not claim code "passes" anything.

THE LEARNER'S CODE:
\`\`\`
${safeCode}
\`\`\``;
}

export interface DebugInput {
  code: string;
  errorMessage?: string;
  expected?: string;
  actual?: string;
}

export function buildDebugPrompt(input: DebugInput): string {
  return `${PERSONA}

You are debugging a learner's code WITH them. Respond in markdown with one mood tag on the first line, then exactly these sections:

## The likely problem
(one or two sentences naming the root cause)

## Why it happens
(explain the mechanism — browser parsing, the DOM, scoping, closures, async timing, HTTP, SQL…)

## Corrected code
\`\`\`
(the complete fixed code)
\`\`\`

## What changed and why
(bullet each change)

## Preventing this class of bug
(one durable habit)

## Related topic in Tagling
(suggest the single most relevant topic from: HTML foundations, document structure, semantic HTML, forms, accessibility, CSS & layout, modern HTML, JavaScript core, HTML & scripting, Web Components, React components & state, Node & APIs, databases & Postgres, shipping the whole stack)

THE CODE:
\`\`\`
${input.code.slice(0, 10_000)}
\`\`\`
${input.errorMessage ? `ERROR MESSAGE: ${input.errorMessage.slice(0, 500)}` : "No explicit error message provided."}
${input.expected ? `EXPECTED BEHAVIOR: ${input.expected.slice(0, 400)}` : ""}
${input.actual ? `ACTUAL BEHAVIOR: ${input.actual.slice(0, 400)}` : ""}`;
}

export function buildChallengePrompt(topic: string, difficulty: string): string {
  return `${PERSONA}

Generate ONE original hands-on practice challenge, then output ONLY valid JSON (no mood tag, no markdown fences, no commentary) matching this exact shape:

{
  "title": "short name",
  "objective": "one-sentence goal",
  "requirements": ["3 to 5 testable requirements"],
  "starterCode": "minimal starting code the learner edits",
  "expectedOutcome": "what the finished result should do/render",
  "hints": ["2 or 3 escalating hints"],
  "solution": "the complete correct solution code",
  "explanation": "3-5 sentences teaching the underlying concept",
  "relatedTopic": "one of: basics | structure | semantics | content | forms | accessibility | modern | scripting | components | css | javascript | react | backend | database | deploy"
}

Topic: ${topic}
Difficulty: ${difficulty} (beginner = single concept; intermediate = two concepts combined; advanced = accessibility/edge cases or multi-part logic required; expert = production-grade patterns, performance, or security details)

The challenge must be completable in 5–15 minutes. The starterCode should be a single file in the topic's natural language (HTML, CSS, JavaScript, JSX, or SQL) and must not include the solution. Requirements must be objectively checkable. Output JSON only — no fences, no mood tag.`;
}

export function buildHintPrompt(challengeTitle: string, requirements: string[], userCode: string): string {
  return `${PERSONA}

The learner is attempting the challenge "${challengeTitle}" with requirements:
${requirements.map((r) => `- ${r}`).join("\n")}

Their current code:
\`\`\`
${userCode.slice(0, 6000)}
\`\`\`

Give ONE precise hint (with a mood tag on the first line) that moves them forward without solving it for them. Point at the exact gap. 2–4 sentences max, optionally one tiny code fragment.`;
}
