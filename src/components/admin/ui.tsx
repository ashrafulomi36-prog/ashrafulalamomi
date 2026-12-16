"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

/* ---------- toast ---------- */
type Kind = "ok" | "error";
const ToastCtx = createContext<(msg: string, kind?: Kind) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<{ id: number; msg: string; kind: Kind }[]>([]);
  const push = useCallback((msg: string, kind: Kind = "ok") => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, msg, kind }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), kind === "error" ? 7000 : 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] grid max-w-sm gap-2" role="status" aria-live="polite">
        {items.map((i) => (
          <div key={i.id} className={`card flex items-start gap-3 px-4 py-3 text-sm shadow-xl ${i.kind === "error" ? "!border-[var(--danger)]" : "!border-[var(--ok)]"}`}>
            <span className={i.kind === "error" ? "text-danger" : "text-ok"} aria-hidden>{i.kind === "error" ? "✕" : "✓"}</span><span>{i.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- dialog (native <dialog>: focus trap, Esc, backdrop) ---------- */
export function Dialog({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="modal" style={wide ? { width: "min(100% - 1.5rem, 64rem)" } : undefined} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {open && (
        <>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-xl">{title}</h2>
            <button type="button" className="btn btn-sm !px-2" onClick={onClose} aria-label="Close dialog"><X size={16} aria-hidden /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-line px-5 py-4">{footer}</div>}
        </>
      )}
    </dialog>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Delete", busy, onConfirm, onClose }: { open: boolean; title: string; message: string; confirmLabel?: string; busy?: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title={title} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-danger" onClick={onConfirm} disabled={busy}>{busy ? "Working…" : confirmLabel}</button></>}>
      <p className="text-muted">{message}</p>
    </Dialog>
  );
}

export function Tabs({ tabs }: { tabs: { id: string; label: string; node: ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  return (
    <div>
      <div role="tablist" aria-label="Sections" className="mb-6 flex gap-2 overflow-x-auto border-b border-line pb-3">
        {tabs.map((t) => (
          <button key={t.id} role="tab" type="button" id={`tab-${t.id}`} aria-selected={active === t.id} aria-controls={`panel-${t.id}`} onClick={() => setActive(t.id)}
            className={`btn btn-sm shrink-0 ${active === t.id ? "btn-primary" : ""}`}>{t.label}</button>
        ))}
      </div>
      {tabs.map((t) => <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={active !== t.id}>{active === t.id && t.node}</div>)}
    </div>
  );
}

export function Empty({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="card grid place-items-center gap-2 px-6 py-14 text-center">
      <p className="font-display text-xl">{title}</p>{hint && <p className="max-w-sm text-sm text-muted">{hint}</p>}{action}
    </div>
  );
}

export function PageTitle({ title, intro, action }: { title: string; intro?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="h2 font-display">{title}</h1>{intro && <p className="mt-2 max-w-2xl text-sm text-muted">{intro}</p>}</div>{action}
    </div>
  );
}
