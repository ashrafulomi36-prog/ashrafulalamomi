"use client";
import { LazyMotion, domAnimation, m, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { useRef } from "react";

/** Huge outlined text that scrolls on its own and speeds up / skews with scroll velocity. */
export function VelocityMarquee({ items, base = -1.2, outline = false }: { items: string[]; base?: number; outline?: boolean }) {
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const skew = useTransform(vel, [-2000, 0, 2000], [8, 0, -8]);
  const factor = useTransform(vel, [-2000, 0, 2000], [-4, 0, 4]);
  const dir = useRef(1);
  const row = useRef<HTMLDivElement>(null);
  useAnimationFrame((_, delta) => {
    const w = (row.current?.scrollWidth ?? 0) / 2; if (!w) return;
    let move = base * (delta / 16);
    if (factor.get() < 0) dir.current = -1; else if (factor.get() > 0) dir.current = 1;
    move += dir.current * move * Math.abs(factor.get());
    let nx = x.get() + move;
    if (nx <= -w) nx += w; if (nx > 0) nx -= w;
    x.set(nx);
  });
  const list = (hidden: boolean) => items.map((t, i) => (
    <span key={`${hidden}-${i}`} aria-hidden={hidden || undefined} className={`mx-6 inline-flex items-center gap-12 ${outline ? "outline-text" : ""}`}>{t}<span className="inline-block h-3 w-3 rotate-45 bg-accent md:h-4 md:w-4" aria-hidden /></span>
  ));
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div style={{ skewX: skew }} className="overflow-hidden whitespace-nowrap py-2" role="presentation">
        <m.div ref={row} style={{ x }} className="font-display inline-block text-[clamp(3.2rem,9vw,8.5rem)] leading-none">{list(false)}{list(true)}</m.div>
      </m.div>
    </LazyMotion>
  );
}
