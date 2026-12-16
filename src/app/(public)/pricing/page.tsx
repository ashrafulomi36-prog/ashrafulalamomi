import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { getPricing, getSettings } from "@/lib/data";
import { formatBDT } from "@/lib/pricing/engine";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PackageCard } from "@/components/pricing/PackageCard";
import { Reveal } from "@/components/ui/Reveal";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Pricing",
  description: "Transparent starting prices in BDT for website development, n8n automation and monthly maintenance. No fake discounts, no hidden charges.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage() {
  const [{ packages, maintenance, faqs }, settings] = await Promise.all([getPricing(), getSettings()]);
  const { quote } = settings;
  const visible = packages.filter((p) => p.show_on_pricing);
  const web = visible.filter((p) => p.category === "website");
  const auto = visible.filter((p) => p.category === "automation");
  const ai = visible.filter((p) => p.category === "ai");
  const faqLd = faqs.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) } : null;

  return (
    <>
      <PageHeader index="04" label="Pricing" title={settings.pages.pricing_title || "Clear prices."} intro={settings.pages.pricing_intro || "Starting prices in BDT. Hosting and domains are separate."}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/quote" className="btn btn-primary">Build your own quotation<ArrowRight size={16} aria-hidden /></Link>
          <Link href="/contact" className="btn">Discuss a custom project</Link>
        </div>
      </PageHeader>

      {[{ id: "web", n: "A", label: "Website development", title: "Websites & web applications", list: web },
        { id: "auto", n: "B", label: "n8n business automation", title: "Automation that saves hours", list: auto },
        { id: "ai", n: "C", label: "AI integration", title: "AI-powered features", list: ai }].filter((g) => g.list.length > 0).map((g) => (
        <section key={g.id} className="section border-b border-line" aria-labelledby={g.id}>
          <div className="container-x">
            <SectionHeading index={g.n} label={g.label} title={<span id={g.id}>{g.title}</span>} />
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4 [&:has(>:nth-child(3):last-child)]:xl:grid-cols-3">
              {g.list.map((p, i) => <Reveal key={p.id} delay={i * 0.06} className="h-full"><PackageCard pkg={p} /></Reveal>)}
            </div>
            {(g.id === "auto" || g.id === "web") && (
              <details className="group mt-6 max-w-3xl text-sm text-muted">
                <summary className="cursor-pointer list-none text-accent [&::-webkit-details-marker]:hidden">What’s not included <span className="inline-block transition-transform group-open:rotate-45" aria-hidden>+</span></summary>
                <p className="mt-2">{g.id === "auto" ? "Complex multi-system solutions receive a custom quote. AI API usage, hosting and external software subscriptions are not automatically included." : quote.exclusions}</p>
              </details>
            )}
          </div>
        </section>
      ))}

      {maintenance.length > 0 && (
        <section className="section border-b border-line" aria-labelledby="care">
          <div className="container-x">
            <SectionHeading index="D" label="Monthly maintenance" title={<span id="care">Keep it healthy after launch</span>}
              intro="Monthly upkeep. New features are quoted separately." />
            <div className="grid gap-6 md:grid-cols-3">
              {maintenance.map((m) => (
                <Reveal key={m.id} className="h-full">
                  <article className={`card relative flex h-full flex-col p-6 md:p-7 ${m.is_recommended ? "!border-[var(--accent)]" : ""}`}>
                    {m.is_recommended && <span className="chip chip-accent absolute -top-3 left-6 bg-bg">Most chosen</span>}
                    <h3 className="h3 font-display">{m.name}</h3>
                    <p className="mt-5"><span className="font-display text-4xl">{formatBDT(m.price)}</span><span className="ml-2 text-xs text-muted">per month · recurring</span></p>
                    {m.included_hours && <p className="mt-3 text-sm"><span className="text-muted">Included: </span>{m.included_hours}</p>}
                    <ul className="mt-5 grid gap-2.5 border-t border-line pt-5 text-sm">
                      {m.includes.slice(0, 3).map((i) => <li key={i} className="flex gap-2.5"><Check size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />{i}</li>)}
                    </ul>
                    {(m.includes.length > 3 || m.excludes.length > 0) && (
                      <details className="group mt-4 text-sm">
                        <summary className="flex cursor-pointer list-none items-center gap-1 text-accent [&::-webkit-details-marker]:hidden">Full details<span className="transition-transform group-open:rotate-45" aria-hidden>+</span></summary>
                        <ul className="mt-3 grid gap-2.5">
                          {m.includes.slice(3).map((i) => <li key={i} className="flex gap-2.5"><Check size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />{i}</li>)}
                          {m.excludes.map((i) => <li key={i} className="flex gap-2.5 text-muted"><X size={15} className="mt-0.5 shrink-0" aria-hidden /><span><span className="sr-only">Not included: </span>{i}</span></li>)}
                        </ul>
                      </details>
                    )}
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section border-b border-line">
        <div className="container-x">
          <div className="card flex flex-wrap items-center justify-between gap-6 p-8 md:p-12">
            <div className="max-w-xl"><h2 className="h2 font-display">Need something specific?</h2></div>
            <div className="flex flex-wrap gap-3"><Link href="/quote" className="btn btn-primary">Open quotation builder</Link><Link href="/contact" className="btn">Contact me</Link></div>
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="section" aria-labelledby="faq">
          <div className="container-x max-w-3xl">
            {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />}
            <SectionHeading label="FAQ" title={<span id="faq">Pricing questions</span>} />
            <div className="divide-y divide-line border-y border-line">
              {faqs.map((f) => (
                <details key={f.id} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-xl [&::-webkit-details-marker]:hidden">
                    {f.question}<span className="text-accent transition-transform group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 text-muted">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
