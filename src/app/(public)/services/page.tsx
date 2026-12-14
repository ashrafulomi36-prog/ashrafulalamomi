import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { getServices } from "@/lib/data";
import { PageHeader } from "@/components/ui/PageHeader";
import { NamedIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Services",
  description: "Website development, AI & intelligent systems, n8n business automation and ongoing maintenance — presented as solutions to business problems.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <>
      <PageHeader index="03" label="Services" title="Solutions, not just skills."
        intro="Each service starts with a business problem. Pick what fits, then see transparent pricing or build an instant estimate.">
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/pricing" className="btn btn-primary">See pricing</Link>
          <Link href="/quote" className="btn">Build a quotation<ArrowRight size={16} aria-hidden /></Link>
        </div>
      </PageHeader>
      <div className="container-x">
        {services.length === 0 && <p className="card my-16 p-8 text-muted">Services will appear here once they are published from the admin dashboard.</p>}
        {services.map((s, i) => (
          <Reveal key={s.id}>
            <section id={s.slug} className="grid scroll-mt-24 gap-8 border-b border-line py-14 last:border-0 md:py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
              <div>
                <p className="eyebrow"><b>{String.fromCharCode(65 + i)}</b>Service</p>
                <div className="mt-4 flex items-center gap-3"><NamedIcon name={s.icon} className="text-accent" size={26} /><h2 className="h2 font-display">{s.title}</h2></div>
                {s.tagline && <p className="lead mt-4">{s.tagline}</p>}
                {s.price_label && (
                  <p className="mt-6 text-sm text-muted">{s.price_label}{s.price_from != null && <span className="font-display ml-2 text-2xl text-fg">৳{Math.round(Number(s.price_from)).toLocaleString("en-US")}</span>}</p>
                )}
                <Link href="/quote" className="link-arrow mt-6">Get an estimate<ArrowRight size={15} aria-hidden /></Link>
              </div>
              <div className="grid gap-8">
                {s.problem && <div><h3 className="eyebrow mb-2">The problem</h3><p className="text-lg">{s.problem}</p></div>}
                {s.description && <div><h3 className="eyebrow mb-2">What I do</h3><p className="text-muted">{s.description}</p></div>}
                {s.benefit && <div className="rounded-xl border border-line bg-[var(--accent-soft)] p-5"><h3 className="eyebrow mb-2 text-accent">Business benefit</h3><p>{s.benefit}</p></div>}
                {(s.service_features?.length ?? 0) > 0 && (
                  <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                    {s.service_features!.map((f) => (
                      <li key={f.id} className="flex gap-3"><Check size={16} className="mt-1 shrink-0 text-accent" aria-hidden /><span><span className="font-medium">{f.label}</span>{f.description && <span className="block text-sm text-muted">{f.description}</span>}</span></li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </Reveal>
        ))}
      </div>
    </>
  );
}
