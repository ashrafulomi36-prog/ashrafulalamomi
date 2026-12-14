"use client";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { registerMedia } from "@/app/(admin)/control-room/actions";

export interface Prepared { blob: Blob; width: number; height: number; type: string; ext: string }

/** Resize (max 1800px) and convert to WebP in the browser before upload. GIF/ICO/SVG are uploaded untouched. */
export async function prepareImage(file: File, maxDim = 1800, quality = 0.82): Promise<Prepared> {
  const passthrough = /gif|icon|svg/.test(file.type);
  const ext = (file.name.split(".").pop() || "png").toLowerCase();
  if (passthrough || !file.type.startsWith("image/")) return { blob: file, width: 0, height: 0, type: file.type, ext };
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/webp", quality));
  if (!blob) return { blob: file, width: w, height: h, type: file.type, ext };
  return { blob, width: w, height: h, type: "image/webp", ext: "webp" };
}

const rand = () => Math.random().toString(36).slice(2, 8);
const clean = (n: string) => n.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "image";

export async function uploadImage(file: File, bucket: "public-media" | "site-assets", folder: string, replacePath?: string): Promise<{ url: string; path: string }> {
  if (file.size > 12 * 1024 * 1024) throw new Error("Image is larger than 12 MB");
  const prep = await prepareImage(file);
  if (prep.blob.size > (bucket === "site-assets" ? 2 : 5) * 1024 * 1024) throw new Error(`Image is still too large after compression (limit ${bucket === "site-assets" ? 2 : 5} MB).`);
  const supabase = createBrowserSupabase();
  const path = replacePath ?? `${folder}/${Date.now()}-${rand()}-${clean(file.name)}.${prep.ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, prep.blob, { contentType: prep.type, upsert: !!replacePath, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  const url = supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl + (replacePath ? `?v=${Date.now()}` : "");
  const r = await registerMedia({ bucket, path, url: url.split("?")[0], filename: file.name, mime_type: prep.type, size_bytes: prep.blob.size, width: prep.width || undefined, height: prep.height || undefined, folder });
  if (!r.ok) throw new Error(r.error);
  return { url, path };
}
