"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, FlaskConical } from "lucide-react";
import { highlightCode, type CodeLanguage } from "@/lib/highlight";
import { playgroundBucket } from "@/lib/lang";
import { cn } from "@/lib/utils";

export const PLAYGROUND_LOAD_KEY = "tagling:playground-load";

/**
 * Highlighted, copyable code block with an optional "Open in Playground"
 * action that hands HTML/CSS/JS to /playground via sessionStorage.
 * Other languages (JSX, SQL, JSON, bash) are copy-only — the playground runs
 * browser HTML/CSS/JS, so sending them there would be misleading.
 */
export function CodeBlock({
  code,
  language,
  title,
  runnable,
  className,
}: {
  code: string;
  language: CodeLanguage;
  title?: string;
  runnable?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => highlightCode(code, language), [code, language]);

  const canRun =
    Boolean(runnable) && (language === "html" || language === "css" || language === "js");

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* clipboard unavailable */
      }
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function openInPlayground() {
    const bucket = playgroundBucket(language);
    const payload = { html: "", css: "", js: "", [bucket]: code };
    try {
      sessionStorage.setItem(PLAYGROUND_LOAD_KEY, JSON.stringify(payload));
    } catch {
      /* sessionStorage may be unavailable; the playground still opens */
    }
    router.push("/playground");
  }

  return (
    <div className={cn("codeblock", className)}>
      <div className="codeblock-head">
        <span className="codeblock-label">
          <span className="codeblock-dots" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          <span className="codeblock-lang">{language}</span>
          {title ? <span className="codeblock-title">{title}</span> : null}
        </span>
        <span className="codeblock-actions">
          {canRun ? (
            <button
              type="button"
              className="codeblock-btn"
              onClick={openInPlayground}
              title="Open this snippet in the code playground"
            >
              <FlaskConical size={13} aria-hidden />
              <span>Playground</span>
            </button>
          ) : null}
          <button
            type="button"
            className="codeblock-btn"
            onClick={copy}
            aria-label={copied ? "Copied" : `Copy ${language} code`}
            title={copied ? "Copied" : "Copy code"}
          >
            {copied ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </span>
      </div>
      <pre tabIndex={0} aria-label={title ? `${title} (${language})` : `${language} code example`}>
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  );
}
