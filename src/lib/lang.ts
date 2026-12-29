import type { CodeLanguage } from "./highlight";

/** Rough, honest language guess for user/AI code snippets (never throws). */
export function guessCodeLanguage(code: string): CodeLanguage {
  const src = code.trim();
  if (!src) return "html";

  // SQL
  if (/^\s*(select|insert\s+into|update\s+\w+\s+set|delete\s+from|create\s+(table|index|database)|alter\s+table|with\s+\w+\s+as)\b/i.test(src)) {
    return "sql";
  }
  // Shell
  if (/^\s*(npm|npx|pnpm|yarn|node|git|curl|cd|mkdir|export|vercel|render)\b/m.test(src) && !/[{};]\s*$/m.test(src)) {
    return "bash";
  }
  // JSON
  if (/^[\[{]/.test(src) && /"[^"]+"\s*:/.test(src) && !/=>|function|const |let /.test(src)) {
    return "json";
  }
  // JSX / React
  if (/import\s+.*from\s+["']react["']|useState|useEffect|=>\s*\(?\s*<|return\s*\(?\s*</.test(src) && /<[A-Za-z]/.test(src)) {
    return "jsx";
  }
  // CSS: a selector block with declarations, and no HTML tags at line start
  if (/^[.#@a-zA-Z*:\[\]][^{}<]*\{[^}]*:[^}]*;?[^}]*\}/.test(src) && !/<\/?[a-z][\w-]*[\s>]/i.test(src)) {
    return "css";
  }
  // JavaScript / TypeScript
  if (/\b(function|const|let|var|class|import|export|return|await|async)\b|=>|console\.(log|error|warn)|document\.|window\./.test(src)) {
    return /\b(interface|type\s+\w+\s*=|:\s*(string|number|boolean)\b)/.test(src) ? "ts" : "js";
  }
  // HTML (including fragments)
  if (/<\/?[a-z!][\w-]*[\s>]/i.test(src)) return "html";
  return "html";
}

/** Pick the best review focus for a lesson's module. */
export function reviewFocusForModule(moduleSlug: string): "html" | "css" | "javascript" | "react" | "sql" | "mixed" {
  switch (moduleSlug) {
    case "css-layout":
      return "css";
    case "javascript-core":
    case "interactive-apis":
    case "web-components":
      return "javascript";
    case "react":
      return "react";
    case "databases":
      return "sql";
    case "node-apis":
    case "deploy-fullstack":
      return "javascript";
    default:
      return "html";
  }
}

/** Which playground bucket a code snippet should land in. */
export function playgroundBucket(language: CodeLanguage): "html" | "css" | "js" {
  if (language === "css") return "css";
  if (language === "js" || language === "jsx" || language === "ts") return "js";
  return "html";
}
