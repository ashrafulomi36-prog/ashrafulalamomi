import { Fragment } from "react";

/** Minimal safe renderer for admin-authored text: blank-line paragraphs, "## " headings, "- " bullets. No HTML is ever injected. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = text.trim().split(/\n{2,}/).filter(Boolean);
  return (
    <div className={`prose-x ${className ?? ""}`}>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (lines[0].startsWith("## ")) {
          return (
            <Fragment key={i}>
              <h3 className="h3 font-display mb-3 mt-8 text-fg">{lines[0].slice(3)}</h3>
              {lines.length > 1 && <p>{lines.slice(1).join(" ")}</p>}
            </Fragment>
          );
        }
        if (lines.every((l) => l.startsWith("- "))) {
          return <ul key={i} className="mb-4 list-disc space-y-1 pl-5 text-muted">{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>;
        }
        return <p key={i}>{b.replace(/\n/g, " ")}</p>;
      })}
    </div>
  );
}
