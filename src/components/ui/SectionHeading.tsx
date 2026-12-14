import type { ReactNode } from "react";

export function SectionHeading({ index, label, title, intro, action }: { index?: string; label: string; title: ReactNode; intro?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
      <div className="max-w-2xl">
        <p className="eyebrow">{index && <b>{index}</b>}{label}</p>
        <h2 className="h2 font-display mt-3">{title}</h2>
        {intro && <p className="lead mt-4">{intro}</p>}
      </div>
      {action}
    </div>
  );
}
