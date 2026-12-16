import type { FieldDef } from "./resources";

export class FieldError extends Error {}

const MAX_TEXT = 20000;

export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

function isSafeUrl(v: string) {
  if (v.startsWith("/") && !v.startsWith("//")) return true;
  try { return ["http:", "https:"].includes(new URL(v).protocol); } catch { return false; }
}

/** Validate and coerce a single value according to its FieldDef. Throws FieldError with a readable message. */
export function normalizeValue(f: FieldDef, raw: unknown): unknown {
  const empty = raw === undefined || raw === null || raw === "";
  switch (f.type) {
    case "text": case "textarea": case "url": case "image": {
      if (empty) { if (f.required) throw new FieldError(`${f.label} is required`); return f.nullable ? null : ""; }
      if (typeof raw !== "string") throw new FieldError(`${f.label} must be text`);
      const v = raw.trim();
      if (v.length > (f.max ?? MAX_TEXT)) throw new FieldError(`${f.label} is too long (max ${f.max ?? MAX_TEXT})`);
      if ((f.type === "url" || f.type === "image") && v && !isSafeUrl(v)) throw new FieldError(`${f.label} must be a valid http(s) URL`);
      return v;
    }
    case "number": {
      if (empty) { if (f.required) throw new FieldError(`${f.label} is required`); return f.nullable ? null : 0; }
      const n = Number(raw);
      if (!Number.isFinite(n)) throw new FieldError(`${f.label} must be a number`);
      if (n < 0) throw new FieldError(`${f.label} cannot be negative`);
      return n;
    }
    case "color": {
      if (empty) return "";
      const v = String(raw).trim();
      if (!/^#[0-9a-fA-F]{6}$/.test(v)) throw new FieldError(`${f.label} must be a hex colour like #f0a95b`);
      return v.toLowerCase();
    }
    case "bool": return raw === true || raw === "true";
    case "select": {
      if (empty) { if (f.options?.some((o) => o.value === "")) return ""; if (f.nullable) return null; if (f.required) throw new FieldError(`${f.label} is required`); return f.options?.[0]?.value ?? ""; }
      const v = String(raw);
      // options for dynamic selects (e.g. category) are injected client-side; accept uuid-like values for those
      if (f.options && f.options.length && !f.options.some((o) => o.value === v)) throw new FieldError(`${f.label}: invalid choice`);
      if (v.length > 80) throw new FieldError(`${f.label}: invalid choice`);
      return v;
    }
    case "tags": case "lines": {
      const arr = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(f.type === "tags" ? "," : "\n") : [];
      const out = arr.map((x) => String(x).trim()).filter(Boolean);
      if (out.length > 100) throw new FieldError(`${f.label}: too many items`);
      if (out.some((x) => x.length > 500)) throw new FieldError(`${f.label}: an item is too long`);
      return out;
    }
    case "flags": {
      const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
      return Object.fromEntries((f.flagKeys ?? []).map((k) => [k.key, o[k.key] !== false]));
    }
    case "objects": {
      if (!Array.isArray(raw)) return [];
      if (raw.length > 100) throw new FieldError(`${f.label}: too many items`);
      return raw.map((item, i) => {
        const o = (item ?? {}) as Record<string, unknown>;
        const out: Record<string, unknown> = {};
        for (const sf of f.itemFields ?? []) {
          try { out[sf.key] = normalizeValue(sf, o[sf.key]); }
          catch (e) { throw new FieldError(`${f.label} #${i + 1}: ${(e as Error).message}`); }
        }
        return out;
      });
    }
  }
}

export function normalizeRecord(fields: FieldDef[], data: Record<string, unknown>, partial = false): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    if (partial && !(f.key in data)) continue;
    out[f.key] = normalizeValue(f, data[f.key]);
  }
  return out;
}
