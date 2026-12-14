"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Trash2 } from "lucide-react";
import { deleteEnquiry, updateEnquiry } from "@/app/(admin)/control-room/actions";
import { ConfirmDialog, Dialog, Empty, useToast } from "./ui";

export interface EnquiryRow { id: string; name: string; email: string; phone: string | null; subject: string | null; message: string; is_read: boolean; is_archived: boolean; internal_notes: string; created_at: string }
const fmt = (d: string) => new Date(d).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

export function EnquiriesManager({ rows }: { rows: EnquiryRow[] }) {
  const router = useRouter(); const toast = useToast(); const [pending, start] = useTransition();
  const [filter, setFilter] = useState<"inbox" | "unread" | "archived">("inbox"); const [q, setQ] = useState("");
  const [open, setOpen] = useState<EnquiryRow | null>(null); const [notes, setNotes] = useState(""); const [del, setDel] = useState<EnquiryRow | null>(null);
  const shown = useMemo(() => rows.filter((r) => (filter === "archived" ? r.is_archived : !r.is_archived && (filter === "inbox" || !r.is_read)) &&
    (!q || [r.name, r.email, r.subject ?? "", r.message].some((x) => x.toLowerCase().includes(q.toLowerCase())))), [rows, filter, q]);

  const act = (id: string, patch: Parameters<typeof updateEnquiry>[1], msg: string, close = false) => start(async () => {
    const r = await updateEnquiry(id, patch); if (!r.ok) return toast(r.error, "error"); toast(msg); if (close) setOpen(null); router.refresh();
  });
  function view(r: EnquiryRow) { setOpen(r); setNotes(r.internal_notes); if (!r.is_read) act(r.id, { is_read: true }, "Marked as read"); }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs"><Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden /><input className="input !pl-9" type="search" aria-label="Search enquiries" placeholder="Search enquiries…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="flex gap-2" role="group" aria-label="Filter">{(["inbox", "unread", "archived"] as const).map((f) => <button key={f} className={`btn btn-sm ${filter === f ? "btn-primary" : ""}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}{f === "unread" && ` (${rows.filter((r) => !r.is_read && !r.is_archived).length})`}</button>)}</div>
      </div>
      {shown.length === 0 ? <Empty title="No enquiries" hint={rows.length ? "Nothing in this view." : "Messages sent from the contact form will appear here."} /> : (
        <div className="card overflow-x-auto"><table className="admin-table"><thead><tr><th>From</th><th>Subject / message</th><th>Received</th><th className="text-right">Actions</th></tr></thead>
          <tbody>{shown.map((r) => (
            <tr key={r.id}>
              <td><button className={`text-left ${r.is_read ? "" : "font-semibold"}`} onClick={() => view(r)}>{!r.is_read && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-accent" aria-label="Unread" />}{r.name}<span className="block text-xs font-normal text-muted">{r.email}</span></button></td>
              <td className="max-w-md"><span className="line-clamp-2 text-sm">{r.subject ? <strong>{r.subject} — </strong> : null}{r.message}</span></td>
              <td className="whitespace-nowrap text-xs text-muted">{fmt(r.created_at)}</td>
              <td><div className="flex justify-end gap-1">
                <button className="btn btn-sm" disabled={pending} onClick={() => act(r.id, { is_read: !r.is_read }, r.is_read ? "Marked unread" : "Marked read")}>{r.is_read ? "Mark unread" : "Mark read"}</button>
                <button className="btn btn-sm" disabled={pending} onClick={() => act(r.id, { is_archived: !r.is_archived }, r.is_archived ? "Restored" : "Archived")}>{r.is_archived ? "Restore" : "Archive"}</button>
                <button className="btn btn-sm btn-danger !px-2" aria-label={`Delete enquiry from ${r.name}`} onClick={() => setDel(r)}><Trash2 size={14} aria-hidden /></button></div></td>
            </tr>))}</tbody></table></div>)}
      <Dialog open={!!open} onClose={() => setOpen(null)} title={open?.subject || `Message from ${open?.name ?? ""}`}
        footer={open && <><button className="btn" onClick={() => setOpen(null)}>Close</button><button className="btn btn-primary" disabled={pending} onClick={() => act(open.id, { internal_notes: notes }, "Notes saved", true)}>Save notes</button></>}>
        {open && <div className="grid gap-5 text-sm">
          <div><p className="font-medium">{open.name}</p><p><a className="text-accent" href={`mailto:${open.email}?subject=Re: ${encodeURIComponent(open.subject ?? "your enquiry")}`}>{open.email}</a>{open.phone && <> · <a className="text-accent" href={`tel:${open.phone}`}>{open.phone}</a></>}</p><p className="text-xs text-muted">{fmt(open.created_at)}</p></div>
          <p className="whitespace-pre-wrap rounded-lg border border-line p-4 text-base">{open.message}</p>
          <div className="field"><label className="label" htmlFor="en">Internal notes</label><textarea id="en" className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
        </div>}
      </Dialog>
      <ConfirmDialog open={!!del} busy={pending} title="Delete enquiry?" message={`The message from ${del?.name ?? ""} will be permanently deleted.`} onClose={() => setDel(null)}
        onConfirm={() => start(async () => { const r = await deleteEnquiry(del!.id); if (!r.ok) return toast(r.error, "error"); toast("Deleted"); setDel(null); router.refresh(); })} />
    </div>
  );
}
