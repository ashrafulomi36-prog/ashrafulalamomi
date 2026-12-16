import type { ReactNode } from "react";
import { SplitHeading } from "@/components/ui/motion";

export function PageHeader({ index, label, title, intro, children }: { index?: string; label: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden border-b border-line">
      <div className="container-x relative pb-12 pt-16 md:pb-16 md:pt-24">
        <p className="eyebrow">{index && <b>{index}</b>}{label}</p>
        {typeof title === "string"
          ? <SplitHeading text={title} className="h1 font-display mt-4 max-w-4xl" delay={0} />
          : <h1 className="h1 font-display mt-4 max-w-4xl">{title}</h1>}
        {intro && <p className="lead mt-6 line-clamp-3">{intro}</p>}
        {children}
      </div>
    </header>
  );
}
