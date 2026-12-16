import { RESOURCES } from "@/lib/admin/resources";
import { loadRows } from "@/lib/admin/load";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Services" };

export default async function ServicesAdmin() {
  const services = await loadRows("services", "display_order", "*, service_features(*)");
  const rows = services.map((s) => {
    const f = [...((s.service_features as { label: string; description: string; display_order: number }[]) ?? [])].sort((a, b) => a.display_order - b.display_order);
    return { ...s, _features: f.map(({ label, description }) => ({ label, description })) };
  });
  return (
    <>
      <PageTitle title="Services" intro="Describe each service as a solution to a business problem. Edit descriptions, pricing labels and features, reorder, or hide a service." />
      <ResourceManager def={RESOURCES.services} rows={rows} />
    </>
  );
}
