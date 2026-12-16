"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, Search, Trash2 } from "lucide-react";
import { deleteQuotation, updateQuotation } from "@/app/(admin)/control-room/actions";
import { formatBDT, type QuoteBreakdown } from "@/lib/pricing/engine";
import { ConfirmDialog, Dialog, Empty, useToast } from "./ui";

export interface QuotationRow {
  id: string; reference: string; status: string; communication_status: string; customer_name: string; customer_email: string; customer_phone: string; company_name: string | null;
  project_name: string | null; business_type: string | null; project_description: string | null; timeline: string | null; existing_website: string | null; reference_websites: string | null; budget_range: string | null;
  package_name: string; custom_requirements: string | null; breakdown: QuoteBreakdown; one_time_total: number | null; monthly_total: number | null; requires_manual_review: boolean;
  final_price: number | null; internal_notes: string; is_archived: boolean; created_at: string;
}
const STATUSES = ["new", "pending", "accepted", "rejected", "completed"];
const COMMS = ["not_contacted", "contacted", "awaiting_client", "in_discussion", "closed"];
const tone = (s: string) => (s === "accepted" || s === "completed" ? "badge-ok" : s === "rejected" ? "badge-bad" : s === "new" ? "badge-warn" : "");
const human = (s: string) => s.replace(/_/g, " ");
const fmtDate = (d: string) => new Date(d).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

