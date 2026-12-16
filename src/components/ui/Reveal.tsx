"use client";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/** Scroll-triggered reveal. Content is visible without JS-driven delay beyond a short fade; respects reduced motion. */
export function Reveal({ children, delay = 0, className, as = "div" }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "li" | "article" }) {
  const reduce = useReducedMotion();
  const M = m[as];
  return (
    <LazyMotion features={domAnimation} strict>
      <M
        className={className}
        initial={reduce ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -8% 0px" }}
        transition={{ duration: 0.55, delay, ease: [0.2, 0.7, 0.2, 1] }}
      >
        {children}
      </M>
    </LazyMotion>
  );
}
