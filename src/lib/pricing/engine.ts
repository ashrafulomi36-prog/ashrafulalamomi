/**
 * Pricing engine — pure, dependency-free, shared by the browser (live estimate) and the server
 * (authoritative recalculation on submission). The browser result is NEVER trusted.
 *
 * Estimated one-time price =
 *   base package price + selected add-ons + configured complexity adjustments (multipliers / charges)
 * Monthly maintenance is kept separate. Anything without a price is flagged "Requires manual assessment".
 */

export type PackageCategory = "website" | "automation" | "ai" | "custom" | "other";

export interface PricingPackage {
  slug: string;
  name: string;
  category: PackageCategory;
  base_price: number | null;
}

export interface PricingFeature {
  key: string;
  group_name: string;
  label: string;
  applies_to: string[];
  included_in: string[];
  price: number | null;
  pricing_mode: "fixed" | "per_unit" | "manual";
  unit_label: string;
  max_quantity: number;
}

export interface PricingRule {
  key: string;
  label: string;
  kind: "multiplier" | "charge";
  value: number;
  trigger_type: "timeline" | "always";
  trigger_value: string;
  applies_to: string[];
}

export interface MaintenancePlan {
  slug: string;
  name: string;
  price: number;
}

export interface PricingConfig {
  packages: PricingPackage[];
  features: PricingFeature[];
  rules: PricingRule[];
  maintenance: MaintenancePlan[];
}

export interface QuoteSelection {
  packageSlug: string;
  /** feature key -> quantity (1 for fixed features) */
  features: Record<string, number>;
  timeline?: string | null;
  maintenanceSlug?: string | null;
  customRequirements?: string | null;
}

export type LineKind = "base" | "addon" | "included" | "adjustment" | "maintenance" | "manual";

export interface QuoteLine {
  kind: LineKind;
  key?: string;
  label: string;
  quantity: number;
  unitPrice: number | null;
  total: number | null;
  note?: string;
}

export interface QuoteBreakdown {
  currency: "BDT";
  packageSlug: string;
  packageName: string;
  lines: QuoteLine[];
  oneTimeSubtotal: number;
  oneTimeTotal: number;
  monthly: { slug: string; name: string; price: number } | null;
  requiresManualReview: boolean;
  manualReasons: string[];
}

export class QuoteError extends Error {}

const money = (n: number) => Math.round(n);

export function calculateQuote(config: PricingConfig, sel: QuoteSelection): QuoteBreakdown {
  const pkg = config.packages.find((p) => p.slug === sel.packageSlug);
  if (!pkg) throw new QuoteError("Unknown project type");

  const lines: QuoteLine[] = [];
  const manualReasons: string[] = [];
  let subtotal = 0;

  // ---- base package ----
  if (pkg.base_price == null) {
    lines.push({ kind: "base", label: pkg.name, quantity: 1, unitPrice: null, total: null, note: "Requires manual assessment" });
    manualReasons.push(`${pkg.name} base scope`);
  } else {
    const base = money(pkg.base_price);
    lines.push({ kind: "base", label: `${pkg.name} (starting price)`, quantity: 1, unitPrice: base, total: base });
    subtotal += base;
  }

  // ---- add-ons ----
  const byKey = new Map(config.features.map((f) => [f.key, f]));
  for (const [key, rawQty] of Object.entries(sel.features ?? {})) {
    const qty = Math.floor(Number(rawQty));
    if (!Number.isFinite(qty) || qty <= 0) continue;
    const f = byKey.get(key);
    if (!f) throw new QuoteError(`Unknown option: ${key}`);
    if (!f.applies_to.includes(pkg.category)) throw new QuoteError(`Option "${f.label}" is not available for ${pkg.name}`);
    const quantity = Math.min(qty, Math.max(1, f.max_quantity));

    // Never double-charge something the package already includes.
    if (f.included_in.includes(pkg.slug)) {
      lines.push({ kind: "included", key, label: f.label, quantity: 1, unitPrice: 0, total: 0, note: "Included in package" });
      continue;
    }
    if (f.pricing_mode === "manual" || f.price == null) {
      lines.push({
        kind: "manual", key, label: quantity > 1 ? `${f.label} × ${quantity}` : f.label,
        quantity, unitPrice: null, total: null, note: "Requires manual assessment",
      });
      manualReasons.push(f.label);
      continue;
    }
    const unit = money(f.price);
    const total = f.pricing_mode === "per_unit" ? unit * quantity : unit;
    const qtyUsed = f.pricing_mode === "per_unit" ? quantity : 1;
    lines.push({
      kind: "addon", key,
      label: qtyUsed > 1 ? `${f.label} × ${qtyUsed}` : f.label,
      quantity: qtyUsed, unitPrice: unit, total,
    });
    subtotal += total;
  }

  // ---- configured complexity adjustments (always itemised, only if admin enabled the rule) ----
  const priced = subtotal;
  for (const r of config.rules) {
    if (!r.applies_to.includes(pkg.category)) continue;
    const triggered = r.trigger_type === "always" || (r.trigger_type === "timeline" && !!sel.timeline && r.trigger_value === sel.timeline);
    if (!triggered) continue;
    const amount = r.kind === "multiplier" ? money(priced * r.value) : money(r.value);
    if (amount <= 0) continue;
    lines.push({
      kind: "adjustment", key: r.key,
      label: r.kind === "multiplier" ? `${r.label} (+${Math.round(r.value * 100)}%)` : r.label,
      quantity: 1, unitPrice: amount, total: amount,
    });
    subtotal += amount;
  }

  // ---- optional monthly maintenance: separate, never part of the one-time total ----
  let monthly: QuoteBreakdown["monthly"] = null;
  if (sel.maintenanceSlug) {
    const plan = config.maintenance.find((m) => m.slug === sel.maintenanceSlug);
    if (!plan) throw new QuoteError("Unknown maintenance plan");
    monthly = { slug: plan.slug, name: plan.name, price: money(plan.price) };
    lines.push({ kind: "maintenance", key: plan.slug, label: `${plan.name} (monthly, recurring)`, quantity: 1, unitPrice: monthly.price, total: monthly.price, note: "Billed monthly, not included in one-time total" });
  }

  const customReq = (sel.customRequirements ?? "").trim();
  if (customReq) manualReasons.push("Custom requirements");

  return {
    currency: "BDT",
    packageSlug: pkg.slug,
    packageName: pkg.name,
    lines,
    oneTimeSubtotal: subtotal,
    oneTimeTotal: subtotal,
    monthly,
    requiresManualReview: manualReasons.length > 0,
    manualReasons,
  };
}

/** Format an amount in BDT, e.g. ৳29,000 (Western digit grouping for readability). */
export function formatBDT(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  return "৳" + Math.round(n).toLocaleString("en-US");
}

export const TIMELINE_OPTIONS = [
  { value: "urgent", label: "Urgent — under 2 weeks" },
  { value: "2-4-weeks", label: "2–4 weeks" },
  { value: "1-2-months", label: "1–2 months" },
  { value: "flexible", label: "Flexible" },
] as const;
