import type { LessonBlock } from "@/lib/curriculum/types";
import { CodeBlock } from "@/components/code-block";
import { DemoFrame } from "@/components/demo-frame";
import { Info, Lightbulb, TriangleAlert } from "lucide-react";

/**
 * Renders typed lesson blocks. Text/note HTML is curated course content
 * authored by us (never user input), so server-side rendering is safe.
 */
export function BlocksRenderer({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <>
      {blocks.map((block, i) => (
        <Block key={i} block={block} index={i} />
      ))}
    </>
  );
}

function Block({ block, index }: { block: LessonBlock; index: number }) {
  switch (block.type) {
    case "text":
      return <div className="prose" dangerouslySetInnerHTML={{ __html: block.html }} />;

    case "code":
      return (
        <CodeBlock
          code={block.code}
          language={block.language}
          title={block.title}
          runnable={block.runnable}
        />
      );

    case "note": {
      const tone =
        block.tone === "tip"
          ? { icon: Lightbulb, cls: "lesson-note is-tip" }
          : block.tone === "warning"
            ? { icon: TriangleAlert, cls: "lesson-note is-warning" }
            : { icon: Info, cls: "lesson-note" };
      const Icon = tone.icon;
      return (
        <aside className={tone.cls}>
          <span className="lesson-note-icon" aria-hidden>
            <Icon size={19} />
          </span>
          <div>
            <p className="lesson-note-title">{block.title}</p>
            <div
              className="lesson-note-body prose"
              dangerouslySetInnerHTML={{ __html: block.html }}
            />
          </div>
        </aside>
      );
    }

    case "list": {
      const items = block.items.map((item, j) => (
        <li key={j} dangerouslySetInnerHTML={{ __html: item }} />
      ));
      return block.ordered ? (
        <div className="prose">
          <ol>{items}</ol>
        </div>
      ) : (
        <div className="prose">
          <ul>{items}</ul>
        </div>
      );
    }

    case "table":
      return (
        <div className="lesson-table-wrap">
          <table className="lesson-table">
            <thead>
              <tr>
                {block.head.map((h, j) => (
                  <th key={j} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, j) => (
                <tr key={j}>
                  {row.map((cell, k) => (
                    <td key={k}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "demo":
      return (
        <figure className="lesson-demo" id={`demo-${index}`}>
          <figcaption className="lesson-demo-cap">
            <strong>{block.title}</strong>
            {block.description ? <span>{block.description}</span> : null}
          </figcaption>
          <DemoFrame
            html={block.html}
            css={block.css}
            js={block.js}
            height={block.height ?? 200}
            title={block.title}
          />
          <details className="lesson-demo-source">
            <summary>View source</summary>
            <div className="lesson-demo-source-body">
              <CodeBlock code={block.html} language="html" runnable />
              {block.css ? <CodeBlock code={block.css} language="css" title="Styles" /> : null}
              {block.js ? <CodeBlock code={block.js} language="js" title="Script" /> : null}
            </div>
          </details>
        </figure>
      );
  }
}
