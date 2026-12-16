"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { sceneState } from "./sceneState";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

function canWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

/** Mounts the WebGL scene only when it is safe & worthwhile; otherwise the CSS background remains. */
export function SceneRoot({ text = "OMI", density = "high", accent = [0.94, 0.66, 0.36] }: { text?: string; density?: "high" | "medium" | "low"; accent?: [number, number, number] }) {
  const pathname = usePathname();
  const [cfg, setCfg] = useState<{ count: number; mobile: boolean } | null>(null);
  useEffect(() => { sceneState.route = pathname; }, [pathname]);

  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || nav.connection?.saveData || !canWebGL()) return;
    const mobile = matchMedia("(max-width: 820px)").matches || matchMedia("(pointer: coarse)").matches;
    const weak = (nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2;
    const k = density === "low" ? 0.35 : density === "medium" ? 0.65 : 1;
    const count = Math.round((weak ? 9000 : mobile ? 22000 : 38000) * k);
    // Heavy WebGL work starts after the page is interactive (the intro curtain covers this moment).
    let timer = 0;
    const go = () => setCfg({ count, mobile });
    const arm = () => { timer = window.setTimeout(go, 1800); };
    if (document.readyState === "complete") arm(); else window.addEventListener("load", arm, { once: true });
    const move = (e: PointerEvent) => { sceneState.mouse.x = (e.clientX / innerWidth) * 2 - 1; sceneState.mouse.y = -((e.clientY / innerHeight) * 2 - 1); if (e.pointerType !== "mouse") sceneState.lastTouch = performance.now(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", move); window.removeEventListener("load", arm); clearTimeout(timer); };
  }, [density]);

  if (!cfg) return null;
  return <div className="scene-fade fixed inset-0 -z-10" aria-hidden><Scene count={cfg.count} mobile={cfg.mobile} text={text.slice(0, 5).toUpperCase() || "OMI"} accent={accent} /></div>;
}
