"use client";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Inertial smooth scrolling (wheel only; touch stays native). Off for reduced motion. */
export function SmoothScroll() {
  const pathname = usePathname();
  const ref = useRef<Lenis | null>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, anchors: true });
    ref.current = lenis;
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    document.documentElement.classList.add("lenis-on");
    return () => { cancelAnimationFrame(raf); lenis.destroy(); ref.current = null; document.documentElement.classList.remove("lenis-on"); };
  }, []);
  useEffect(() => { ref.current?.scrollTo(0, { immediate: true }); }, [pathname]);
  return null;
}
