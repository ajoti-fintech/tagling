/**
 * Minimal, dependency-free syntax highlighting for the languages Tagling
 * teaches. Produces token spans on a stable class set (see globals.css .tok-*).
 *
 * Every highlighter is a single left-to-right scan over the raw source: the
 * code is split into tokens first, and escaping happens only when a token (or
 * plain gap) is written out. That keeps one token's markup from ever being
 * re-scanned as syntax by a later pass — the bug that used to split `&#39;`
 * into a bogus number span and show literal entities in JS and CSS snippets.
 */

export type CodeLanguage = "html" | "css" | "js" | "jsx" | "ts" | "sql" | "json" | "bash";

export const CODE_LANGUAGES: CodeLanguage[] = ["html", "css", "js", "jsx", "ts", "sql", "json", "bash"];

/** Escape text for use inside an element's text content. Quotes stay literal. */
function escapeCode(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function span(cls: string, text: string): string {
  return `<span class="${cls}">${escapeCode(text)}</span>`;
}

/**
 * Run one global regex over the raw source. Each match is classified into a
 * pre-escaped span; gaps between matches are escaped as plain text.
 */
function highlightWith(
  code: string,
  re: RegExp,
  classify: (m: RegExpExecArray, code: string) => string | null,
): string {
  let out = "";
  let last = 0;
  re.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code)) !== null) {
    if (m[0].length === 0) {
      re.lastIndex += 1;
      continue;
    }
    if (m.index > last) out += escapeCode(code.slice(last, m.index));
    out += classify(m, code) ?? escapeCode(m[0]);
    last = m.index + m[0].length;
  }
  if (last < code.length) out += escapeCode(code.slice(last));
  return out;
}

export function highlightCode(code: string, language: CodeLanguage): string {
  switch (language) {
    case "html":
      return highlightHtml(code);
    case "css":
      return highlightCss(code);
    case "js":
    case "jsx":
    case "ts":
      return highlightJs(code);
    case "sql":
      return highlightSql(code);
    case "json":
      return highlightJson(code);
    case "bash":
      return highlightBash(code);
    default:
      return escapeCode(code);
  }
}

/* --------------------------------- HTML --------------------------------- */

const HTML_RE =
  /(<!--[\s\S]*?-->)|(<!\w[^>]*>)|(<\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*?)(\/?>)|(&[\w#]+;)/g;

function highlightHtml(code: string): string {
  return highlightWith(code, HTML_RE, (m) => {
    if (m[1]) return span("tok-comment", m[1]);
    if (m[2]) return span("tok-keyword", m[2]);
    if (m[3]) {
      return (
        span("tok-punct", m[3]) +
        span("tok-tag", m[4]!) +
        highlightAttrs(m[5] ?? "") +
        span("tok-punct", m[6]!)
      );
    }
    if (m[7]) return span("tok-entity", m[7]);
    return null;
  });
}

function highlightAttrs(text: string): string {
  if (!text) return "";
  let out = "";
  let i = 0;
  const nameRe = /^[a-zA-Z_:][\w:.-]*/;
  while (i < text.length) {
    const ch = text[i]!;
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < text.length && text[j] !== ch) j += 1;
      const stop = j < text.length ? j + 1 : j;
      out += span("tok-string", text.slice(i, stop));
      i = stop;
      continue;
    }
    if (ch === "=") {
      out += span("tok-punct", "=");
      i += 1;
      continue;
    }
    const nm = nameRe.exec(text.slice(i));
    if (nm) {
      out += span("tok-attr", nm[0]);
      i += nm[0].length;
      continue;
    }
    out += escapeCode(ch);
    i += 1;
  }
  return out;
}

/* ---------------------------------- CSS ---------------------------------- */