export function QuotationsManager({ rows }: { rows: QuotationRow[] }) {
  const router = useRouter(); const toast = useToast(); const [pending, start] = useTransition();
  const [q, setQ] = useState(""); const [status, setStatus] = useState("all"); const [showArchived, setShowArchived] = useState(false);
  const [open, setOpen] = useState<QuotationRow | null>(null);
  const [edit, setEdit] = useState({ status: "new", comm: "not_contacted", price: "", notes: "" });
  const [del, setDel] = useState<QuotationRow | null>(null);

  const shown = useMemo(() => rows.filter((r) => (showArchived ? r.is_archived : !r.is_archived) && (status === "all" || r.status === status) &&
    (!q || [r.reference, r.customer_name, r.customer_email, r.package_name, r.company_name ?? ""].some((x) => x.toLowerCase().includes(q.toLowerCase())))), [rows, q, status, showArchived]);

  function openRow(r: QuotationRow) { setOpen(r); setEdit({ status: r.status, comm: r.communication_status, price: r.final_price == null ? "" : String(r.final_price), notes: r.internal_notes }); }
  function save(extra?: { is_archived: boolean }) {
    if (!open) return;
    start(async () => {
      const price = edit.price.trim() === "" ? null : Number(edit.price);
      const r = await updateQuotation(open.id, { status: edit.status, communication_status: edit.comm, final_price: price, internal_notes: edit.notes, ...extra });
      if (!r.ok) return toast(r.error, "error");
      toast("Quotation updated"); setOpen(null); router.refresh();
    });
  }
  function exportCsv() {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
    const head = ["Reference", "Date", "Status", "Communication", "Name", "Email", "Phone", "Company", "Package", "Estimated one-time (BDT)", "Monthly (BDT)", "Needs manual review", "Final price (BDT)", "Custom requirements", "Notes"];
    const lines = shown.map((r) => [r.reference, r.created_at, r.status, r.communication_status, r.customer_name, r.customer_email, r.customer_phone, r.company_name, r.package_name, r.one_time_total, r.monthly_total, r.requires_manual_review ? "yes" : "no", r.final_price, r.custom_requirements, r.internal_notes].map(esc).join(","));
    const blob = new Blob(["﻿" + [head.map(esc).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `quotations-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(a.href);
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs"><Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden /><input className="input !pl-9" type="search" aria-label="Search quotations" placeholder="Search name, email, reference…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="select !w-auto" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{human(s)}</option>)}</select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[var(--accent)]" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />Archived</label>
        <button className="btn btn-sm ml-auto" onClick={exportCsv} disabled={shown.length === 0}><Download size={14} aria-hidden />Export CSV</button>
      </div>
      {shown.length === 0 ? <Empty title="No quotations" hint={rows.length ? "Nothing matches these filters." : "Quotation requests submitted from the website will appear here."} /> : (
        <div className="card overflow-x-auto"><table className="admin-table">
          <thead><tr><th>Reference</th><th>Customer</th><th>Package</th><th>Estimate</th><th>Status</th><th>Received</th></tr></thead>
          <tbody>{shown.map((r) => (
            <tr key={r.id} className="cursor-pointer" onClick={() => openRow(r)}>
              <td><button className="font-medium text-accent" onClick={(e) => { e.stopPropagation(); openRow(r); }}>{r.reference}</button></td>
              <td>{r.customer_name}<span className="block text-xs text-muted">{r.customer_email}</span></td>
              <td>{r.package_name}</td>
              <td>{formatBDT(r.final_price ?? r.one_time_total)}{r.final_price != null && <span className="block text-xs text-muted">adjusted</span>}{r.requires_manual_review && <span className="block text-xs text-accent">+ manual review</span>}</td>
              <td><span className={`badge ${tone(r.status)}`}>{human(r.status)}</span></td>
              <td className="whitespace-nowrap text-xs text-muted">{fmtDate(r.created_at)}</td>
            </tr>))}</tbody></table></div>)}

      <Dialog open={!!open} onClose={() => setOpen(null)} wide title={open ? `Quotation ${open.reference}` : ""}
        footer={open && <>
          <button className="btn btn-danger mr-auto" onClick={() => setDel(open)}><Trash2 size={14} aria-hidden />Delete</button>
          <button className="btn" disabled={pending} onClick={() => save({ is_archived: !open.is_archived })}>{open.is_archived ? "Unarchive" : "Archive"}</button>
          <button className="btn btn-primary" disabled={pending} onClick={() => save()}>{pending ? "Saving…" : "Save"}</button></>}>
        {open && (
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="grid content-start gap-6 text-sm">
              <section><h3 className="eyebrow mb-2">Customer</h3>
                <p className="text-base font-medium">{open.customer_name}{open.company_name && <span className="text-muted"> · {open.company_name}</span>}</p>
                <p><a className="text-accent" href={`mailto:${open.customer_email}`}>{open.customer_email}</a></p><p><a className="text-accent" href={`tel:${open.customer_phone}`}>{open.customer_phone}</a></p></section>
              <section><h3 className="eyebrow mb-2">Project</h3>
                <dl className="grid grid-cols-[8rem_1fr] gap-y-1.5">
                  {([["Name", open.project_name], ["Business type", open.business_type], ["Timeline", open.timeline], ["Budget", open.budget_range], ["Existing site", open.existing_website], ["References", open.reference_websites]] as [string, string | null][]).map(([k, v]) => v ? <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="break-words">{v}</dd></div> : null)}
                </dl>
                {open.project_description && <p className="mt-3 whitespace-pre-wrap text-muted">{open.project_description}</p>}</section>
              <section><h3 className="eyebrow mb-2">Custom requirements</h3>{open.custom_requirements ? <p className="whitespace-pre-wrap rounded-lg border border-line p-3">{open.custom_requirements}</p> : <p className="text-muted">None submitted.</p>}</section>
            </div>
            <div className="grid content-start gap-6 text-sm">
              <section><h3 className="eyebrow mb-2">Itemised estimate (recalculated on the server)</h3>
                <ul className="grid gap-1.5 rounded-lg border border-line p-3">{open.breakdown.lines?.map((l, i) => <li key={i} className="flex justify-between gap-3"><span>{l.label}{l.kind === "included" && <em className="text-muted"> (included)</em>}</span><span>{l.kind === "manual" ? "Manual" : formatBDT(l.total)}</span></li>)}
                  <li className="flex justify-between border-t border-line pt-2 font-medium"><span>One-time estimate</span><span>{formatBDT(open.one_time_total)}</span></li>
                  {open.monthly_total != null && <li className="flex justify-between"><span>Monthly</span><span>{formatBDT(open.monthly_total)}</span></li>}</ul>
                {open.requires_manual_review && <p className="mt-2 text-xs text-accent">Requires manual assessment: {open.breakdown.manualReasons?.join(", ")}</p>}</section>
              <section className="grid gap-4"><h3 className="eyebrow">Manage</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="field"><label className="label" htmlFor="qs">Status</label><select id="qs" className="select" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>{STATUSES.map((s) => <option key={s} value={s}>{human(s)}</option>)}</select></div>
                  <div className="field"><label className="label" htmlFor="qc">Communication</label><select id="qc" className="select" value={edit.comm} onChange={(e) => setEdit({ ...edit, comm: e.target.value })}>{COMMS.map((s) => <option key={s} value={s}>{human(s)}</option>)}</select></div>
                </div>
                <div className="field"><label className="label" htmlFor="qp">Adjusted final price (BDT)</label><input id="qp" className="input" type="number" min={0} value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} placeholder="Leave empty to keep the estimate" /></div>
                <div className="field"><label className="label" htmlFor="qn">Internal notes (never shown to the customer)</label><textarea id="qn" className="textarea" value={edit.notes} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} /></div>
              </section>
              <p className="text-xs text-muted">Received {fmtDate(open.created_at)}</p>
            </div>
          </div>)}
      </Dialog>
      <ConfirmDialog open={!!del} busy={pending} title="Delete quotation?" message={`Quotation ${del?.reference ?? ""} and its items will be permanently deleted. Consider archiving instead.`} onClose={() => setDel(null)}
        onConfirm={() => start(async () => { const r = await deleteQuotation(del!.id); if (!r.ok) return toast(r.error, "error"); toast("Deleted"); setDel(null); setOpen(null); router.refresh(); })} />
    </div>
  );
}
