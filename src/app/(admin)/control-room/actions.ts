"use server";
import { revalidatePath, updateTag } from "next/cache";
import { getOwner } from "@/lib/auth/owner";
import { createUserClient } from "@/lib/supabase/server";
import { RESOURCES, SETTINGS, SINGLETONS } from "@/lib/admin/resources";
import { FieldError, normalizeRecord, slugify } from "@/lib/admin/normalize";
import { CONTENT_TAG } from "@/lib/data";

type Result<T = Record<string, unknown>> = ({ ok: true } & T) | { ok: false; error: string };

async function guard() {
  const owner = await getOwner();
  if (!owner) throw new FieldError("Not authorised. Please sign in again.");
  return { owner, db: await createUserClient() };
}
function fail(e: unknown): { ok: false; error: string } {
  if (e instanceof FieldError) return { ok: false, error: e.message };
  const m = (e as { message?: string; code?: string })?.message ?? "Unexpected error";
  if ((e as { code?: string })?.code === "23505") return { ok: false, error: "That value already exists — it must be unique (check slug / key)." };
  if ((e as { code?: string })?.code === "23503") return { ok: false, error: "This item is still referenced elsewhere." };
  console.error("[admin action]", m);
  return { ok: false, error: m };
}
function refresh() {
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}
async function log(db: Awaited<ReturnType<typeof createUserClient>>, email: string, action: string, entity: string, id?: string, details: Record<string, unknown> = {}) {
  await db.from("activity_logs").insert({ actor_email: email, action, entity, entity_id: id ?? null, details });
}

export async function saveRow(resource: string, id: string | null, data: Record<string, unknown>): Promise<Result<{ id: string }>> {
  try {
    const { owner, db } = await guard();
    const def = RESOURCES[resource];
    if (!def) throw new FieldError("Unknown resource");
    const rec = normalizeRecord(def.fields.filter((f) => !f.key.startsWith("_")), data);
    if (def.slugFrom && "slug" in rec) {
      const slug = String(rec.slug || "") || slugify(String(rec[def.slugFrom] ?? ""));
      if (!slug) throw new FieldError("A slug could not be generated — please enter one.");
      rec.slug = slugify(slug);
    }
    let rowId = id;
    if (id) {
      const { error } = await db.from(def.table).update(rec).eq("id", id);
      if (error) throw error;
    } else {
      const { data: ins, error } = await db.from(def.table).insert(rec).select("id").single();
      if (error) throw error;
      rowId = ins.id as string;
    }
    if (def.child && rowId) {
      const field = def.fields.find((f) => f.key === def.child!.field)!;
      const items = (normalizeRecord([field], data)[field.key] as Record<string, unknown>[]) ?? [];
      const { data: old } = await db.from(def.child.table).select("id").eq(def.child.fk, rowId);
      if (items.length) {
        const { error } = await db.from(def.child.table).insert(items.map((it, i) => ({ ...it, [def.child!.fk]: rowId, display_order: i })));
        if (error) throw error;
      }
      const oldIds = (old ?? []).map((r: { id: string }) => r.id);
      if (oldIds.length) await db.from(def.child.table).delete().in("id", oldIds);
    }
    await log(db, owner.email, id ? "update" : "create", def.table, rowId ?? undefined, { title: rec[def.titleKey] });
    refresh();
    return { ok: true, id: rowId! };
  } catch (e) { return fail(e); }
}

export async function deleteRow(resource: string, id: string): Promise<Result> {
  try {
    const { owner, db } = await guard();
    const def = RESOURCES[resource];
    if (!def) throw new FieldError("Unknown resource");
    const { error } = await db.from(def.table).delete().eq("id", id);
    if (error) throw error;
    await log(db, owner.email, "delete", def.table, id);
    refresh();
    return { ok: true };
  } catch (e) { return fail(e); }
}

export async function toggleField(resource: string, id: string, field: string, value: boolean): Promise<Result> {
  try {
    const { owner, db } = await guard();
    const def = RESOURCES[resource];
    const f = def?.fields.find((x) => x.key === field && x.type === "bool");
    if (!def || !f) throw new FieldError("Invalid field");
    const { error } = await db.from(def.table).update({ [field]: value === true }).eq("id", id);
    if (error) throw error;
    await log(db, owner.email, "toggle", def.table, id, { field, value });
    refresh();
    return { ok: true };
  } catch (e) { return fail(e); }
}

