import { loadRows } from "@/lib/admin/load";
import { QuotationsManager, type QuotationRow } from "@/components/admin/QuotationsManager";
import { PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Quotations" };

export default async function QuotationsAdmin() {
  const rows = (await loadRows("quotations", "created_at")).reverse() as unknown as QuotationRow[];
  return (
    <>
      <PageTitle title="Quotations" intro="Submitted quotation requests with the server-calculated, itemised estimate. Customer data is visible only to you." />
      <QuotationsManager rows={rows} />
    </>
  );
}
