import { requireOwner } from "@/lib/auth/owner";
import { createUserClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/admin/AdminNav";
import { ToastProvider } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const owner = await requireOwner();
  const db = await createUserClient();
  const [enq, quo] = await Promise.all([
    db.from("enquiries").select("id", { count: "exact", head: true }).eq("is_read", false).eq("is_archived", false),
    db.from("quotations").select("id", { count: "exact", head: true }).eq("status", "new").eq("is_archived", false),
  ]);
  return (
    <ToastProvider>
      <div className="flex min-h-dvh flex-col lg:flex-row">
        <AdminNav email={owner.email} unread={enq.count ?? 0} newQuotes={quo.count ?? 0} />
        <main className="min-w-0 flex-1 px-4 py-8 md:px-8 lg:px-10"><div className="mx-auto max-w-6xl">{children}</div></main>
      </div>
    </ToastProvider>
  );
}
