import { NextResponse } from "next/server";
import { after } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { contactSchema } from "@/lib/validation";
import { rateLimit, sameOrigin, verifyTurnstile } from "@/lib/server/guard";
import { notifyOwner } from "@/lib/server/notify";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  let raw: unknown;
  try { raw = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form." }, { status: 400 });
  const d = parsed.data;
  if (d.website) return NextResponse.json({ ok: true });
  try {
    if (!(await rateLimit(req, "contact", 5, 3600))) return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
    if (!(await verifyTurnstile(d.turnstileToken, req))) return NextResponse.json({ error: "Bot check failed. Please retry." }, { status: 400 });
    const { error } = await createServiceClient().from("enquiries").insert({ name: d.name, email: d.email, phone: d.phone, subject: d.subject, message: d.message });
    if (error) throw error;
    after(() => notifyOwner({
      type: "enquiry", title: `New enquiry from ${d.name}${d.subject ? ` — ${d.subject}` : ""}`,
      lines: [`${d.name} <${d.email}>${d.phone ? " · " + d.phone : ""}`, d.message], data: { name: d.name, email: d.email },
    }));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("contact submit failed", e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
