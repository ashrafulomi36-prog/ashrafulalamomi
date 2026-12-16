import { loadRows } from "@/lib/admin/load";
import { MediaManager, type MediaRow } from "@/components/admin/MediaManager";
import { PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Media" };

export default async function MediaAdmin() {
  const rows = (await loadRows("media_assets", "created_at")).reverse() as unknown as MediaRow[];
  return (<><PageTitle title="Media library" intro="Upload, preview, replace and reuse images across the site." /><MediaManager rows={rows} /></>);
}
