"use client";
import { LazyMotion, domAnimation, m, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { NamedIcon } from "@/components/ui/icons";
import { VISUALS } from "./Visuals";
import { Scramble } from "@/components/ui/Scramble";

export type Cap = { key: string; title: string; description: string; icon: string; points: string[] };

function Card({ cap, i, n, p }: { cap: Cap; i: number; n: number; p: MotionValue<number> }) {
  const Visual = VISUALS[i % VISUALS.length];
  const scale = useTransform(p, [i / n, 1], [1, 1 - (n - i - 1) * 0.045]);
  const dim = useTransform(p, [i / n, (i + 1) / n], [0, 0.88]);
  return (
    <div className="cap-sticky" style={{ top: `calc(5.5rem + ${i * 1.1}rem)` }}>
      <m.article style={{ scale }} className="cap-card card relative grid overflow-hidden md:grid-cols-[1.1fr_1fr]">
        <div className="relative z-10 flex flex-col justify-between gap-10 p-7 md:p-12">
          <div>
            <div className="flex items-center gap-4">
              <span className="outline-num text-6xl md:text-8xl">{String(i + 1).padStart(2, "0")}</span>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--accent-soft)] text-accent"><NamedIcon name={cap.icon} /></span>
            </div>
            <h3 className="font-display mt-8 text-3xl leading-[1.05] md:text-5xl"><Scramble text={cap.title} /></h3>
            <p className="mt-4 line-clamp-3 max-w-md text-muted">{cap.description}</p>
          </div>
          <ul className="flex flex-wrap gap-2">{cap.points.slice(0, 3).map((x) => <li key={x} className="chip">{x}</li>)}</ul>
        </div>
        <div className="relative min-h-[16rem] md:min-h-0"><Visual /></div>
        <m.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-bg" />
      </m.article>
    </div>
  );
}

/** Cards that stick and stack under each other, shrinking as the next one slides over. */
export function CapStack({ items }: { items: Cap[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={ref} className="relative">
        {items.map((c, i) => <Card key={c.key} cap={c} i={i} n={items.length} p={scrollYProgress} />)}
      </div>
    </LazyMotion>
  );
}
