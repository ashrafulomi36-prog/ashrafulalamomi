"use client";
import { LazyMotion, domAnimation, m, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, animate, useInView } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import { useUi } from "./UiContext";

function useCalm() { const r = useReducedMotion(); const { off } = useUi(); return !!r || off; }

/** Thin accent bar showing page scroll progress. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div aria-hidden style={{ scaleX: x }} className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-accent" />
    </LazyMotion>
  );
}

/** Headline revealed word by word (kept as one readable h1 for assistive tech). */
export function SplitHeading({ text, className = "", delay = 0.1 }: { text: string; className?: string; delay?: number }) {
  const reduce = useCalm();
  const { speed } = useUi();
  const words = text.split(" ");
  return (
    <LazyMotion features={domAnimation} strict>
      <h1 className={className} aria-label={text}>
        {words.map((w, i) => (
          <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.12em]">
            <m.span
              className="inline-block"
              initial={reduce ? false : { y: "110%", rotate: 4 }}
              animate={{ y: 0, rotate: 0 }}
              transition={{ duration: 0.45 * speed, delay: delay * speed + i * 0.025 * speed, ease: [0.2, 0.7, 0.2, 1] }}
            >
              {w}&nbsp;
            </m.span>
          </span>
        ))}
      </h1>
    </LazyMotion>
  );
}

/** Soft spotlight that follows the pointer inside its parent (pointer devices only). */
export function Spotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return <div ref={ref} onMouseMove={onMove} className={`spotlight ${className}`}>{children}</div>;
}

/** 3D tilt on hover. */
export function Tilt({ children, className = "", max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const reduce = useCalm();
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0), ry = useMotionValue(0);
  const sx = useSpring(rx, { stiffness: 200, damping: 18 }), sy = useSpring(ry, { stiffness: 200, damping: 18 });
  const onMove = (e: MouseEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
  };
  const reset = () => { rx.set(0); ry.set(0); };
  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={ref} onMouseMove={onMove} onMouseLeave={reset} style={{ perspective: 900 }} className={className}>
        <m.div style={{ rotateX: sx, rotateY: sy, transformStyle: "preserve-3d" }} className="h-full">{children}</m.div>
      </div>
    </LazyMotion>
  );
}

/** Wrapper that nudges its child toward the pointer. */
export function Magnetic({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useCalm();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16 }), sy = useSpring(y, { stiffness: 220, damping: 16 });
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div
        ref={ref}
        style={{ x: sx, y: sy }}
        className={`inline-block ${className}`}
        onMouseMove={(e) => {
          if (reduce || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
          y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
        }}
        onMouseLeave={() => { x.set(0); y.set(0); }}
      >{children}</m.div>
    </LazyMotion>
  );
}

/** Counts up to a real number when scrolled into view. */
export function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useCalm();
  const [v, setV] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 0.8, ease: "easeOut", onUpdate: (n) => setV(Math.round(n)) });
    return () => c.stop();
  }, [inView, to, reduce]);
  return <span ref={ref}>{v}{suffix}</span>;
}

/** Parallax: moves children vertically at a different speed than the scroll. */
export function Parallax({ children, offset = 40, className = "" }: { children: ReactNode; offset?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={ref} className={className}><m.div style={{ y }}>{children}</m.div></div>
    </LazyMotion>
  );
}

/** Container that staggers its Item children in on scroll. */
export function Stagger({ children, className = "", gap = 0.05 }: { children: ReactNode; className?: string; gap?: number }) {
  const reduce = useCalm();
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div className={className} initial={reduce ? false : "hidden"} whileInView="show" viewport={{ once: true, margin: "0px 0px -10% 0px" }} variants={{ show: { transition: { staggerChildren: gap } } }}>{children}</m.div>
    </LazyMotion>
  );
}
export function Item({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div className={className} variants={{ hidden: { opacity: 0, y: 28, scale: 0.97 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: [0.2, 0.7, 0.2, 1] } } }}>{children}</m.div>
    </LazyMotion>
  );
}
