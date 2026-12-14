import type { ReactNode } from "react";

export function PageHeader({ index, label, title, intro, children }: { index?: string; label: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden border-b border-line">
      <div className="glow -right-40 -top-40 h-[28rem] w-[28rem]" aria-hidden />
      <div className="container-x relative pb-12 pt-16 md:pb-16 md:pt-24">
        <p className="eyebrow">{index && <b>{index}</b>}{label}</p>
        <h1 className="h1 font-display mt-4 max-w-4xl">{title}</h1>
        {intro && <p className="lead mt-6">{intro}</p>}
        {children}
      </div>
    </header>
  );
}
