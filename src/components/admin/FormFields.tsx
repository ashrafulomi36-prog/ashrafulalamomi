/* eslint-disable @next/next/no-img-element -- admin previews of owner-uploaded images */
"use client";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, Library, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import type { FieldDef } from "@/lib/admin/resources";
import { uploadImage } from "@/lib/admin/image";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { Dialog, useToast } from "./ui";

type Values = Record<string, unknown>;

export function FormFields({ fields, values, onChange }: { fields: FieldDef[]; values: Values; onChange: (v: Values) => void }) {
  const set = (k: string, v: unknown) => onChange({ ...values, [k]: v });
  return (
    <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.key} className={f.half ? "" : "sm:col-span-2"}>
          <FieldControl f={f} value={values[f.key]} onChange={(v) => set(f.key, v)} />
        </div>
      ))}
    </div>
  );
}

export function FieldControl({ f, value, onChange }: { f: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const id = `f-${f.key}-${useIdSuffix()}`;
  const label = <label className="label" htmlFor={id}>{f.label}{f.required && <span className="text-accent"> *</span>}</label>;
  const hint = f.hint && <p className="hint" id={`${id}-h`}>{f.hint}</p>;
  switch (f.type) {
    case "text": case "url":
      return <div className="field">{label}<input id={id} className="input" type="text" inputMode={f.type === "url" ? "url" : undefined} maxLength={f.max} placeholder={f.placeholder} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} aria-describedby={f.hint ? `${id}-h` : undefined} />{hint}</div>;
    case "color": {
      const v = (value as string) || "";
      return <div className="field">{label}<div className="flex items-center gap-3"><input id={id} type="color" className="h-11 w-16 cursor-pointer rounded-lg border border-line bg-transparent p-1" value={/^#[0-9a-f]{6}$/i.test(v) ? v : "#f0a95b"} onChange={(e) => onChange(e.target.value)} /><input className="input" type="text" maxLength={7} placeholder="#f0a95b" value={v} onChange={(e) => onChange(e.target.value)} aria-label={`${f.label} hex`} />{v && <button type="button" className="btn btn-sm" onClick={() => onChange("")}>Reset</button>}</div>{hint}</div>;
    }
    case "textarea":
      return <div className="field">{label}<textarea id={id} className="textarea" rows={f.rows ?? 4} maxLength={f.max} placeholder={f.placeholder} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} aria-describedby={f.hint ? `${id}-h` : undefined} />{hint}</div>;
    case "number":
      return <div className="field">{label}<input id={id} className="input" type="number" min={0} step="any" value={value === null || value === undefined ? "" : String(value)} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />{hint}</div>;
    case "select":
      return <div className="field">{label}<select id={id} className="select" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>{f.nullable && <option value="">— none —</option>}{(f.options ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>{hint}</div>;
    case "bool":
      return <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-3"><input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={!!value} onChange={(e) => onChange(e.target.checked)} /><span className="text-sm">{f.label}</span></label>;
    case "tags":
      return <div className="field">{label}<input id={id} className="input" value={Array.isArray(value) ? (value as string[]).join(", ") : ""} onChange={(e) => onChange(e.target.value.split(",").map((s) => s.trimStart()))} onBlur={(e) => onChange(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} placeholder="one, two, three" />{hint}</div>;
    case "lines":
      return <div className="field">{label}<textarea id={id} className="textarea" rows={f.rows ?? 5} value={Array.isArray(value) ? (value as string[]).join("\n") : ""} onChange={(e) => onChange(e.target.value.split("\n"))} onBlur={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))} />{hint ?? <p className="hint">One per line.</p>}</div>;
    case "flags": {
      const v = (value ?? {}) as Record<string, boolean>;
      return (
        <fieldset className="field"><legend className="label mb-1">{f.label}</legend>
          <div className="grid gap-2 sm:grid-cols-2">{(f.flagKeys ?? []).map((k) => (
            <label key={k.key} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-2.5 text-sm"><input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={v[k.key] !== false} onChange={(e) => onChange({ ...v, [k.key]: e.target.checked })} />{k.label}</label>
          ))}</div>
        </fieldset>
      );
    }
    case "image":
      return <div className="field"><span className="label">{f.label}</span><ImageField f={f} value={(value as string) ?? ""} onChange={onChange} /></div>;
    case "objects":
      return <ObjectsField f={f} value={Array.isArray(value) ? (value as Record<string, unknown>[]) : []} onChange={onChange} />;
  }
}

let counter = 0;
function useIdSuffix() { const [n] = useState(() => ++counter); return n; }

function ObjectsField({ f, value, onChange }: { f: FieldDef; value: Record<string, unknown>[]; onChange: (v: unknown) => void }) {
  const blank = () => Object.fromEntries((f.itemFields ?? []).map((sf) => [sf.key, sf.type === "bool" ? false : sf.type === "tags" || sf.type === "lines" ? [] : ""]));
  const move = (i: number, d: number) => { const n = [...value]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  return (
    <fieldset className="grid gap-3">
      <legend className="label mb-1">{f.label} <span className="font-normal text-muted">({value.length})</span></legend>
      {value.map((item, i) => (
        <div key={i} className="rounded-xl border border-line bg-bg2 p-4">
          <div className="mb-3 flex items-center justify-between"><span className="eyebrow">{f.itemLabel ?? "Item"} {i + 1}</span>
            <span className="flex gap-1">
              <button type="button" className="btn btn-sm !px-2" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={14} aria-hidden /></button>
              <button type="button" className="btn btn-sm !px-2" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Move down"><ArrowDown size={14} aria-hidden /></button>
              <button type="button" className="btn btn-sm btn-danger !px-2" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove ${f.itemLabel ?? "item"} ${i + 1}`}><Trash2 size={14} aria-hidden /></button>
            </span></div>
          <FormFields fields={f.itemFields ?? []} values={item} onChange={(nv) => onChange(value.map((it, j) => (j === i ? nv : it)))} />
        </div>
      ))}
      <div><button type="button" className="btn btn-sm" onClick={() => onChange([...value, blank()])}><Plus size={14} aria-hidden />Add {f.itemLabel?.toLowerCase() ?? "item"}</button></div>
    </fieldset>
  );
}

export function ImageField({ f, value, onChange }: { f: FieldDef; value: string; onChange: (v: string) => void }) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [lib, setLib] = useState(false);
  async function pick(file?: File | null) {
    if (!file) return;
    setBusy(true);
    try { const { url } = await uploadImage(file, f.bucket ?? "public-media", f.folder ?? "general"); onChange(url); toast("Image uploaded"); }
    catch (e) { toast((e as Error).message, "error"); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  }
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="grid h-20 w-32 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-bg2">
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImagePlus size={22} className="text-muted" aria-hidden />}
      </div>
      <div className="flex flex-wrap gap-2">
        <input ref={input} type="file" accept="image/*" className="sr-only" id={`file-${f.key}`} onChange={(e) => pick(e.target.files?.[0])} />
        <button type="button" className="btn btn-sm" disabled={busy} onClick={() => input.current?.click()}><ImagePlus size={14} aria-hidden />{busy ? "Uploading…" : value ? "Replace" : "Upload"}</button>
        <button type="button" className="btn btn-sm" onClick={() => setLib(true)}><Library size={14} aria-hidden />Library</button>
        {value && <button type="button" className="btn btn-sm btn-danger" onClick={() => onChange("")}>Remove</button>}
      </div>
      <MediaPicker open={lib} bucket={f.bucket ?? "public-media"} onClose={() => setLib(false)} onPick={(u) => { onChange(u); setLib(false); }} />
    </div>
  );
}

function MediaPicker({ open, bucket, onClose, onPick }: { open: boolean; bucket: string; onClose: () => void; onPick: (url: string) => void }) {
  const [items, setItems] = useState<{ id: string; url: string; filename: string; alt_text: string }[] | null>(null);
  useEffect(() => {
    if (!open) return;
    setItems(null);
    createBrowserSupabase().from("media_assets").select("id,url,filename,alt_text").eq("bucket", bucket).order("created_at", { ascending: false }).limit(120).then(({ data }) => setItems(data ?? []));
  }, [open, bucket]);
  return (
    <Dialog open={open} onClose={onClose} title="Choose from media library" wide>
      {items === null ? <p className="text-muted">Loading…</p> : items.length === 0 ? <p className="text-muted">No uploads yet.</p> : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((m) => (
            <li key={m.id}><button type="button" className="group block w-full overflow-hidden rounded-lg border border-line text-left hover:border-[var(--accent)]" onClick={() => onPick(m.url)}>
              <img src={m.url} alt={m.alt_text || m.filename} loading="lazy" className="aspect-video w-full object-cover" /><span className="block truncate p-2 text-xs text-muted">{m.filename}</span></button></li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}
