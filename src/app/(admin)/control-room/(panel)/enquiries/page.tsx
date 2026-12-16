import { loadRows } from "@/lib/admin/load";
import { EnquiriesManager, type EnquiryRow } from "@/components/admin/EnquiriesManager";
import { PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Enquiries" };

export default async function EnquiriesAdmin() {
  const rows = (await loadRows("enquiries", "created_at")).reverse() as unknown as EnquiryRow[];
  return (<><PageTitle title="Enquiries" intro="Messages submitted through the contact form." /><EnquiriesManager rows={rows} /></>);
}
