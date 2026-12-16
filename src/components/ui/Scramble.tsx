"use client";
import { useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useUi } from "./UiContext";

const GLYPHS = "!<>-_/[]{}=+*^?#01";

/** Decodes text from random glyphs when scrolled into view. Final text is in the markup (SEO / no-JS safe). */
export function Scramble({ text, className = "", delay = 0, as: Tag = "span" }: { text: string; className?: string; delay?: number; as?: "span" | "h2" | "p" }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const [out, setOut] = useState(text);
  const { off, speed } = useUi();
  useEffect(() => {
    if (!inView || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (off) return;
    let frame = 0; const total = (8 + text.length * 0.45) * speed;
    const t0 = setTimeout(function tick() {
      frame++;
      const done = Math.floor((frame / total) * text.length);
      setOut(text.split("").map((ch, i) => (ch === " " || i < done ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(""));
      if (frame < total) id = window.setTimeout(tick, 22); else setOut(text);
    }, delay * 400);
    let id = 0;
    return () => { clearTimeout(t0); clearTimeout(id); };
  }, [inView, text, delay, off, speed]);
  const T = Tag as "span";
  return <T ref={ref as React.RefObject<HTMLSpanElement>} className={className} aria-label={text}><span aria-hidden style={{ whiteSpace: "pre-wrap" }}>{out}</span></T>;
}

/** Cycles through short phrases, each decoded in turn. */
export function RoleTicker({ roles }: { roles: string[] }) {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(roles[0] ?? "");
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || roles.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % roles.length), 2800);
    return () => clearInterval(id);
  }, [roles.length]);
  useEffect(() => {
    const text = roles[i] ?? ""; let f = 0; let t = 0;
    const tick = () => { f++; const d = Math.floor((f / 9) * text.length); setOut(text.split("").map((c, k) => (c === " " || k < d ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("")); if (f < 9) t = window.setTimeout(tick, 28); else setOut(text); };
    tick();
    return () => clearTimeout(t);
  }, [i, roles]);
  return <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent md:text-sm" aria-label={roles.join(", ")}><span aria-hidden>▍{out}</span></p>;
}
