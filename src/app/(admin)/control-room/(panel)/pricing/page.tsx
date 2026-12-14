import { RESOURCES } from "@/lib/admin/resources";
import { loadRows } from "@/lib/admin/load";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { PageTitle, Tabs } from "@/components/admin/ui";

export const metadata = { title: "Pricing" };

export default async function PricingAdmin() {
  const [packages, features, maintenance, rules, faqs] = await Promise.all([loadRows("pricing_packages"), loadRows("pricing_features", "display_order"), loadRows("maintenance_plans"), loadRows("pricing_rules"), loadRows("faqs")]);
  return (
    <>
      <PageTitle title="Pricing manager" intro="Every price on the pricing page and in the quotation builder comes from here. Visitors’ estimates are always recalculated on the server from these values." />
      <Tabs tabs={[
        { id: "packages", label: "Base packages", node: <ResourceManager def={RESOURCES.packages} rows={packages} /> },
        { id: "features", label: "Quotation add-ons", node: <ResourceManager def={RESOURCES.features} rows={features} createLabel="Add quotation feature" /> },
        { id: "maintenance", label: "Monthly maintenance", node: <ResourceManager def={RESOURCES.maintenance} rows={maintenance} /> },
        { id: "rules", label: "Complexity & charges", node: <ResourceManager def={RESOURCES.rules} rows={rules} /> },
        { id: "faqs", label: "FAQs", node: <ResourceManager def={RESOURCES.faqs} rows={faqs} /> },
      ]} />
    </>
  );
}
