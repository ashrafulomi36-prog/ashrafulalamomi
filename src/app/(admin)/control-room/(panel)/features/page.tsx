import { loadRows } from "@/lib/admin/load";
import { ToggleList } from "@/components/admin/ToggleList";
import { PageTitle } from "@/components/admin/ui";
import Link from "next/link";

export const metadata = { title: "Feature manager" };

export default async function FeaturesAdmin() {
  const [services, projects, packages, quoteFeatures, maintenance, rules, testimonials] = await Promise.all([
    loadRows("services"), loadRows("projects"), loadRows("pricing_packages"), loadRows("pricing_features"), loadRows("maintenance_plans"), loadRows("pricing_rules"), loadRows("testimonials"),
  ]);
  return (
    <>
      <PageTitle title="Feature manager" intro="Switch things on or off in one place. Changes apply to the public site immediately." />
      <div className="grid gap-6 lg:grid-cols-2">
        <ToggleList title="Services" resource="services" field="is_published" items={services.map((s) => ({ id: s.id, label: String(s.title), on: !!s.is_published }))} />
        <ToggleList title="Projects" resource="projects" field="is_published" items={projects.map((s) => ({ id: s.id, label: String(s.title), on: !!s.is_published }))} />
        <ToggleList title="Pricing packages — active" resource="packages" field="is_active" items={packages.map((s) => ({ id: s.id, label: String(s.name), sub: String(s.category), on: !!s.is_active }))} />
        <ToggleList title="Pricing packages — shown on pricing page" resource="packages" field="show_on_pricing" items={packages.map((s) => ({ id: s.id, label: String(s.name), on: !!s.show_on_pricing }))} />
        <ToggleList title="Quotation: project types offered" resource="packages" field="show_in_quote" items={packages.map((s) => ({ id: s.id, label: String(s.name), on: !!s.show_in_quote }))} />
        <ToggleList title="Quotation: add-on options" resource="features" field="is_active" items={quoteFeatures.map((s) => ({ id: s.id, label: String(s.label), sub: String(s.group_name), on: !!s.is_active }))} />
        <ToggleList title="Maintenance plans" resource="maintenance" field="is_active" items={maintenance.map((s) => ({ id: s.id, label: String(s.name), on: !!s.is_active }))} />
        <ToggleList title="Complexity & additional charges" resource="rules" field="is_active" hint="Charges apply to estimates only while enabled." items={rules.map((s) => ({ id: s.id, label: String(s.label), on: !!s.is_active }))} />
        <ToggleList title="Testimonials" resource="testimonials" field="is_published" items={testimonials.map((s) => ({ id: s.id, label: String(s.client_name), on: !!s.is_published }))} />
      </div>
      <p className="mt-8 text-sm text-muted">Need a new quotation option or section? Add quotation features under <Link className="link-arrow" href="/control-room/pricing">Pricing → Quotation add-ons</Link>, and navigation items under <Link className="link-arrow" href="/control-room/settings">Settings → Navigation</Link>.</p>
    </>
  );
}
