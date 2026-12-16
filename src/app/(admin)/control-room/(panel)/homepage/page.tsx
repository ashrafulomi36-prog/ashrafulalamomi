import { RESOURCES, SINGLETONS } from "@/lib/admin/resources";
import { loadOne, loadRows } from "@/lib/admin/load";
import { SingletonEditor } from "@/components/admin/SingletonEditor";
import { ToggleList } from "@/components/admin/ToggleList";
import { PageTitle, Tabs } from "@/components/admin/ui";
import { DEFAULT_HOME } from "@/lib/defaults";

export const metadata = { title: "Homepage" };

export default async function HomepageAdmin() {
  const [row, projects, achievements, services] = await Promise.all([loadOne("homepage_content", ["id", 1]), loadRows("projects"), loadRows("achievements"), loadRows("services")]);
  const initial = { ...DEFAULT_HOME, ...(row ?? {}) } as Record<string, unknown>;
  void RESOURCES;
  return (
    <>
      <PageTitle title="Homepage editor" intro="Changes go live immediately — no redeploy needed." />
      <Tabs tabs={[
        { id: "content", label: "Hero & sections", node: <SingletonEditor kind="singleton" name="homepage" fields={SINGLETONS.homepage.fields} initial={initial} /> },
        { id: "projects", label: "Featured projects", node: <ToggleList title="Featured projects" resource="projects" field="is_featured" hint="The first four featured, published projects (by display order) appear on the homepage." items={projects.map((p) => ({ id: p.id, label: String(p.title), sub: p.is_published ? "Published" : "Hidden — will not show", on: !!p.is_featured }))} /> },
        { id: "ach", label: "Selected achievements", node: <ToggleList title="Achievements on homepage" resource="achievements" field="show_on_home" hint="Show only a few important ones (max 4 are displayed)." items={achievements.map((a) => ({ id: a.id, label: String(a.title), sub: String(a.year || ""), on: !!a.show_on_home }))} /> },
        { id: "svc", label: "Services preview", node: <ToggleList title="Services shown on homepage" resource="services" field="show_on_home" items={services.map((s) => ({ id: s.id, label: String(s.title), sub: s.is_published ? "Published" : "Hidden", on: !!s.show_on_home }))} /> },
      ]} />
    </>
  );
}
