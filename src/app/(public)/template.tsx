"use client";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";

/** Re-mounts on every navigation: soft page-enter transition. */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}>{children}</m.div>
    </LazyMotion>
  );
}
