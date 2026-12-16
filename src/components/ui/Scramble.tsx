"use client";
import { useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const GLYPHS = "!<>-_/[]{}=+*^?#01";

/** Decodes text from random glyphs when scrolled into view. Final text is in the markup (SEO / no-JS safe). */
export function Scramble({ text, className = "", delay = 0, as: Tag = "span" }: { text: string; className?: string; delay?: number; as?: "span" | "h2" | "p" }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (!inView || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0; const total = 22 + text.length * 1.2;
    const t0 = setTimeout(function tick() {
      frame++;
      const done = Math.floor((frame / total) * text.length);
      setOut(text.split("").map((ch, i) => (ch === " " || i < done ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(""));
      if (frame < total) id = window.setTimeout(tick, 32); else setOut(text);
    }, delay * 1000);
    let id = 0;
    return () => { clearTimeout(t0); clearTimeout(id); };
  }, [inView, text, delay]);
  const T = Tag as "span";
  return <T ref={ref as React.RefObject<HTMLSpanElement>} className={className} aria-label={text}><span aria-hidden style={{ whiteSpace: "pre-wrap" }}>{out}</span></T>;
}

/** Cycles through short phrases, each decoded in turn. */
export function RoleTicker({ roles }: { roles: string[] }) {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(roles[0] ?? "");
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || roles.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % roles.length), 3200);
    return () => clearInterval(id);
  }, [roles.length]);
  useEffect(() => {
    const text = roles[i] ?? ""; let f = 0; let t = 0;
    const tick = () => { f++; const d = Math.floor((f / 18) * text.length); setOut(text.split("").map((c, k) => (c === " " || k < d ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("")); if (f < 18) t = window.setTimeout(tick, 34); else setOut(text); };
    tick();
    return () => clearTimeout(t);
  }, [i, roles]);
  return <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent md:text-sm" aria-label={roles.join(", ")}><span aria-hidden>▍{out}</span></p>;
}
