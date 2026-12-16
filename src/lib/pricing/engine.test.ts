import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateQuote, QuoteError, type PricingConfig } from "./engine.ts";

const WEB = ["starter-website", "business-website", "advanced-web-app", "ecommerce-website"];
const config: PricingConfig = {
  packages: [
    { slug: "starter-website", name: "Starter Website", category: "website", base_price: 15000 },
    { slug: "business-website", name: "Business Website", category: "website", base_price: 29000 },
    { slug: "n8n-basic", name: "Basic Automation", category: "automation", base_price: 5000 },
    { slug: "custom-project", name: "Custom Project", category: "custom", base_price: null },
  ],
  features: [
    { key: "extra_page", group_name: "Pages", label: "Additional standard page", applies_to: ["website"], included_in: [], price: 1500, pricing_mode: "per_unit", unit_label: "page", max_quantity: 20 },
    { key: "admin_dashboard", group_name: "Func", label: "Admin dashboard", applies_to: ["website"], included_in: [], price: 5000, pricing_mode: "fixed", unit_label: "", max_quantity: 1 },
    { key: "contact_form", group_name: "Func", label: "Contact form", applies_to: ["website"], included_in: ["starter-website", "business-website"], price: 1000, pricing_mode: "fixed", unit_label: "", max_quantity: 1 },
    { key: "responsive_opt", group_name: "Pages", label: "Responsive", applies_to: ["website"], included_in: WEB, price: 0, pricing_mode: "fixed", unit_label: "", max_quantity: 1 },
    { key: "n8n_workflows", group_name: "Auto", label: "Number of workflows", applies_to: ["automation"], included_in: [], price: null, pricing_mode: "manual", unit_label: "workflow", max_quantity: 20 },
  ],
  rules: [
    { key: "rush", label: "Rush delivery", kind: "multiplier", value: 0.2, trigger_type: "timeline", trigger_value: "urgent", applies_to: ["website", "automation"] },
  ],
  maintenance: [{ slug: "standard-care", name: "Standard Care", price: 3000 }],
};

test("spec example: business base 29,000 + 8,000 add-ons = 37,000", () => {
  const q = calculateQuote(config, { packageSlug: "business-website", features: { admin_dashboard: 1, extra_page: 2 } });
  // 5000 + 2*1500 = 8000
  assert.equal(q.oneTimeTotal, 37000);
  assert.equal(q.requiresManualReview, false);
});

test("included features are never double-charged", () => {
  const q = calculateQuote(config, { packageSlug: "starter-website", features: { contact_form: 1, responsive_opt: 1 } });
  assert.equal(q.oneTimeTotal, 15000);
  assert.equal(q.lines.filter((l) => l.kind === "included").length, 2);
});

test("same feature is charged when not included in the chosen package", () => {
  // contact_form is included in starter/business only
  const cfg = { ...config, packages: [...config.packages, { slug: "advanced-web-app", name: "Advanced", category: "website" as const, base_price: 45000 }] };
  const q = calculateQuote(cfg, { packageSlug: "advanced-web-app", features: { contact_form: 1 } });
  assert.equal(q.oneTimeTotal, 46000);
});

test("maintenance is monthly and excluded from one-time total", () => {
  const q = calculateQuote(config, { packageSlug: "starter-website", features: {}, maintenanceSlug: "standard-care" });
  assert.equal(q.oneTimeTotal, 15000);
  assert.deepEqual(q.monthly, { slug: "standard-care", name: "Standard Care", price: 3000 });
});

test("manual features and custom requirements require manual assessment, adding no price", () => {
  const q = calculateQuote(config, { packageSlug: "n8n-basic", features: { n8n_workflows: 3 }, customRequirements: "Sync with my ERP" });
  assert.equal(q.oneTimeTotal, 5000);
  assert.equal(q.requiresManualReview, true);
  assert.ok(q.manualReasons.includes("Custom requirements"));
});

test("custom project without base price is manual", () => {
  const q = calculateQuote(config, { packageSlug: "custom-project", features: {} });
  assert.equal(q.oneTimeTotal, 0);
  assert.equal(q.requiresManualReview, true);
});

test("complexity multiplier is itemised and only applies when triggered", () => {
  const off = calculateQuote(config, { packageSlug: "starter-website", features: {}, timeline: "flexible" });
  assert.equal(off.oneTimeTotal, 15000);
  const on = calculateQuote(config, { packageSlug: "starter-website", features: { admin_dashboard: 1 }, timeline: "urgent" });
  assert.equal(on.oneTimeTotal, 24000); // 20000 + 20%
  assert.equal(on.lines.filter((l) => l.kind === "adjustment").length, 1);
});

test("rejects unknown package, unknown option and wrong-category option", () => {
  assert.throws(() => calculateQuote(config, { packageSlug: "nope", features: {} }), QuoteError);
  assert.throws(() => calculateQuote(config, { packageSlug: "starter-website", features: { bogus: 1 } }), QuoteError);
  assert.throws(() => calculateQuote(config, { packageSlug: "n8n-basic", features: { admin_dashboard: 1 } }), QuoteError);
  assert.throws(() => calculateQuote(config, { packageSlug: "starter-website", features: {}, maintenanceSlug: "zzz" }), QuoteError);
});

test("quantity is clamped to max_quantity and fixed features ignore quantity", () => {
  const q = calculateQuote(config, { packageSlug: "starter-website", features: { extra_page: 999, admin_dashboard: 5 } });
  assert.equal(q.oneTimeTotal, 15000 + 20 * 1500 + 5000);
});
