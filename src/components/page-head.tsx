import type { ReactNode } from "react";
import { Pip, type PipMood } from "@/components/pip";

/**
 * Shared poster-style header for tool pages: kicker, huge title, lead copy,
 * and Pip in a sticker circle with an optional margin note.
 */
export function PageHead({
  kicker,
  title,
  lead,
  mood = "wave",
  note,
  children,
}: {
  kicker: string;
  title: string;
  lead?: ReactNode;
  mood?: PipMood;
  note?: string;
  children?: ReactNode;
}) {
  return (
    <section className="page-head">
      <div className="wrap-wide page-head-grid">
        <div className="page-head-copy">
          <p className="eyebrow">{kicker}</p>
          <h1 className="page-title">{title}</h1>
          {lead ? <p className="page-lead">{lead}</p> : null}
          {children}
        </div>
        <div className="page-head-aside" aria-hidden="true">
          <div className="page-head-pip">
            <Pip mood={mood} size={118} />
          </div>
          {note ? <p className="page-head-note">{note}</p> : null}
        </div>
      </div>
    </section>
  );
}
