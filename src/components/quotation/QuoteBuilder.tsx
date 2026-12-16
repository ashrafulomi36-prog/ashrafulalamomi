"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from "lucide-react";
import type { Feature, Maintenance, Package, Rule } from "@/types/db";
import { calculateQuote, formatBDT, TIMELINE_OPTIONS, type QuoteBreakdown, type QuoteLine } from "@/lib/pricing/engine";

interface Props {
  packages: Package[]; features: Feature[]; maintenance: Maintenance[]; rules: Rule[];
  disclaimer: string; exclusions: string; notifyNote: string; turnstileSiteKey?: string;
}

const STEPS = ["Project type", "Features", "Requirements", "Project details", "Your details", "Your quotation"];
const GROUPS: { label: string; cats: Package["category"][] }[] = [
  { label: "Websites & web applications", cats: ["website"] },
  { label: "n8n business automation", cats: ["automation"] },
  { label: "AI integration", cats: ["ai"] },
  { label: "Something else", cats: ["custom", "other"] },
];
const BUDGETS = ["Under ৳15,000", "৳15,000 – ৳30,000", "৳30,000 – ৳60,000", "৳60,000 – ৳100,000", "Above ৳100,000", "Not sure yet"];

declare global { interface Window { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void } } }

export function QuoteBuilder(props: Props) {
  const { packages, features, maintenance, rules } = props;
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  const [pkgSlug, setPkgSlug] = useState<string>("");
  const [sel, setSel] = useState<Record<string, number>>({});
  const [maint, setMaint] = useState<string>("");
  const [custom, setCustom] = useState("");
  const [d, setD] = useState({ projectName: "", businessType: "", projectDescription: "", timeline: "", existingWebsite: "", referenceWebsites: "", budgetRange: "" });
  const [c, setC] = useState({ name: "", email: "", phone: "", company: "" });
  const [hp, setHp] = useState("");
  const [err, setErr] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ reference: string; total: number; monthly: number | null; manual: boolean } | null>(null);
  const [token, setToken] = useState("");
  const topRef = useRef<HTMLDivElement>(null);
  const tsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const p = params.get("package");
    if (p && packages.some((x) => x.slug === p)) { setPkgSlug(p); setStep(1); }
  }, [params, packages]);

  const pkg = packages.find((p) => p.slug === pkgSlug);
  const available = useMemo(() => (pkg ? features.filter((f) => f.applies_to.includes(pkg.category)) : []), [features, pkg]);
  const groups = useMemo(() => {
    const m = new Map<string, Feature[]>();
    available.forEach((f) => m.set(f.group_name, [...(m.get(f.group_name) ?? []), f]));
    return [...m.entries()];
  }, [available]);

  const quote: QuoteBreakdown | null = useMemo(() => {
    if (!pkg) return null;
    try {
      return calculateQuote(
        { packages: packages.map((p) => ({ slug: p.slug, name: p.name, category: p.category, base_price: p.base_price == null ? null : Number(p.base_price) })),
          features: features.map((f) => ({ ...f, price: f.price == null ? null : Number(f.price) })),
          rules: rules.map((r) => ({ ...r, value: Number(r.value) })),
          maintenance: maintenance.map((m) => ({ slug: m.slug, name: m.name, price: Number(m.price) })) },
        { packageSlug: pkg.slug, features: sel, timeline: d.timeline, maintenanceSlug: maint || null, customRequirements: custom },
      );
    } catch { return null; }
  }, [pkg, packages, features, rules, maintenance, sel, d.timeline, maint, custom]);

  // optional Cloudflare Turnstile
  useEffect(() => {
    if (step !== 5 || !props.turnstileSiteKey || !tsRef.current || done) return;
    const render = () => window.turnstile && tsRef.current && !tsRef.current.hasChildNodes() && window.turnstile.render(tsRef.current, { sitekey: props.turnstileSiteKey, callback: (t: string) => setToken(t) });
    if (window.turnstile) render();
    else {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true; s.onload = render;
      document.head.appendChild(s);
    }
  }, [step, props.turnstileSiteKey, done]);

  function go(n: number) { setErr(""); setStep(n); setTimeout(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 0); }
  function choose(slug: string) {
    if (slug !== pkgSlug) { setSel({}); }
    setPkgSlug(slug);
  }
  function setQty(f: Feature, qty: number) {
    setSel((s) => { const n = { ...s }; const q = Math.max(0, Math.min(f.max_quantity, qty)); if (q === 0) delete n[f.key]; else n[f.key] = q; return n; });
  }

  function validate(from: number): string {
    if (from === 0 && !pkg) return "Please choose a project type to continue.";
    if (from === 3) {
      if (!d.businessType.trim()) return "Please tell me your business type.";
      if (d.projectDescription.trim().length < 10) return "Please add a short project description (at least a few words).";
      if (!d.timeline) return "Please choose your expected delivery timeline.";
    }
    if (from === 4) {
      if (c.name.trim().length < 2) return "Please enter your name.";
      if (!/^\S+@\S+\.\S+$/.test(c.email.trim())) return "Please enter a valid email address.";
      if (!/^[+\d][\d\s\-()+]{5,}$/.test(c.phone.trim())) return "Please enter a valid phone / WhatsApp number.";
    }
    return "";
  }
  function next() { const e = validate(step); if (e) return setErr(e); go(step + 1); }

  async function submit() {
    if (!pkg) return;
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/quotation", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageSlug: pkg.slug, features: sel, maintenanceSlug: maint || null, customRequirements: custom, ...d, name: c.name, email: c.email, phone: c.phone, company: c.company, website: hp, turnstileToken: token }),
      });
      const j = await res.json();
      if (!res.ok) { setErr(j.error ?? "Could not submit your quotation."); window.turnstile?.reset(); setToken(""); }
      else setDone({ reference: j.reference, total: j.total, monthly: j.monthly, manual: j.manual });
    } catch { setErr("Network error. Please check your connection and try again."); }
    finally { setBusy(false); }
  }

  if (done) {
    return (
      <div ref={topRef} className="card mx-auto max-w-2xl p-8 text-center md:p-12" role="status">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--accent-soft)] text-accent"><Check size={26} aria-hidden /></span>
        <h2 className="h2 font-display mt-6">Quotation submitted</h2>
        <p className="lead mx-auto mt-3">Thank you, {c.name.split(" ")[0]}. {props.notifyNote}</p>
        <div className="mt-8 rounded-xl border border-line bg-bg2 p-5">
          <p className="eyebrow">Your reference</p>
          <p className="font-display mt-1 text-3xl tracking-wide text-accent">{done.reference}</p>
        </div>
        <p className="mt-6 text-muted">Estimated one-time total: <strong className="text-fg">{formatBDT(done.total)}</strong>{done.manual && " + items requiring manual assessment"}{done.monthly != null && <> · Monthly: <strong className="text-fg">{formatBDT(done.monthly)}</strong></>}</p>
        <p className="mt-2 text-xs text-muted">{props.disclaimer}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/" className="btn btn-primary">Back to home</Link><Link href="/work" className="btn">View my work</Link></div>
      </div>
    );
  }

  const summary = quote && (
    <aside className="card self-start p-5 lg:sticky lg:top-24" aria-label="Live estimate">
      <p className="eyebrow">Live estimate</p>
      <Lines lines={quote.lines} />
      <div className="mt-4 border-t border-line pt-4" aria-live="polite">
        <div className="flex items-baseline justify-between"><span className="text-sm text-muted">Estimated total</span><span className="font-display text-3xl">{formatBDT(quote.oneTimeTotal)}</span></div>
        {quote.requiresManualReview && <p className="mt-1 text-xs text-accent">+ Requires manual assessment: {quote.manualReasons.join(", ")}</p>}
        {quote.monthly && <p className="mt-2 flex justify-between text-sm"><span className="text-muted">Monthly (separate)</span><span>{formatBDT(quote.monthly.price)}/mo</span></p>}
      </div>
      <p className="mt-4 text-xs text-muted">{props.disclaimer}</p>
    </aside>
  );

  return (
    <div ref={topRef} className="scroll-mt-24">
      <nav aria-label="Quotation progress" className="mb-8">
        <div className="md:hidden">
          <p className="flex items-baseline justify-between text-sm"><span className="font-medium text-accent">{STEPS[step]}</span><span className="text-xs text-muted">Step {step + 1} of {STEPS.length}</span></p>
          <div className="mt-3 flex gap-1.5" aria-hidden>{STEPS.map((s, i) => <span key={s} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-accent" : "bg-[var(--line-strong)]"}`} />)}</div>
        </div>
        <ol className="hidden flex-wrap gap-2 text-xs md:flex">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button type="button" disabled={i > step} onClick={() => i < step && go(i)} aria-current={i === step ? "step" : undefined}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 ${i === step ? "border-accent text-accent" : i < step ? "border-line text-fg hover:border-fg" : "border-line text-muted"}`}>
                <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${i < step ? "bg-accent text-[var(--accent-fg)]" : "border border-current"}`}>{i < step ? <Check size={11} aria-hidden /> : i + 1}</span>{s}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className={`grid gap-8 ${step >= 1 && step <= 4 && quote ? "lg:grid-cols-[1fr_22rem]" : ""}`}>
        <div>
          {step === 0 && (
            <div className="grid gap-8">
              {GROUPS.map((g) => {
                const list = packages.filter((p) => g.cats.includes(p.category));
                if (!list.length) return null;
                return (
                  <fieldset key={g.label}>
                    <legend className="eyebrow mb-3">{g.label}</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {list.map((p) => (
                        <label key={p.slug} className={`card cursor-pointer p-4 transition-colors has-[:checked]:!border-[var(--accent)] has-[:checked]:bg-[var(--accent-soft)] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--accent)]`}>
                          <input type="radio" name="pkg" value={p.slug} checked={pkgSlug === p.slug} onChange={() => choose(p.slug)} className="sr-only" />
                          <span className="flex items-start justify-between gap-3"><span className="font-display text-lg">{p.name}</span>{p.is_recommended && <span className="chip chip-accent">Popular</span>}</span>
                          <span className="mt-1 block text-sm text-muted">{p.description}</span>
                          <span className="mt-3 block text-sm">{p.base_price == null ? <span className="text-muted">Requires manual assessment</span> : <><span className="text-muted">From </span>{formatBDT(p.base_price)}</>}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
            </div>
          )}

          {step === 1 && pkg && (
            <div className="grid gap-8">
              <div><h2 className="h3 font-display">Choose the features you need</h2><p className="mt-1 text-sm text-muted">Starting add-on prices for <strong className="text-fg">{pkg.name}</strong>. Anything already included is never charged twice.</p></div>
              {groups.length === 0 && <p className="card p-5 text-muted">No add-on options for this project type. Describe what you need in the next step and I’ll assess it manually.</p>}
              {groups.map(([name, list]) => (
                <fieldset key={name} className="grid gap-2">
                  <legend className="eyebrow mb-2">{name}</legend>
                  {list.map((f) => {
                    const included = f.included_in.includes(pkg.slug);
                    const qty = included ? 1 : sel[f.key] ?? 0;
                    const stepper = f.max_quantity > 1;
                    return (
                      <div key={f.key} className={`card flex flex-wrap items-center justify-between gap-3 p-4 ${qty > 0 && !included ? "!border-[var(--accent)]" : ""}`}>
                        <label className={`flex min-w-0 flex-1 gap-3 ${stepper || included ? "" : "cursor-pointer"}`}>
                          {!stepper && <input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--accent)]" checked={qty > 0} disabled={included} onChange={(e) => setQty(f, e.target.checked ? 1 : 0)} />}
                          <span className="min-w-0"><span className="block font-medium">{f.label}</span>{f.description && <span className="block text-xs text-muted">{f.description}</span>}</span>
                        </label>
                        <div className="flex items-center gap-4">
                          {stepper && !included && (
                            <div className="flex items-center gap-1" role="group" aria-label={`${f.label} quantity`}>
                              <button type="button" className="btn btn-sm !px-2" aria-label={`Decrease ${f.label}`} onClick={() => setQty(f, qty - 1)}><Minus size={14} aria-hidden /></button>
                              <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
                              <button type="button" className="btn btn-sm !px-2" aria-label={`Increase ${f.label}`} onClick={() => setQty(f, qty + 1)}><Plus size={14} aria-hidden /></button>
                            </div>
                          )}
                          <span className="min-w-24 text-right text-sm">
                            {included ? <span className="chip chip-accent">Included</span> : f.pricing_mode === "manual" || f.price == null ? <span className="text-xs text-muted">Manual assessment</span> : <>{f.is_starting_price && <span className="text-xs text-muted">from </span>}{formatBDT(f.price)}{f.pricing_mode === "per_unit" && <span className="text-xs text-muted"> / {f.unit_label || "each"}</span>}</>}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </fieldset>
              ))}
              {maintenance.length > 0 && (
                <fieldset className="grid gap-2">
                  <legend className="eyebrow mb-2">Optional monthly maintenance (billed separately)</legend>
                  <label className="card flex cursor-pointer items-center gap-3 p-4 has-[:checked]:!border-[var(--accent)]"><input type="radio" name="maint" className="accent-[var(--accent)]" checked={maint === ""} onChange={() => setMaint("")} /><span>No maintenance plan</span></label>
                  {maintenance.map((m) => (
                    <label key={m.slug} className="card flex cursor-pointer items-center justify-between gap-3 p-4 has-[:checked]:!border-[var(--accent)]">
                      <span className="flex items-center gap-3"><input type="radio" name="maint" className="accent-[var(--accent)]" checked={maint === m.slug} onChange={() => setMaint(m.slug)} /><span><span className="font-medium">{m.name}</span><span className="block text-xs text-muted">{m.description}</span></span></span>
                      <span className="text-sm">{formatBDT(m.price)}<span className="text-xs text-muted">/month</span></span>
                    </label>
                  ))}
                </fieldset>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="field">
              <label htmlFor="custom" className="h3 font-display">Additional requirements</label>
              <p className="hint">Describe any additional features or specific requirements you have.</p>
              <textarea id="custom" className="textarea !min-h-48" maxLength={5000} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Tell me what you want to achieve, even if you don't see that feature listed above." />
              <p className="hint">Custom requirements are marked “Requires manual assessment” and are never given a made-up price. {custom.length}/5000</p>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Project name (optional)" value={d.projectName} onChange={(v) => setD({ ...d, projectName: v })} max={150} />
              <Field label="Business type" required value={d.businessType} onChange={(v) => setD({ ...d, businessType: v })} max={120} placeholder="e.g. dental clinic, retail shop, startup" />
              <div className="field sm:col-span-2"><label className="label" htmlFor="pd">Short project description <span className="text-accent">*</span></label><textarea id="pd" className="textarea" maxLength={3000} value={d.projectDescription} onChange={(e) => setD({ ...d, projectDescription: e.target.value })} /></div>
              <div className="field"><label className="label" htmlFor="tl">Expected delivery timeline <span className="text-accent">*</span></label>
                <select id="tl" className="select" value={d.timeline} onChange={(e) => setD({ ...d, timeline: e.target.value })}><option value="">Select…</option>{TIMELINE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
              <div className="field"><label className="label" htmlFor="bg">Budget range (optional)</label>
                <select id="bg" className="select" value={d.budgetRange} onChange={(e) => setD({ ...d, budgetRange: e.target.value })}><option value="">Prefer not to say</option>{BUDGETS.map((b) => <option key={b}>{b}</option>)}</select></div>
              <Field label="Existing website (optional)" value={d.existingWebsite} onChange={(v) => setD({ ...d, existingWebsite: v })} max={300} placeholder="https://" />
              <Field label="Reference websites (optional)" value={d.referenceWebsites} onChange={(v) => setD({ ...d, referenceWebsites: v })} max={1000} placeholder="Sites you like" />
            </div>
          )}

          {step === 4 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" required value={c.name} onChange={(v) => setC({ ...c, name: v })} max={100} autoComplete="name" />
              <Field label="Email" required type="email" value={c.email} onChange={(v) => setC({ ...c, email: v })} max={200} autoComplete="email" />
              <Field label="Phone / WhatsApp" required type="tel" value={c.phone} onChange={(v) => setC({ ...c, phone: v })} max={40} autoComplete="tel" placeholder="+880…" />
              <Field label="Company name (optional)" value={c.company} onChange={(v) => setC({ ...c, company: v })} max={150} autoComplete="organization" />
              <p className="hint sm:col-span-2">Your details are stored securely and are only visible to me. No account is needed.</p>
            </div>
          )}

          {step === 5 && quote && pkg && (
            <div className="grid gap-6">
              <div><h2 className="h3 font-display">Review your quotation</h2><p className="mt-1 text-sm text-muted">Go back to any step to change your selections — the estimate updates instantly.</p></div>
              <div className="card p-5 md:p-7">
                <Lines lines={quote.lines} large />
                <div className="mt-5 grid gap-1.5 border-t border-line pt-5 text-sm">
                  <Row l="Base package" v={formatBDT(quote.lines.filter((x) => x.kind === "base").reduce((a, x) => a + (x.total ?? 0), 0))} />
                  <Row l="Additional features" v={formatBDT(quote.lines.filter((x) => x.kind === "addon").reduce((a, x) => a + (x.total ?? 0), 0))} />
                  {quote.lines.some((x) => x.kind === "adjustment") && <Row l="Complexity adjustments" v={formatBDT(quote.lines.filter((x) => x.kind === "adjustment").reduce((a, x) => a + (x.total ?? 0), 0))} />}
                  <Row l="Custom requirements" v={custom.trim() ? "Requires manual assessment" : "None"} />
                  <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4"><span>Estimated total (one-time)</span><span className="font-display text-4xl text-accent" aria-live="polite">{formatBDT(quote.oneTimeTotal)}</span></div>
                  {quote.requiresManualReview && <p className="text-xs text-accent">Plus: {quote.manualReasons.join(", ")} — requires manual assessment.</p>}
                  {quote.monthly && <Row l={`${quote.monthly.name} (recurring)`} v={`${formatBDT(quote.monthly.price)} / month`} />}
                </div>
              </div>
              <p className="rounded-xl border border-line p-4 text-xs text-muted">{props.disclaimer} {props.exclusions}</p>
              <div className="honeypot" aria-hidden><label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label></div>
              {props.turnstileSiteKey && <div ref={tsRef} />}
            </div>
          )}

          {err && <p role="alert" className="error-text mt-5">{err}</p>}
          <div className="mt-8 flex items-center justify-between gap-3">
            <button type="button" className="btn" onClick={() => go(step - 1)} disabled={step === 0 || busy} style={{ visibility: step === 0 ? "hidden" : "visible" }}><ArrowLeft size={16} aria-hidden />Back</button>
            {step < 5 ? <button type="button" className="btn btn-primary" onClick={next}>Continue<ArrowRight size={16} aria-hidden /></button>
              : <button type="button" className="btn btn-primary" onClick={submit} disabled={busy}>{busy ? "Submitting…" : "Submit quotation request"}</button>}
          </div>
        </div>
        {step >= 1 && step <= 4 && summary}
      </div>
    </div>
  );
}

function Row({ l, v }: { l: string; v: string }) { return <div className="flex justify-between gap-4"><span className="text-muted">{l}</span><span>{v}</span></div>; }

function Lines({ lines, large }: { lines: QuoteLine[]; large?: boolean }) {
  return (
    <ul className={`mt-3 grid gap-2 ${large ? "text-base" : "text-sm"}`}>
      {lines.filter((l) => l.kind !== "maintenance").map((l, i) => (
        <li key={i} className="flex justify-between gap-4">
          <span className={l.kind === "included" ? "text-muted" : ""}>{l.label}{l.kind === "included" && <span className="ml-2 text-xs text-accent">included</span>}</span>
          <span className="shrink-0 tabular-nums">{l.kind === "manual" ? <span className="text-xs text-muted">Manual</span> : l.kind === "included" ? "—" : formatBDT(l.total)}</span>
        </li>
      ))}
    </ul>
  );
}

function Field({ label, value, onChange, required, type = "text", max, placeholder, autoComplete }: { label: string; value: string; onChange: (v: string) => void; required?: boolean; type?: string; max?: number; placeholder?: string; autoComplete?: string }) {
  const id = label.replace(/\W+/g, "-").toLowerCase();
  return (
    <div className="field">
      <label className="label" htmlFor={id}>{label}{required && <span className="text-accent"> *</span>}</label>
      <input id={id} className="input" type={type} value={value} maxLength={max} placeholder={placeholder} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
