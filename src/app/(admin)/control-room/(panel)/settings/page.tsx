import { SETTINGS } from "@/lib/admin/resources";
import { loadRows } from "@/lib/admin/load";
import { createUserClient } from "@/lib/supabase/server";
import { SingletonEditor } from "@/components/admin/SingletonEditor";
import { CvManager, type CvRow } from "@/components/admin/CvManager";
import { PageTitle, Tabs } from "@/components/admin/ui";

export const metadata = { title: "Settings" };

export default async function SettingsAdmin() {
  const db = await createUserClient();
  const [rows, cv] = await Promise.all([loadRows("site_settings", "key"), db.from("cv_documents").select("*").eq("is_active", true).maybeSingle()]);
  const byKey = Object.fromEntries(rows.map((r) => [r.key as string, r.value as Record<string, unknown>]));
  const initialFor = (key: string) => {
    const base = Object.fromEntries(SETTINGS[key].fields.map((f) => [f.key, f.type === "bool" ? true : f.type === "select" ? f.options?.[0]?.value : ""]));
    return { ...base, ...(byKey[key] ?? {}) };
  };
  return (
    <>
      <PageTitle title="Website settings" intro="Site title, branding, contact details, SEO, footer, navigation and wording." />
      <Tabs tabs={[
        ...Object.entries(SETTINGS).map(([key, def]) => ({ id: key, label: def.label, node: <SingletonEditor kind="setting" name={key} fields={def.fields} initial={initialFor(key)} /> })),
        { id: "cv", label: "CV file", node: <CvManager cv={(cv.data as CvRow | null) ?? null} /> },
      ]} />
    </>
  );
}
