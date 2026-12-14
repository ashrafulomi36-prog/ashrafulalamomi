import { RESOURCES, SINGLETONS } from "@/lib/admin/resources";
import { loadOne, loadRows } from "@/lib/admin/load";
import { createUserClient } from "@/lib/supabase/server";
import { SingletonEditor } from "@/components/admin/SingletonEditor";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { CvManager, type CvRow } from "@/components/admin/CvManager";
import { PageTitle, Tabs } from "@/components/admin/ui";

export const metadata = { title: "About page" };

export default async function AboutAdmin() {
  const db = await createUserClient();
  const [about, education, achievements, skills, cv] = await Promise.all([
    loadOne("about_content", ["id", 1]), loadRows("education"), loadRows("achievements"), loadRows("skills", "category"),
    db.from("cv_documents").select("*").eq("is_active", true).maybeSingle(),
  ]);
  return (
    <>
      <PageTitle title="About page" intro="Biography, education, achievements, skills, research interests, entrepreneurship and your CV." />
      <Tabs tabs={[
        { id: "content", label: "Content", node: <SingletonEditor kind="singleton" name="about" fields={SINGLETONS.about.fields} initial={(about ?? {}) as Record<string, unknown>} /> },
        { id: "edu", label: "Education", node: <ResourceManager def={RESOURCES.education} rows={education} /> },
        { id: "ach", label: "Achievements", node: <ResourceManager def={RESOURCES.achievements} rows={achievements} /> },
        { id: "skills", label: "Skills", node: <ResourceManager def={RESOURCES.skills} rows={skills} /> },
        { id: "cv", label: "CV file", node: <CvManager cv={(cv.data as CvRow | null) ?? null} /> },
      ]} />
    </>
  );
}
