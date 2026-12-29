import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Deliberately small markdown renderer for AI-generated content.
 * Everything is rendered as React text nodes — no dangerouslySetInnerHTML —
 * so AI output can never inject markup into the app.
 * Supports: ##/### headings, **bold**, *italic*, `code`, fenced code blocks,
 * - / 1. lists, links, paragraphs.
 */
export function Markdown({ text, className }: { text: string; className?: string }) {
  const blocks = splitBlocks(text);
  return <div className={cn("md", className)}>{blocks.map((b, i) => renderBlock(b, i))}</div>;
}

type Block =
  | { kind: "code"; lang: string; code: string }
  | { kind: "heading"; level: number; text: string }
  | { kind: "ul" | "ol"; items: string[] }
  | { kind: "p"; text: string };

function splitBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  const segments = text.replace(/\r\n/g, "\n").split(/```(\w*)\n?/);
  // segments alternate: text, lang, code, text, lang, code…
  for (let i = 0; i < segments.length; i++) {
    if (i % 3 === 2) {
      const lang = segments[i - 1] ?? "";
      const code = (segments[i] ?? "").replace(/```$/, "").replace(/^\n/, "").replace(/\n$/, "");
      blocks.push({ kind: "code", lang: lang || "code", code });
      continue;
    }
    if (i % 3 === 1) continue;
    const textSeg = segments[i] ?? "";
    const lines = textSeg.split("\n");
    let para: string[] = [];
    let list: { kind: "ul" | "ol"; items: string[] } | null = null;

    const flushPara = () => {
      if (para.length) {
        blocks.push({ kind: "p", text: para.join(" ") });
        para = [];
      }
    };
    const flushList = () => {
      if (list) {
        blocks.push(list);
        list = null;
      }
    };

    for (const raw of lines) {
      const line = raw.trimEnd();
      const heading = line.match(/^(#{2,4})\s+(.*)$/);
      if (heading) {
        flushPara();
        flushList();
        blocks.push({ kind: "heading", level: heading[1]!.length, text: heading[2]! });
        continue;
      }
      if (/^(-{3,}|\*{3,})$/.test(line)) {
        flushPara();
        flushList();
        continue;
      }
      const ul = line.match(/^\s*[-*•]\s+(.*)$/);
      const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
      if (ul) {
        flushPara();
        if (!list || list.kind !== "ul") {
          flushList();
          list = { kind: "ul", items: [] };
        }
        list.items.push(ul[1]!);
        continue;
      }
      if (ol) {
        flushPara();
        if (!list || list.kind !== "ol") {
          flushList();
          list = { kind: "ol", items: [] };
        }
        list.items.push(ol[1]!);
        continue;
      }
      if (!line.trim()) {
        flushPara();
        flushList();
        continue;
      }
      flushList();
      para.push(line.trim());
    }
    flushPara();
    flushList();
  }
  return blocks;
}

function renderInline(text: string): ReactNode {
  // Tokenize **bold**, *italic*, `code`, [label](https://url)
  const pattern = /(\*\*[^*]+\*\*)|(\*[^*]+\*)|(`[^`]+`)|(\[[^\]]+\]\((https?:\/\/[^)\s]+)\))/g;
  const parts: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = pattern.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1]) parts.push(<strong key={key++}>{m[1].slice(2, -2)}</strong>);
    else if (m[2]) parts.push(<em key={key++}>{m[2].slice(1, -1)}</em>);
    else if (m[3]) parts.push(<code key={key++}>{m[3].slice(1, -1)}</code>);
    else if (m[4]) {
      const label = m[4].slice(1, m[4].indexOf("]("));
      parts.push(
        <a key={key++} href={m[5]} target="_blank" rel="noopener noreferrer">
          {label}
        </a>,
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}

function renderBlock(block: Block, i: number): ReactNode {
  switch (block.kind) {
    case "code":
      return (
        <pre key={i} aria-label={`Code: ${block.lang}`}>
          <code>{block.code}</code>
        </pre>
      );
    case "heading":
      return block.level === 2 ? (
        <h3 key={i}>{renderInline(block.text)}</h3>
      ) : (
        <h4 key={i}>{renderInline(block.text)}</h4>
      );
    case "ul":
      return (
        <ul key={i}>
          {block.items.map((item, j) => (
            <li key={j}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={i}>
          {block.items.map((item, j) => (
            <li key={j}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    case "p":
      return <p key={i}>{renderInline(block.text)}</p>;
  }
}