/** Swap display_order with the neighbouring row. */
export async function moveRow(resource: string, id: string, dir: "up" | "down"): Promise<Result> {
  try {
    const { db } = await guard();
    const def = RESOURCES[resource];
    if (!def?.orderKey) throw new FieldError("This list cannot be reordered");
    const { data: rows, error } = await db.from(def.table).select(`id,${def.orderKey}`).order(def.orderKey, { ascending: true }).order("created_at", { ascending: true });
    if (error) throw error;
    const list = (rows ?? []) as unknown as Record<string, unknown>[];
    // normalise to a dense sequence, then swap
    const ids = list.map((r) => r.id as string);
    const i = ids.indexOf(id);
    const j = dir === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= ids.length) return { ok: true };
    [ids[i], ids[j]] = [ids[j], ids[i]];
    await Promise.all(ids.map((rid, n) => db.from(def.table).update({ [def.orderKey!]: (n + 1) * 10 }).eq("id", rid)));
    refresh();
    return { ok: true };
  } catch (e) { return fail(e); }
}

export async function saveSingleton(key: string, data: Record<string, unknown>): Promise<Result> {
  try {
    const { owner, db } = await guard();
    const def = SINGLETONS[key];
    if (!def) throw new FieldError("Unknown section");
    const rec = normalizeRecord(def.fields, data);
    const { error } = await db.from(def.table).upsert({ id: 1, ...rec });
    if (error) throw error;
    await log(db, owner.email, "update", def.table, "1");
    refresh();
    return { ok: true };
  } catch (e) { return fail(e); }
}

export async function saveSetting(key: string, data: Record<string, unknown>): Promise<Result> {
  try {
    const { owner, db } = await guard();
    const def = SETTINGS[key];
    if (!def) throw new FieldError("Unknown setting");
    const value = normalizeRecord(def.fields, data);
    const { error } = await db.from("site_settings").upsert({ key, value });
    if (error) throw error;
    await log(db, owner.email, "update", "site_settings", key);
    refresh();
    return { ok: true };
  } catch (e) { return fail(e); }
}

const Q_STATUS = ["new", "pending", "accepted", "rejected", "completed"];
const Q_COMM = ["not_contacted", "contacted", "awaiting_client", "in_discussion", "closed"];
export async function updateQuotation(id: string, patch: { status?: string; communication_status?: string; final_price?: number | null; internal_notes?: string; is_archived?: boolean }): Promise<Result> {
  try {
    const { owner, db } = await guard();
    const upd: Record<string, unknown> = {};
    if (patch.status !== undefined) { if (!Q_STATUS.includes(patch.status)) throw new FieldError("Invalid status"); upd.status = patch.status; }
    if (patch.communication_status !== undefined) { if (!Q_COMM.includes(patch.communication_status)) throw new FieldError("Invalid communication status"); upd.communication_status = patch.communication_status; }
    if (patch.final_price !== undefined) { if (patch.final_price !== null && (!Number.isFinite(patch.final_price) || patch.final_price < 0)) throw new FieldError("Invalid price"); upd.final_price = patch.final_price; }
    if (patch.internal_notes !== undefined) upd.internal_notes = String(patch.internal_notes).slice(0, 10000);
    if (patch.is_archived !== undefined) upd.is_archived = !!patch.is_archived;
    const { error } = await db.from("quotations").update(upd).eq("id", id);
    if (error) throw error;
    await log(db, owner.email, "update", "quotations", id, upd);
    revalidatePath("/control-room", "layout");
    return { ok: true };
  } catch (e) { return fail(e); }
}
export async function deleteQuotation(id: string): Promise<Result> {
  try { const { owner, db } = await guard(); const { error } = await db.from("quotations").delete().eq("id", id); if (error) throw error; await log(db, owner.email, "delete", "quotations", id); revalidatePath("/control-room", "layout"); return { ok: true }; } catch (e) { return fail(e); }
}
export async function updateEnquiry(id: string, patch: { is_read?: boolean; is_archived?: boolean; internal_notes?: string }): Promise<Result> {
  try {
    const { owner, db } = await guard();
    const upd: Record<string, unknown> = {};
    if (patch.is_read !== undefined) upd.is_read = !!patch.is_read;
    if (patch.is_archived !== undefined) upd.is_archived = !!patch.is_archived;
    if (patch.internal_notes !== undefined) upd.internal_notes = String(patch.internal_notes).slice(0, 10000);
    const { error } = await db.from("enquiries").update(upd).eq("id", id);
    if (error) throw error;
    await log(db, owner.email, "update", "enquiries", id, upd);
    revalidatePath("/control-room", "layout");
    return { ok: true };
  } catch (e) { return fail(e); }
}
export async function deleteEnquiry(id: string): Promise<Result> {
  try { const { owner, db } = await guard(); const { error } = await db.from("enquiries").delete().eq("id", id); if (error) throw error; await log(db, owner.email, "delete", "enquiries", id); revalidatePath("/control-room", "layout"); return { ok: true }; } catch (e) { return fail(e); }
}

