import Link from "next/link";
import { Check, X } from "lucide-react";
import type { Package } from "@/types/db";
import { formatBDT } from "@/lib/pricing/engine";

export function PackageCard({ pkg }: { pkg: Package }) {
  return (
    <article className={`card relative flex h-full flex-col p-6 md:p-7 ${pkg.is_recommended ? "!border-[var(--accent)]" : ""}`}>
      {pkg.is_recommended && <span className="chip chip-accent absolute -top-3 left-6 bg-bg">Recommended</span>}
      <h3 className="h3 font-display">{pkg.name}</h3>
      {pkg.audience && <p className="mt-1 line-clamp-1 text-sm text-muted">{pkg.audience}</p>}
      <p className="mt-6">
        {pkg.base_price == null ? <span className="font-display text-3xl">Custom quote</span> : (
          <>
            <span className="block text-xs text-muted">{pkg.price_prefix}</span>
            <span className="font-display text-4xl">{formatBDT(pkg.base_price)}</span>
            <span className="ml-2 text-xs text-muted">{pkg.billing === "monthly" ? "per month · recurring" : "one-time"}</span>
          </>
        )}
      </p>
      <ul className="mt-5 grid gap-2.5 border-t border-line pt-5 text-sm">
        {pkg.includes.slice(0, 4).map((i) => <li key={i} className="flex gap-2.5"><Check size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />{i}</li>)}
      </ul>
      {(pkg.includes.length > 4 || pkg.excludes.length > 0 || pkg.note) && (
        <details className="group mt-4 text-sm">
          <summary className="flex cursor-pointer list-none items-center gap-1 text-accent [&::-webkit-details-marker]:hidden">Full details<span className="transition-transform group-open:rotate-45" aria-hidden>+</span></summary>
          <ul className="mt-3 grid gap-2.5">
            {pkg.includes.slice(4).map((i) => <li key={i} className="flex gap-2.5"><Check size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />{i}</li>)}
            {pkg.excludes.map((i) => <li key={i} className="flex gap-2.5 text-muted"><X size={15} className="mt-0.5 shrink-0" aria-hidden /><span><span className="sr-only">Not included: </span>{i}</span></li>)}
          </ul>
          {pkg.note && <p className="mt-3 text-xs text-muted">{pkg.note}</p>}
        </details>
      )}
      <Link href={`/quote?package=${pkg.slug}`} className={`btn mt-auto ${pkg.is_recommended ? "btn-primary" : ""}`} style={{ marginTop: "1.75rem" }}>Customise &amp; get estimate</Link>
    </article>
  );
}
