import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { getAchievements, getCv, getHomepage, getProjects, getServices } from "@/lib/data";
import { DEFAULT_HOME } from "@/lib/defaults";
import { safeUrl } from "@/lib/utils/site";
import { HeroGraphic } from "@/components/portfolio/HeroGraphic";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { NamedIcon } from "@/components/ui/icons";

export const revalidate = 3600;

const AVAIL = { available: "bg-ok", limited: "bg-accent", unavailable: "bg-danger" } as const;

export default async function HomePage() {
  const [homeRow, projectsAll, achievements, services, cv] = await Promise.all([getHomepage(), getProjects(), getAchievements(), getServices(), getCv()]);
  const h = homeRow ?? DEFAULT_HOME;
  const vis = (k: string) => h.section_visibility?.[k] !== false;
  const projects = projectsAll.filter((p) => p.is_published && p.is_featured).slice(0, 4);
  const picks = achievements.filter((a) => a.show_on_home).slice(0, 4);
  const homeServices = services.filter((s) => s.show_on_home);

  return (
    <>
      {/* HERO — server-rendered; no JS needed for first paint */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="grid-bg absolute inset-0" aria-hidden />
        <div className="glow -left-32 top-0 h-[34rem] w-[34rem]" aria-hidden />
        <div className="container-x relative grid gap-12 pb-16 pt-14 md:pb-24 md:pt-24 lg:grid-cols-[1.45fr_1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted">
              <span className={`live-dot h-2 w-2 rounded-full ${AVAIL[h.availability_status]}`} aria-hidden />
              {h.availability_label || (h.availability_status === "available" ? "Available for new projects" : h.availability_status === "limited" ? "Limited availability" : "Currently unavailable")}
            </p>
            <p className="eyebrow mt-8">Ashraful Alam Omi</p>
            <h1 className="h1 font-display mt-4">{h.hero_headline}</h1>
            <p className="lead mt-6">{h.hero_subtext}</p>
            {h.hero_eyebrow && <p className="mt-5 text-sm text-muted">{h.hero_eyebrow}</p>}
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={safeUrl(h.cta_primary_url) ?? "/work"} className="btn btn-primary">{h.cta_primary_label}<ArrowRight size={16} aria-hidden /></Link>
              <Link href={safeUrl(h.cta_secondary_url) ?? "/contact"} className="btn">{h.cta_secondary_label}</Link>
              {cv && <a href="/api/cv" className="btn" download><Download size={16} aria-hidden />{h.cta_cv_label}</a>}
            </div>
          </div>
          <div className="hidden lg:block"><HeroGraphic /></div>
        </div>
      </section>

      {h.intro && (
        <section className="container-x py-14 md:py-20">
          <Reveal><p className="font-display max-w-4xl text-2xl leading-snug text-fg md:text-3xl">{h.intro}</p></Reveal>
        </section>
      )}

      {vis("capabilities") && h.capabilities.length > 0 && (
        <section className="section border-t border-line pt-14 md:pt-20" aria-labelledby="cap">
          <div className="container-x">
            <SectionHeading index="01" label="Capabilities" title={<span id="cap">What I do best</span>} />
            <div className="grid gap-5 md:grid-cols-3">
              {h.capabilities.map((c, i) => (
                <Reveal key={c.key} delay={i * 0.08}>
                  <div className="card h-full p-6 md:p-7">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--accent-soft)] text-accent"><NamedIcon name={c.icon} /></span>
                    <h3 className="h3 font-display mt-6">{c.title}</h3>
                    <p className="mt-3 text-sm text-muted">{c.description}</p>
                    <ul className="mt-5 grid gap-2 border-t border-line pt-5 text-sm">
                      {c.points.map((p) => <li key={p} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />{p}</li>)}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {vis("projects") && (
        <section className="section border-t border-line" aria-labelledby="work">
          <div className="container-x">
            <SectionHeading index="02" label="Selected work" title={<span id="work">Products I’ve built</span>}
              action={<Link href="/work" className="link-arrow">All projects <ArrowRight size={15} aria-hidden /></Link>} />
            {projects.length === 0 ? (
              <p className="card p-8 text-muted">Featured projects will appear here once they are published from the admin dashboard.</p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {projects.map((p, i) => <Reveal key={p.id} delay={(i % 2) * 0.08}><ProjectCard project={p} priority={i < 2} /></Reveal>)}
              </div>
            )}
          </div>
        </section>
      )}

      {vis("achievements") && picks.length > 0 && (
        <section className="section border-t border-line" aria-labelledby="ach">
          <div className="container-x">
            <SectionHeading index="03" label="Recognition" title={<span id="ach">Selected achievements</span>}
              action={<Link href="/about#achievements" className="link-arrow">Full timeline <ArrowRight size={15} aria-hidden /></Link>} />
            <ul className="divide-y divide-line border-y border-line">
              {picks.map((a) => (
                <li key={a.id} className="grid gap-1 py-5 md:grid-cols-[8rem_1fr_1.2fr] md:gap-8">
                  <span className="text-sm text-accent">{a.year || "—"}</span>
                  <span className="font-display text-xl">{a.title}</span>
                  <span className="text-sm text-muted">{a.organization}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {vis("services") && homeServices.length > 0 && (
        <section className="section border-t border-line" aria-labelledby="svc">
          <div className="container-x">
            <SectionHeading index="04" label="Services" title={<span id="svc">How I can help your business</span>}
              action={<Link href="/services" className="link-arrow">All services <ArrowRight size={15} aria-hidden /></Link>} />
            <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-[var(--line)] sm:grid-cols-2">
              {homeServices.map((s) => (
                <Link key={s.id} href={`/services#${s.slug}`} className="group flex flex-col gap-3 bg-surface p-6 transition-colors hover:bg-surface2 md:p-8">
                  <div className="flex items-center justify-between"><NamedIcon name={s.icon} className="text-accent" /><ArrowRight size={18} className="text-muted transition-transform group-hover:translate-x-1" aria-hidden /></div>
                  <h3 className="h3 font-display">{s.title}</h3>
                  <p className="text-sm text-muted">{s.tagline}</p>
                  {s.price_label && <p className="mt-auto pt-3 text-xs text-muted">{s.price_label}{s.price_from != null && <span className="text-fg"> ৳{Math.round(Number(s.price_from)).toLocaleString("en-US")}</span>}</p>}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {vis("cta") && (
        <section className="section border-t border-line">
          <div className="container-x">
            <div className="card relative overflow-hidden p-8 md:p-14">
              <div className="glow -right-24 -top-24 h-96 w-96" aria-hidden />
              <h2 className="h2 font-display relative max-w-3xl">{h.final_cta_headline}</h2>
              <p className="lead relative mt-4">{h.final_cta_text}</p>
              <div className="relative mt-8 flex flex-wrap gap-3">
                <Link href={safeUrl(h.final_cta_url) ?? "/quote"} className="btn btn-primary">{h.final_cta_label}<ArrowRight size={16} aria-hidden /></Link>
                <Link href="/pricing" className="btn">See pricing</Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
