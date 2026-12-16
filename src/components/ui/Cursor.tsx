"use client";
import { useEffect, useRef, useState } from "react";

/** Custom cursor: precise dot + trailing ring that grows over interactive elements. Fine pointers only. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null), ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOn(true);
    document.documentElement.classList.add("has-cursor");
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0, hover = false;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      const el = (e.target as HTMLElement | null)?.closest?.("a,button,summary,[data-cursor]") as HTMLElement | null;
      hover = !!el;
      const l = el?.closest("[data-cursor-label]")?.getAttribute("data-cursor-label") ?? "";
      setLabel((p) => (p === l ? p : l));
      ring.current?.setAttribute("data-hover", hover ? (l ? "label" : "link") : "");
    };
    const loop = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); document.documentElement.classList.remove("has-cursor"); };
  }, []);
  if (!on) return null;
  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden><span>{label}</span></div>
      <div ref={dot} className="cursor-dot" aria-hidden />
    </>
  );
}
