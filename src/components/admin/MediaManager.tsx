"use client";
import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import { deleteMedia, updateMediaAlt } from "@/app/(admin)/control-room/actions";
import { uploadImage } from "@/lib/admin/image";
import { ConfirmDialog, Dialog, Empty, useToast } from "./ui";

export interface MediaRow { id: string; bucket: string; path: string; url: string; filename: string; mime_type: string | null; size_bytes: number | null; width: number | null; height: number | null; alt_text: string; folder: string; created_at: string }
const FOLDERS = ["projects", "services", "profile", "testimonials", "branding", "general"];
const kb = (n: number | null) => (n == null ? "" : n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export function MediaManager({ rows }: { rows: MediaRow[] }) {
  const router = useRouter(); const toast = useToast(); const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null); const replaceInput = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState("all"); const [uploadFolder, setUploadFolder] = useState("general"); const [busy, setBusy] = useState(false);
  const [sel, setSel] = useState<MediaRow | null>(null); const [alt, setAlt] = useState(""); const [del, setDel] = useState<MediaRow | null>(null);
  const shown = useMemo(() => rows.filter((r) => folder === "all" || r.folder === folder), [rows, folder]);

  async function upload(files: FileList | null) {
    if (!files?.length) return; setBusy(true);
    let ok = 0;
    for (const f of Array.from(files)) {
      try { await uploadImage(f, uploadFolder === "branding" ? "site-assets" : "public-media", uploadFolder); ok++; } catch (e) { toast(`${f.name}: ${(e as Error).message}`, "error"); }
    }
    setBusy(false); if (input.current) input.current.value = ""; if (ok) { toast(`${ok} file${ok > 1 ? "s" : ""} uploaded`); router.refresh(); }
  }
  async function replace(file?: File | null) {
    if (!file || !sel) return; setBusy(true);
    try { await uploadImage(file, sel.bucket as "public-media" | "site-assets", sel.folder, sel.path); toast("Replaced. The URL is unchanged; caches may take a moment to refresh."); setSel(null); router.refresh(); }
    catch (e) { toast((e as Error).message, "error"); } finally { setBusy(false); if (replaceInput.current) replaceInput.current.value = ""; }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <select className="select !w-auto" aria-label="Filter by folder" value={folder} onChange={(e) => setFolder(e.target.value)}><option value="all">All folders</option>{FOLDERS.map((f) => <option key={f}>{f}</option>)}</select>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <label className="text-sm text-muted" htmlFor="uf">Upload to</label>
          <select id="uf" className="select !w-auto" value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)}>{FOLDERS.map((f) => <option key={f}>{f}</option>)}</select>
          <input ref={input} type="file" accept="image/*" multiple className="sr-only" id="media-up" onChange={(e) => upload(e.target.files)} />
          <button className="btn btn-primary" disabled={busy} onClick={() => input.current?.click()}><ImagePlus size={16} aria-hidden />{busy ? "Uploading…" : "Upload images"}</button>
        </div>
      </div>
      <p className="mb-5 text-xs text-muted">Images are resized to max 1800px and converted to WebP in your browser before upload. The “branding” folder uses the site-assets bucket.</p>
      {shown.length === 0 ? <Empty title="No media yet" hint="Upload images to reuse them across projects, services and pages." /> : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {shown.map((m) => (
            <li key={m.id}><button className="card group block w-full overflow-hidden text-left hover:!border-[var(--accent)]" onClick={() => { setSel(m); setAlt(m.alt_text); }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.alt_text || m.filename} loading="lazy" className="aspect-video w-full bg-surface2 object-cover" />
              <span className="block p-2.5"><span className="block truncate text-xs">{m.filename}</span><span className="block text-[11px] text-muted">{m.folder} · {kb(m.size_bytes)}</span></span></button></li>))}
        </ul>)}
      <Dialog open={!!sel} onClose={() => setSel(null)} title={sel?.filename ?? ""}
        footer={sel && <><button className="btn btn-danger mr-auto" onClick={() => setDel(sel)}><Trash2 size={14} aria-hidden />Delete</button>
          <input ref={replaceInput} type="file" accept="image/*" className="sr-only" id="media-rep" onChange={(e) => replace(e.target.files?.[0])} />
          <button className="btn" disabled={busy} onClick={() => replaceInput.current?.click()}><RefreshCw size={14} aria-hidden />{busy ? "Replacing…" : "Replace file"}</button>
          <button className="btn btn-primary" disabled={pending} onClick={() => start(async () => { const r = await updateMediaAlt(sel.id, alt); if (!r.ok) return toast(r.error, "error"); toast("Saved"); setSel(null); router.refresh(); })}>Save alt text</button></>}>
        {sel && <div className="grid gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sel.url} alt={sel.alt_text || sel.filename} className="max-h-72 w-full rounded-lg border border-line object-contain" />
          <div className="field"><label className="label" htmlFor="ma">Alt text (describe the image for accessibility & SEO)</label><input id="ma" className="input" maxLength={300} value={alt} onChange={(e) => setAlt(e.target.value)} /></div>
          <div className="flex items-center gap-2"><input readOnly className="input text-xs" aria-label="Public URL" value={sel.url} onFocus={(e) => e.target.select()} /><button className="btn btn-sm" onClick={() => { navigator.clipboard.writeText(sel.url); toast("URL copied"); }}><Copy size={14} aria-hidden />Copy</button></div>
          <p className="text-xs text-muted">{sel.width ? `${sel.width}×${sel.height} · ` : ""}{kb(sel.size_bytes)} · {sel.bucket}/{sel.path}. Deleting a file that is still used on a page will leave a broken image there.</p>
        </div>}
      </Dialog>
      <ConfirmDialog open={!!del} busy={pending} title="Delete this file?" message="The file is removed from storage permanently. Any page still using it will show a broken image." onClose={() => setDel(null)}
        onConfirm={() => start(async () => { const r = await deleteMedia(del!.id); if (!r.ok) return toast(r.error, "error"); toast("Deleted"); setDel(null); setSel(null); router.refresh(); })} />
    </div>
  );
}
