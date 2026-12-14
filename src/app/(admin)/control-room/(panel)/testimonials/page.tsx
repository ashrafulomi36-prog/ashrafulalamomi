import { RESOURCES } from "@/lib/admin/resources";
import { loadRows } from "@/lib/admin/load";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Testimonials" };

export default async function TestimonialsAdmin() {
  const rows = await loadRows("testimonials");
  return (<><PageTitle title="Testimonials" intro="Only add real testimonials. The section stays hidden on the public site until at least one is published." /><ResourceManager def={RESOURCES.testimonials} rows={rows} /></>);
}