// ---- media & CV (files are uploaded by the browser straight to Storage under the owner's session; RLS enforces ownership) ----
const BUCKETS = ["public-media", "site-assets", "cv"];
export async function registerMedia(a: { bucket: string; path: string; url: string; filename: string; mime_type: string; size_bytes: number; width?: number; height?: number; folder: string; alt_text?: string }): Promise<Result<{ id: string }>> {
  try {
    const { owner, db } = await guard();
    if (!BUCKETS.includes(a.bucket) || a.bucket === "cv") throw new FieldError("Invalid bucket");
    if (!a.path || a.path.includes("..")) throw new FieldError("Invalid path");
    const { data, error } = await db.from("media_assets").upsert({ ...a, folder: a.folder.slice(0, 60), alt_text: a.alt_text ?? "" }, { onConflict: "bucket,path" }).select("id").single();
    if (error) throw error;
    await log(db, owner.email, "upload", "media_assets", data.id, { path: a.path });
    return { ok: true, id: data.id };
  } catch (e) { return fail(e); }
}
export async function updateMediaAlt(id: string, alt: string): Promise<Result> {
  try { const { db } = await guard(); const { error } = await db.from("media_assets").update({ alt_text: alt.slice(0, 300) }).eq("id", id); if (error) throw error; return { ok: true }; } catch (e) { return fail(e); }
}
export async function deleteMedia(id: string): Promise<Result> {
  try {
    const { owner, db } = await guard();
    const { data: row, error: e1 } = await db.from("media_assets").select("bucket,path").eq("id", id).single();
    if (e1) throw e1;
    const { error: e2 } = await db.storage.from(row.bucket).remove([row.path]);
    if (e2) throw e2;
    await db.from("media_assets").delete().eq("id", id);
    await log(db, owner.email, "delete", "media_assets", id, { path: row.path });
    return { ok: true };
  } catch (e) { return fail(e); }
}
export async function registerCv(a: { path: string; url: string; filename: string; size: number }): Promise<Result> {
  try {
    const { owner, db } = await guard();
    if (!a.path.toLowerCase().endsWith(".pdf")) throw new FieldError("CV must be a PDF");
    const { data: old } = await db.from("cv_documents").select("id,storage_path").eq("is_active", true);
    await db.from("cv_documents").update({ is_active: false }).eq("is_active", true);
    const { error } = await db.from("cv_documents").insert({ storage_path: a.path, public_url: a.url, filename: a.filename.slice(0, 200), size_bytes: a.size, is_active: true });
    if (error) {
      // restore previous active CV if the new row failed
      if (old?.length) await db.from("cv_documents").update({ is_active: true }).eq("id", old[0].id);
      throw error;
    }
    const stale = (old ?? []).map((o: { storage_path: string }) => o.storage_path).filter((p: string) => p !== a.path);
    if (stale.length) await db.storage.from("cv").remove(stale);
    await db.from("cv_documents").delete().eq("is_active", false);
    await log(db, owner.email, "upload", "cv_documents", undefined, { filename: a.filename });
    refresh();
    return { ok: true };
  } catch (e) { return fail(e); }
}
