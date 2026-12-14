import { RESOURCES } from "@/lib/admin/resources";
import { loadRows } from "@/lib/admin/load";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { PageTitle, Tabs } from "@/components/admin/ui";

export const metadata = { title: "Projects" };

export default async function ProjectsAdmin() {
  const [projects, categories] = await Promise.all([loadRows("projects", "display_order", "*, project_images(*), project_categories(name)"), loadRows("project_categories")]);
  const rows = projects.map((p) => {
    const imgs = [...((p.project_images as { url: string; alt: string; caption: string; display_order: number }[]) ?? [])].sort((a, b) => a.display_order - b.display_order);
    return { ...p, _images: imgs.map(({ url, alt, caption }) => ({ url, alt, caption })), _category: (p.project_categories as { name: string } | null)?.name ?? "—" };
  });
  const options = { category_id: categories.map((c) => ({ value: c.id, label: String(c.name) })) };
  return (
    <>
      <PageTitle title="Projects" intro="Add, edit, hide or publish projects. Hidden projects stay in the database but are invisible to visitors. Use the star to feature a project on the homepage." />
      <Tabs tabs={[
        { id: "projects", label: "Projects", node: <ResourceManager def={RESOURCES.projects} rows={rows} selectOptions={options} /> },
        { id: "categories", label: "Categories", node: <ResourceManager def={RESOURCES.categories} rows={categories} /> },
      ]} />
    </>
  );
}
