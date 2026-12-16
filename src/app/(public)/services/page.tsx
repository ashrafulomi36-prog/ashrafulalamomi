import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { getServices, getSettings } from "@/lib/data";
import { brief } from "@/lib/ui";
import { PageHeader } from "@/components/ui/PageHeader";
import { NamedIcon } from "@/components/ui/icons";
import { Item, Spotlight, Stagger } from "@/components/ui/motion";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Services",
  description: "Website development, AI & intelligent systems, n8n business automation and ongoing maintenance — presented as solutions to business problems.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);
  const { pages } = settings, short = settings.appearance.short_copy !== false;
  return (
    <>
      <PageHeader index="03" label="Services" title={pages.services_title || "What I do."} intro={pages.services_intro || "Pick one, then see pricing."}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/pricing" className="btn btn-primary">See pricing</Link>
          <Link href="/quote" className="btn">Build a quotation<ArrowRight size={16} aria-hidden /></Link>
        </div>
      </PageHeader>
      <div className="container-x section">
        {services.length === 0 && <p className="card p-8 text-muted">Services will appear here once they are published from the admin dashboard.</p>}
        <Stagger className="grid gap-5 lg:grid-cols-2" gap={0.1}>
          {services.map((s, i) => (
            <Item key={s.id} className="h-full">
              <Spotlight className="card lift h-full overflow-hidden">
                <section id={s.slug} className="flex h-full scroll-mt-24 flex-col p-6 md:p-8">
                  <div className="flex items-start justify-between">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--accent-soft)] text-accent"><NamedIcon name={s.icon} size={26} /></span>
                    <span className="outline-num text-6xl">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h2 className="h3 font-display mt-6 text-2xl">{s.title}</h2>
                  {s.tagline && <p className="mt-2 line-clamp-2 text-fg/80">{brief(s.tagline, 70, short)}</p>}
                  {(s.service_features?.length ?? 0) > 0 && (
                    <ul className="mt-5 flex flex-wrap gap-1.5">
                      {s.service_features!.slice(0, 4).map((f) => <li key={f.id} className="chip"><Check size={12} className="text-accent" aria-hidden />{f.label}</li>)}
                    </ul>
                  )}
                  <details className="group mt-5 rounded-xl border border-line px-4 py-3 text-sm open:bg-surface2">
                    <summary className="flex cursor-pointer list-none items-center justify-between font-medium">How it helps<ChevronDown size={16} className="transition-transform group-open:rotate-180" aria-hidden /></summary>
                    <div className="mt-3 grid gap-3 text-muted">
                      {s.problem && <p><b className="text-fg">Problem: </b>{s.problem}</p>}
                      {s.description && <p><b className="text-fg">What I do: </b>{s.description}</p>}
                      {s.benefit && <p><b className="text-accent">Benefit: </b>{s.benefit}</p>}
                    </div>
                  </details>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                    {s.price_from != null ? <p className="text-xs text-muted">{s.price_label || "From"}<span className="font-display ml-2 text-2xl text-fg">৳{Math.round(Number(s.price_from)).toLocaleString("en-US")}</span></p> : <span />}
                    <Link href="/quote" className="link-arrow">Get an estimate<ArrowRight size={15} aria-hidden /></Link>
                  </div>
                </section>
              </Spotlight>
            </Item>
          ))}
        </Stagger>
      </div>
    </>
  );
}
