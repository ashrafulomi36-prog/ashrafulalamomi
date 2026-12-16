"use client";
import { createContext, useContext, type ReactNode } from "react";

export type UiCtx = { off: boolean; speed: number; short: boolean };
const Ctx = createContext<UiCtx>({ off: false, speed: 1, short: true });
/** Admin-controlled motion settings for client components. speed: 1 = fast, ~1.7 = normal. */
export function UiProvider({ motion, short, children }: { motion: "fast" | "normal" | "off"; short: boolean; children: ReactNode }) {
  return <Ctx.Provider value={{ off: motion === "off", speed: motion === "normal" ? 1.7 : 1, short }}>{children}</Ctx.Provider>;
}
export const useUi = () => useContext(Ctx);
