import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { createServiceClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/** Counts the download, then redirects to the public CV file. */
export async function GET(req: Request) {
  const db = createPublicClient();
  const { data } = (await db?.from("cv_documents").select("public_url").eq("is_active", true).maybeSingle()) ?? { data: null };
  if (!data?.public_url) return NextResponse.redirect(new URL("/about?cv=missing", req.url), 302);
  try { await createServiceClient().rpc("increment_cv_download"); } catch { /* counting is best-effort */ }
  return NextResponse.redirect(data.public_url, 302);
}
