import type { Metadata } from "next";
import { Suspense } from "react";
import { getPricing, getSettings } from "@/lib/data";
import { PageHeader } from "@/components/ui/PageHeader";
import { QuoteBuilder } from "@/components/quotation/QuoteBuilder";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Quotation Builder",
  description: "Build an instant, itemised project estimate in BDT. Choose exactly the features you need — no login required.",
  alternates: { canonical: "/quote" },
};

export default async function QuotePage() {
  const [{ packages, features, maintenance, rules }, settings] = await Promise.all([getPricing(), getSettings()]);
  const { quote } = settings;
  const quotable = packages.filter((p) => p.show_in_quote);
  return (
    <>
      <PageHeader index="05" label="Quotation builder" title={settings.pages.quote_title || "Instant estimate."} intro={settings.pages.quote_intro || "Pick features, watch the price update."} />
      <section className="section container-x">
        {quotable.length === 0
          ? <p className="card p-8 text-muted">The quotation builder is not available right now. Please <a className="link-arrow" href="/contact">contact me</a> directly.</p>
          : (
            <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-surface2" />}>
              <QuoteBuilder packages={quotable} features={features} maintenance={maintenance} rules={rules}
                disclaimer={quote.disclaimer} exclusions={quote.exclusions} notifyNote={quote.notify_note}
                turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined} />
            </Suspense>
          )}
      </section>
    </>
  );
}
