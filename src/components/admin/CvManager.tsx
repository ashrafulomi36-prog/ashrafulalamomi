"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, FileText, Upload } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { registerCv } from "@/app/(admin)/control-room/actions";
import { useToast } from "./ui";

export interface CvRow { id: string; public_url: string; filename: string; size_bytes: number | null; download_count: number; uploaded_at: string }

export function CvManager({ cv }: { cv: CvRow | null }) {
  const router = useRouter(); const toast = useToast(); const input = useRef<HTMLInputElement>(null); const [busy, setBusy] = useState(false);
  async function upload(file?: File | null) {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return toast("Please choose a PDF file", "error");
    if (file.size > 10 * 1024 * 1024) return toast("The CV must be smaller than 10 MB", "error");
    setBusy(true);
    try {
      const supabase = createBrowserSupabase();
      const path = `cv-${Date.now()}.pdf`;
      const { error } = await supabase.storage.from("cv").upload(path, file, { contentType: "application/pdf", cacheControl: "300" });
      if (error) throw new Error(error.message);
      const url = supabase.storage.from("cv").getPublicUrl(path).data.publicUrl;
      const r = await registerCv({ path, url, filename: file.name, size: file.size });
      if (!r.ok) { await supabase.storage.from("cv").remove([path]); throw new Error(r.error); }
      toast("CV updated — visitors now download the new file"); router.refresh();
    } catch (e) { toast((e as Error).message, "error"); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  }
  return (
    <section className="card p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--accent-soft)] text-accent"><FileText aria-hidden /></span>
          <div>{cv ? <><p className="font-medium">{cv.filename}</p><p className="text-sm text-muted">Uploaded {new Date(cv.uploaded_at).toLocaleDateString("en-GB", { dateStyle: "medium" })} · {cv.size_bytes ? `${Math.round(cv.size_bytes / 1024)} KB · ` : ""}{cv.download_count} download{cv.download_count === 1 ? "" : "s"}</p></> : <><p className="font-medium">No CV uploaded</p><p className="text-sm text-muted">Download CV buttons stay hidden on the site until you upload one.</p></>}</div></div>
        <div className="flex gap-3">
          {cv && <a className="btn" href={cv.public_url} target="_blank" rel="noopener noreferrer"><Download size={15} aria-hidden />Preview</a>}
          <input ref={input} type="file" accept="application/pdf,.pdf" className="sr-only" id="cv-up" onChange={(e) => upload(e.target.files?.[0])} />
          <button className="btn btn-primary" disabled={busy} onClick={() => input.current?.click()}><Upload size={15} aria-hidden />{busy ? "Uploading…" : cv ? "Replace CV" : "Upload CV"}</button>
        </div>
      </div>
      <p className="mt-5 text-xs text-muted">PDF only, max 10 MB. The CV is stored in a public bucket by design — never upload documents containing private information here. Downloads are counted when visitors use the site’s Download CV buttons.</p>
    </section>
  );
}