const CSS_RE =
  /(\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(@[a-z-]+)|((?:[^{}\s][^{}]*?)\s*)(?=\{)|([a-zA-Z-][\w-]*)(?=\s*:)|((?<![\w-])(?:\d*\.\d+|\d+)(?:px|rem|em|%|vh|vw|svh|dvh|deg|ms|s|fr|ch)?)/g;

function highlightCss(code: string): string {
  return highlightWith(code, CSS_RE, (m) => {
    if (m[1]) {
      return span(m[1].startsWith("/*") ? "tok-comment" : "tok-string", m[1]);
    }
    if (m[2]) return span("tok-keyword", m[2]);
    if (m[3]) return span("tok-selector", m[3]);
    if (m[4]) return span("tok-property", m[4]);
    if (m[5]) return span("tok-number", m[5]);
    return null;
  });
}

/* ------------------------------- JavaScript ------------------------------- */

const JS_KEYWORDS =
  "\\b(const|let|var|function|return|if|else|for|while|class|extends|super|new|import|from|export|default|async|await|try|catch|finally|throw|switch|case|break|continue|typeof|instanceof|in|of|this|null|undefined|true|false|static|get|set|do|interface|type|implements|readonly|as|enum)\\b";

const JS_PROTECTED_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:[^`\\]|\\.)*`|'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")/g;

const JS_PLAIN_RE = new RegExp(
  `${JS_KEYWORDS}|(\\b\\d[\\d_]*(?:\\.\\d+)?\\b)|([A-Za-z_$][\\w$]*)(?=\\s*\\()`,
  "g",
);

function highlightJs(code: string): string {
  let out = "";
  let last = 0;
  JS_PROTECTED_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = JS_PROTECTED_RE.exec(code)) !== null) {
    if (m.index > last) out += highlightJsPlain(code.slice(last, m.index));
    const tok = m[1]!;
    out += span(tok.startsWith("//") || tok.startsWith("/*") ? "tok-comment" : "tok-string", tok);
    last = m.index + tok.length;
  }
  if (last < code.length) out += highlightJsPlain(code.slice(last));
  return out;
}

function highlightJsPlain(code: string): string {
  return highlightWith(code, JS_PLAIN_RE, (m) => {
    if (m[1]) return span("tok-keyword", m[1]);
    if (m[2]) return span("tok-number", m[2]);
    if (m[3]) return span("tok-function", m[3]);
    return null;
  });
}

/* ---------------------------------- SQL ---------------------------------- */

const SQL_WORDS =
  "SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|IF|NOT|EXISTS|PRIMARY|KEY|REFERENCES|UNIQUE|DEFAULT|NULL|INDEX|ON|AND|OR|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|JOIN|LEFT|RIGHT|INNER|OUTER|FULL|AS|ASC|DESC|DISTINCT|COUNT|SUM|AVG|MIN|MAX|RETURNING|BEGIN|COMMIT|ROLLBACK|TRANSACTION|CONFLICT|DO|NOTHING|CONSTRAINT|CHECK|FOREIGN|SERIAL|INTEGER|TEXT|VARCHAR|BOOLEAN|TIMESTAMPTZ|JSONB|UUID|IN|IS|LIKE|ILIKE|BETWEEN|CASE|WHEN|THEN|ELSE|END|WITH";

const SQL_RE = new RegExp(
  `(--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)|('(?:[^']|'')*')|(\\b(?:${SQL_WORDS})\\b)|(\\b\\d+(?:\\.\\d+)?\\b)`,
  "gi",
);

function highlightSql(code: string): string {
  return highlightWith(code, SQL_RE, (m) => {
    if (m[1]) return span("tok-comment", m[1]);
    if (m[2]) return span("tok-string", m[2]);
    if (m[3]) return span("tok-keyword", m[3]);
    if (m[4]) return span("tok-number", m[4]);
    return null;
  });
}

/* --------------------------------- JSON ---------------------------------- */

const JSON_RE =
  /("(?:\\.|[^"\\])*")(\s*:)?|("(?:\\.|[^"\\])*")|(-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|\b(true|false|null)\b/g;

function highlightJson(code: string): string {
  return highlightWith(code, JSON_RE, (m) => {
    if (m[1]) {
      if (!m[2]) return span("tok-string", m[1]);
      const colon = m[2].lastIndexOf(":");
      return (
        span("tok-attr", m[1]) +
        escapeCode(m[2].slice(0, colon)) +
        span("tok-punct", ":") +
        escapeCode(m[2].slice(colon + 1))
      );
    }
    if (m[3]) return span("tok-string", m[3]);
    if (m[4]) return span("tok-number", m[4]);
    if (m[5]) return span("tok-keyword", m[5]);
    return null;
  });
}

/* --------------------------------- Bash ---------------------------------- */

const BASH_COMMANDS = new Set([
  "npm",
  "npx",
  "node",
  "git",
  "curl",
  "cd",
  "export",
  "vercel",
  "psql",
  "createdb",
  "docker",
  "render",
]);

const BASH_RE =
  /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'[^']*')|(--?[a-zA-Z][\w-]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z][\w-]*)/g;

function isBashCommandPosition(code: string, index: number): boolean {
  let i = index - 1;
  while (i >= 0 && (code[i] === " " || code[i] === "\t")) i -= 1;
  if (i < 0) return true;
  const prev = code[i]!;
  return prev === "\n" || prev === ";" || prev === "|" || prev === "&";
}

function highlightBash(code: string): string {
  return highlightWith(code, BASH_RE, (m, source) => {
    if (m[1]) return span("tok-comment", m[1]);
    if (m[2]) return span("tok-string", m[2]);
    if (m[3]) return span("tok-attr", m[3]);
    if (m[4]) return span("tok-number", m[4]);
    if (m[5]) {
      if (BASH_COMMANDS.has(m[5]) && isBashCommandPosition(source, m.index)) {
        return span("tok-function", m[5]);
      }
      return null;
    }
    return null;
  });
}
