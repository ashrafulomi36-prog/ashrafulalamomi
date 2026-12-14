/* eslint-disable @next/next/no-img-element -- admin previews of owner-uploaded images */
"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import type { FieldDef, ResourceDef } from "@/lib/admin/resources";
import { deleteRow, moveRow, saveRow, toggleField } from "@/app/(admin)/control-room/actions";
import { formatBDT } from "@/lib/pricing/engine";
import { ConfirmDialog, Dialog, Empty, useToast } from "./ui";
import { FormFields } from "./FormFields";

type Row = Record<string, unknown> & { id: string };

function Cell({ row, col }: { row: Row; col: ResourceDef["columns"][number] }) {
  const v = row[col.key];
  switch (col.kind) {
    case "bool": return v ? <span className="badge badge-ok">Yes</span> : <span className="badge">No</span>;
    case "money": return v == null ? <span className="text-muted">Manual</span> : <>{formatBDT(Number(v))}</>;
    case "status": return <span className="badge">{String(v ?? "").replace(/_/g, " ")}</span>;
    case "image": return v ? <img src={String(v)} alt="" className="h-10 w-16 rounded object-cover" /> : <span className="grid h-10 w-16 place-items-center rounded bg-surface2 text-xs text-muted">none</span>;
    default: return <span className="line-clamp-2">{v == null || v === "" ? "—" : String(v)}</span>;
  }
}

export function ResourceManager({ def, rows, selectOptions = {}, createLabel }: { def: ResourceDef; rows: Row[]; selectOptions?: Record<string, { value: string; label: string }[]>; createLabel?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<{ id: string | null; values: Record<string, unknown> } | null>(null);
  const [confirm, setConfirm] = useState<Row | null>(null);
  const [error, setError] = useState("");

  const fields: FieldDef[] = useMemo(() => def.fields.map((f) => (selectOptions[f.key] ? { ...f, options: selectOptions[f.key] } : f)), [def.fields, selectOptions]);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? rows.filter((r) => def.searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(t))) : rows;
  }, [rows, q, def.searchKeys]);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, okMsg: string, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) { toast(r.error ?? "Failed", "error"); setError(r.error ?? ""); return; }
      toast(okMsg); setError(""); after?.(); router.refresh();
    });

  const openNew = () => { setError(""); setEditing({ id: null, values: structuredClone(def.defaults) }); };
  const openEdit = (r: Row) => { setError(""); setEditing({ id: r.id, values: structuredClone(r) }); };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs"><Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
          <input className="input !pl-9" type="search" placeholder={`Search ${def.plural.toLowerCase()}…`} aria-label={`Search ${def.plural}`} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <button className="btn btn-primary" onClick={openNew}><Plus size={16} aria-hidden />{createLabel ?? `Add ${def.label}`}</button>
      </div>

      {rows.length === 0 ? <Empty title={`No ${def.plural.toLowerCase()} yet`} hint={`Create your first ${def.label} to get started.`} action={<button className="btn btn-primary mt-2" onClick={openNew}>Add {def.label}</button>} />
        : shown.length === 0 ? <Empty title="No matches" hint="Try a different search." />
        : (
          <div className="card overflow-x-auto">
            <table className="admin-table">
              <thead><tr>{def.columns.map((c) => <th key={c.key} scope="col">{c.label}</th>)}<th scope="col" className="text-right">Actions</th></tr></thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id}>
                    {def.columns.map((c, i) => <td key={c.key} className={i === 0 || c.kind === "image" ? "" : "text-sm"}>{c.kind === "image" || i > 0 ? <Cell row={r} col={c} /> : <button className="text-left font-medium hover:text-accent" onClick={() => openEdit(r)}><Cell row={r} col={c} /></button>}</td>)}
                    <td><div className="flex items-center justify-end gap-1">
                      {def.orderKey && !q && <>
                        <button className="btn btn-sm !px-2" disabled={pending} aria-label={`Move ${String(r[def.titleKey])} up`} onClick={() => run(() => moveRow(def.key, r.id, "up"), "Order updated")}><ArrowUp size={14} aria-hidden /></button>
                        <button className="btn btn-sm !px-2" disabled={pending} aria-label={`Move ${String(r[def.titleKey])} down`} onClick={() => run(() => moveRow(def.key, r.id, "down"), "Order updated")}><ArrowDown size={14} aria-hidden /></button></>}
                      {def.featuredKey && <button className={`btn btn-sm !px-2 ${r[def.featuredKey] ? "!text-accent" : ""}`} disabled={pending} aria-pressed={!!r[def.featuredKey]} aria-label={r[def.featuredKey] ? "Unfeature" : "Feature"} onClick={() => run(() => toggleField(def.key, r.id, def.featuredKey!, !r[def.featuredKey!]), r[def.featuredKey!] ? "Unfeatured" : "Featured")}><Star size={14} aria-hidden fill={r[def.featuredKey] ? "currentColor" : "none"} /></button>}
                      {def.publishKey && <button className="btn btn-sm !px-2" disabled={pending} aria-label={r[def.publishKey] ? "Hide" : "Publish"} title={r[def.publishKey] ? "Hide" : "Publish"} onClick={() => run(() => toggleField(def.key, r.id, def.publishKey!, !r[def.publishKey!]), r[def.publishKey!] ? "Hidden" : "Published")}>{r[def.publishKey] ? <Eye size={14} aria-hidden /> : <EyeOff size={14} aria-hidden />}</button>}
                      <button className="btn btn-sm !px-2" aria-label={`Edit ${String(r[def.titleKey])}`} onClick={() => openEdit(r)}><Pencil size={14} aria-hidden /></button>
                      <button className="btn btn-sm btn-danger !px-2" aria-label={`Delete ${String(r[def.titleKey])}`} onClick={() => setConfirm(r)}><Trash2 size={14} aria-hidden /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      <Dialog open={!!editing} onClose={() => setEditing(null)} wide title={editing?.id ? `Edit ${def.label}` : `New ${def.label}`}
        footer={<><button className="btn" onClick={() => setEditing(null)}>Cancel</button>
          <button className="btn btn-primary" disabled={pending} onClick={() => run(() => saveRow(def.key, editing!.id, editing!.values), "Saved", () => setEditing(null))}>{pending ? "Saving…" : "Save"}</button></>}>
        {editing && <><FormFields fields={fields} values={editing.values} onChange={(values) => setEditing({ ...editing, values })} />{error && <p role="alert" className="error-text mt-4">{error}</p>}</>}
      </Dialog>

      <ConfirmDialog open={!!confirm} busy={pending} title={`Delete ${def.label}?`} message={`“${String(confirm?.[def.titleKey] ?? "")}” will be permanently deleted. This cannot be undone.${def.publishKey ? " If you only want to remove it from the public site, use Hide instead." : ""}`}
        onClose={() => setConfirm(null)} onConfirm={() => run(() => deleteRow(def.key, confirm!.id), "Deleted", () => setConfirm(null))} />
    </div>
  );
}
