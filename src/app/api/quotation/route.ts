import { NextResponse } from "next/server";
import { after } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { quotationSchema } from "@/lib/validation";
import { calculateQuote, formatBDT, QuoteError, type PricingConfig } from "@/lib/pricing/engine";
import { rateLimit, sameOrigin, verifyTurnstile } from "@/lib/server/guard";
import { notifyOwner } from "@/lib/server/notify";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  let raw: unknown;
  try { raw = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = quotationSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form.", field: parsed.error.issues[0]?.path.join(".") }, { status: 400 });
  }
  const d = parsed.data;
  // Honeypot: pretend success so bots learn nothing.
  if (d.website) return NextResponse.json({ ok: true, reference: "Q-000000-000000" });

  try {
    if (!(await rateLimit(req, "quote", 5, 3600))) return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
    if (!(await verifyTurnstile(d.turnstileToken, req))) return NextResponse.json({ error: "Bot check failed. Please retry." }, { status: 400 });

    const db = createServiceClient();
    // Authoritative pricing config comes from the database, never from the browser.
    const [pk, ft, rl, mt] = await Promise.all([
      db.from("pricing_packages").select("slug,name,category,base_price").eq("is_active", true).eq("show_in_quote", true),
      db.from("pricing_features").select("key,group_name,label,applies_to,included_in,price,pricing_mode,unit_label,max_quantity").eq("is_active", true),
      db.from("pricing_rules").select("key,label,kind,value,trigger_type,trigger_value,applies_to").eq("is_active", true),
      db.from("maintenance_plans").select("slug,name,price").eq("is_active", true),
    ]);
    if (pk.error || ft.error || rl.error || mt.error) throw new Error("pricing config unavailable");
    const config: PricingConfig = {
      packages: (pk.data ?? []).map((p) => ({ ...p, base_price: p.base_price == null ? null : Number(p.base_price) })),
      features: (ft.data ?? []).map((f) => ({ ...f, price: f.price == null ? null : Number(f.price) })),
      rules: (rl.data ?? []).map((r) => ({ ...r, value: Number(r.value) })),
      maintenance: (mt.data ?? []).map((m) => ({ ...m, price: Number(m.price) })),
    };
    const quote = calculateQuote(config, {
      packageSlug: d.packageSlug, features: d.features, timeline: d.timeline, maintenanceSlug: d.maintenanceSlug, customRequirements: d.customRequirements,
    });

    const { data: row, error } = await db.from("quotations").insert({
      customer_name: d.name, customer_email: d.email, customer_phone: d.phone, company_name: d.company,
      project_name: d.projectName, business_type: d.businessType, project_description: d.projectDescription,
      timeline: d.timeline, existing_website: d.existingWebsite, reference_websites: d.referenceWebsites, budget_range: d.budgetRange,
      package_slug: quote.packageSlug, package_name: quote.packageName, maintenance_plan_slug: d.maintenanceSlug,
      custom_requirements: d.customRequirements, selections: { features: d.features, timeline: d.timeline },
      breakdown: quote, one_time_total: quote.oneTimeTotal, monthly_total: quote.monthly?.price ?? null,
      requires_manual_review: quote.requiresManualReview,
    }).select("id,reference").single();
    if (error || !row) throw error ?? new Error("insert failed");

    await db.from("quotation_items").insert(quote.lines.map((l, i) => ({
      quotation_id: row.id, kind: l.kind, label: l.label, quantity: l.quantity, unit_price: l.unitPrice, total: l.total, note: l.note ?? "", display_order: i,
    })));

    after(() => notifyOwner({
      type: "quotation", title: `New quotation ${row.reference} — ${quote.packageName}`,
      lines: [
        `${d.name} <${d.email}> · ${d.phone}${d.company ? " · " + d.company : ""}`,
        `Estimate: ${formatBDT(quote.oneTimeTotal)}${quote.monthly ? ` + ${formatBDT(quote.monthly.price)}/month` : ""}${quote.requiresManualReview ? " (needs manual review)" : ""}`,
        d.customRequirements ? `Custom requirements: ${d.customRequirements}` : "No custom requirements",
      ],
      data: { reference: row.reference, total: quote.oneTimeTotal, monthly: quote.monthly?.price ?? null },
    }));

    return NextResponse.json({ ok: true, reference: row.reference, total: quote.oneTimeTotal, monthly: quote.monthly?.price ?? null, manual: quote.requiresManualReview });
  } catch (e) {
    if (e instanceof QuoteError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error("quotation submit failed", e);
    return NextResponse.json({ error: "Something went wrong. Please try again or use the contact page." }, { status: 500 });
  }
}
