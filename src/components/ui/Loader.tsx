"use client";
import { animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/** One-time intro per browser session: counter + curtain reveal. Never blocks when JS/motion is unavailable. */
export function Loader() {
  const [phase, setPhase] = useState<"show" | "out" | "gone">("show");
  const num = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("omi-intro") === "1"; } catch {}
    if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) { setPhase("gone"); return; }
    try { sessionStorage.setItem("omi-intro", "1"); } catch {}
    const c = animate(0, 100, { duration: 1.1, ease: [0.4, 0, 0.2, 1], onUpdate: (v) => { if (num.current) num.current.textContent = String(Math.round(v)).padStart(3, "0"); } });
    const t1 = setTimeout(() => setPhase("out"), 1250), t2 = setTimeout(() => setPhase("gone"), 2150);
    return () => { c.stop(); clearTimeout(t1); clearTimeout(t2); };
  }, []);
  if (phase === "gone") return null;
  return (
    <div id="intro" className={`intro ${phase === "out" ? "intro-out" : ""}`} aria-hidden>
      <div className="intro-panel intro-top" /><div className="intro-panel intro-bot" />
      <div className="intro-core">
        <p className="font-display text-5xl md:text-7xl">Omi<span className="text-accent">.</span></p>
        <p className="eyebrow mt-4">Loading experience <span ref={num} className="tabular-nums text-fg">000</span></p>
        <div className="intro-bar"><i /></div>
      </div>
    </div>
  );
}
