"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleField } from "@/app/(admin)/control-room/actions";
import { useToast } from "./ui";

export interface ToggleItem { id: string; label: string; sub?: string; on: boolean }

export function ToggleList({ title, resource, field, items, hint }: { title: string; resource: string; field: string; items: ToggleItem[]; hint?: string }) {
  const router = useRouter(); const toast = useToast(); const [pending, start] = useTransition();
  return (
    <section className="card p-5">
      <h2 className="font-display text-xl">{title}</h2>{hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {items.length === 0 ? <p className="mt-4 text-sm text-muted">Nothing here yet.</p> : (
        <ul className="mt-4 divide-y divide-line">
          {items.map((i) => (
            <li key={i.id} className="flex items-center justify-between gap-4 py-2.5">
              <span className="min-w-0 text-sm"><span className="block truncate">{i.label}</span>{i.sub && <span className="block truncate text-xs text-muted">{i.sub}</span>}</span>
              <button role="switch" aria-checked={i.on} aria-label={`${i.label}: ${i.on ? "on" : "off"}`} disabled={pending}
                onClick={() => start(async () => { const r = await toggleField(resource, i.id, field, !i.on); if (!r.ok) return toast(r.error, "error"); toast(`${i.label} ${!i.on ? "enabled" : "disabled"}`); router.refresh(); })}
                className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${i.on ? "border-accent bg-accent" : "border-line-strong bg-surface2"}`}>
                <span className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white transition-all ${i.on ? "left-[1.45rem]" : "left-0.5"}`} style={{ height: "1.1rem", width: "1.1rem", top: "0.2rem" }} />
              </button>
            </li>))}
        </ul>)}
    </section>
  );
}
