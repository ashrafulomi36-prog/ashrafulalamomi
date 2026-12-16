import "server-only";
import { createHash } from "node:crypto";
import { createServiceClient } from "@/lib/supabase/admin";

export function clientIp(req: Request): string {
  const h = req.headers;
  return (h.get("x-vercel-forwarded-for") || h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
}

/** Reject cross-site form posts. Same-origin fetches always send Origin. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

export async function rateLimit(req: Request, bucket: string, max: number, windowSeconds: number): Promise<boolean> {
  const salt = process.env.RATE_LIMIT_SALT ?? "";
  const key = `${bucket}:` + createHash("sha256").update(salt + clientIp(req)).digest("hex").slice(0, 32);
  const { data, error } = await createServiceClient().rpc("check_rate_limit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
  if (error) return false; // fail closed
  return data === true;
}

/** Cloudflare Turnstile. If no secret is configured, bot protection falls back to honeypot + rate limit. */
export async function verifyTurnstile(token: string | undefined, req: Request): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token, remoteip: clientIp(req) });
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const j = (await r.json()) as { success?: boolean };
    return j.success === true;
  } catch {
    return false;
  }
}
