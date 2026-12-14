import Link from "next/link";
import { createUserClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Overview" };

export default async function Overview() {
  const db = await createUserClient();
  const count = async (table: string, f?: (q: any) => any) => {
    const q = db.from(table).select("id", { count: "exact", head: true });
    const { count: c } = await (f ? f(q) : q);
    return c ?? 0;
  };
  const [total, published, hidden, quotes, newEnq, pendingQ, newQ, logs] = await Promise.all([
    count("projects"), count("projects", (q) => q.eq("is_published", true)), count("projects", (q) => q.eq("is_published", false)),
    count("quotations", (q) => q.eq("is_archived", false)), count("enquiries", (q) => q.eq("is_read", false).eq("is_archived", false)),
    count("quotations", (q) => q.in("status", ["new", "pending"]).eq("is_archived", false)), count("quotations", (q) => q.eq("status", "new").eq("is_archived", false)),
    db.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(10),
  ]);
  const stats = [
    { l: "Total projects", v: total, href: "/control-room/projects" }, { l: "Published", v: published, href: "/control-room/projects" }, { l: "Hidden", v: hidden, href: "/control-room/projects" },
    { l: "Total quotations", v: quotes, href: "/control-room/quotations" }, { l: "New enquiries", v: newEnq, href: "/control-room/enquiries", hot: newEnq > 0 }, { l: "Pending quotations", v: pendingQ, href: "/control-room/quotations", hot: newQ > 0 },
  ];
  const activity = (logs.data ?? []) as { id: string; action: string; entity: string; actor_email: string | null; details: Record<string, unknown>; created_at: string }[];
  return (
    <>
      <PageTitle title="Overview" intro="Everything that needs your attention, and what changed recently." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.l} href={s.href} className={`card block p-5 transition-colors hover:!border-[var(--accent)] ${s.hot ? "!border-[var(--accent)]" : ""}`}>
            <p className="eyebrow">{s.l}</p><p className="font-display mt-2 text-4xl">{s.v}</p>
          </Link>))}
      </div>
      <section className="mt-10"><h2 className="font-display mb-4 text-xl">Recent activity</h2>
        {activity.length === 0 ? <p className="card p-6 text-sm text-muted">No admin activity recorded yet.</p> : (
          <ul className="card divide-y divide-line">
            {activity.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                <span><span className="badge mr-2">{a.action}</span>{a.entity.replace(/_/g, " ")}{typeof a.details?.title === "string" && <span className="text-muted"> — {a.details.title as string}</span>}</span>
                <span className="text-xs text-muted">{new Date(a.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
              </li>))}
          </ul>)}
      </section>
    </>
  );
}
