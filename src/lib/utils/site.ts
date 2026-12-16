export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return raw.replace(/\/$/, "");
}
/** Only allow http(s) and site-relative URLs to be rendered as links. */
export function safeUrl(u: string | null | undefined): string | null {
  if (!u) return null;
  const v = u.trim();
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  try {
    const p = new URL(v);
    return p.protocol === "https:" || p.protocol === "http:" || p.protocol === "mailto:" || p.protocol === "tel:" ? v : null;
  } catch {
    return null;
  }
}
export function whatsappLink(num: string): string | null {
  const d = (num || "").replace(/[^\d]/g, "");
  return d.length >= 8 ? `https://wa.me/${d}` : null;
}
export const STATUS_LABEL: Record<string, string> = {
  live: "Live", completed: "Completed", in_development: "In development", prototype: "Prototype", archived: "Archived",
};
