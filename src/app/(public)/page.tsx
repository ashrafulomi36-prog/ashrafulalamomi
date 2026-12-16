import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { getAchievements, getCv, getHomepage, getProjects, getServices, getSettings, getSkills } from "@/lib/data";
import { brief } from "@/lib/ui";
import { DEFAULT_HOME } from "@/lib/defaults";
import { safeUrl } from "@/lib/utils/site";
import { CapStack } from "@/components/portfolio/CapStack";
import { MobileReel, WorkReel, type ReelProject } from "@/components/portfolio/WorkReel";
import { VelocityMarquee } from "@/components/ui/VelocityMarquee";
import { RoleTicker, Scramble } from "@/components/ui/Scramble";
import { STATUS_LABEL } from "@/lib/utils/site";
import { CountUp, Item, Magnetic, SplitHeading, Stagger } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { NamedIcon } from "@/components/ui/icons";

export const revalidate = 3600;

const AVAIL = { available: "bg-ok", limited: "bg-accent", unavailable: "bg-danger" } as const;

export default async function HomePage() {
  const [homeRow, projectsAll, achievements, services, cv, skills, settings] = await Promise.all([getHomepage(), getProjects(), getAchievements(), getServices(), getCv(), getSkills(), getSettings()]);
  const h = homeRow ?? DEFAULT_HOME;
  const ui = settings.home_ui, short = settings.appearance.short_copy !== false;
  const vis = (k: string) => h.section_visibility?.[k] !== false;
  const projects = projectsAll.filter((p) => p.is_published && p.is_featured).slice(0, 5);
  const picks = achievements.filter((a) => a.show_on_home).slice(0, 4);
  const homeServices = services.filter((s) => s.show_on_home);
  const skillNames = [...new Set(skills.map((s) => s.name))];
  const roles = ui.roles.length ? ui.roles : ["Software Developer", "AI & Automation Engineer", "Product Builder"];
  const stats = [
    { n: projectsAll.filter((p) => p.is_published).length, l: ui.stat_projects || "Projects", href: "/work" },
    { n: services.length, l: ui.stat_services || "Services", href: "/services" },
    { n: skillNames.length, l: ui.stat_skills || "Skills", href: "/about#skills" },
    { n: achievements.length, l: ui.stat_recognitions || "Recognitions", href: "/about#achievements" },
  ].filter((x) => x.n > 0);
  const reel: ReelProject[] = projects.map((p) => ({ slug: p.slug, title: p.title, description: brief(p.short_description, 60, short), category: p.project_categories?.name, status: STATUS_LABEL[p.status], tech: p.technologies, cover: p.cover_image_url, alt: p.cover_image_alt || p.title }));

  return (
    <>
      {/* HERO — the WebGL particle field forms the right-hand side */}
      <section className="relative flex min-h-[calc(100svh-4rem)] items-end overflow-hidden md:items-center">
        <div className="container-x relative w-full pb-20 pt-[34svh] md:py-24">
          <div className="max-w-[44rem]">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted">
              <span className={`live-dot h-2 w-2 rounded-full ${AVAIL[h.availability_status]}`} aria-hidden />
              {h.availability_label || (h.availability_status === "available" ? "Available for new projects" : h.availability_status === "limited" ? "Limited availability" : "Currently unavailable")}
            </p>
            {ui.show_roles && <div className="mt-7"><RoleTicker roles={roles} /></div>}
            <SplitHeading text={brief(h.hero_headline, 70, short)} className="h1-xl font-display mt-5" />
            <p className="lead mt-6 line-clamp-2">{brief(h.hero_subtext, 85, short)}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Magnetic><Link href={safeUrl(h.cta_primary_url) ?? "/work"} className="btn btn-primary">{h.cta_primary_label}<ArrowRight size={16} aria-hidden /></Link></Magnetic>
              <Magnetic><Link href={safeUrl(h.cta_secondary_url) ?? "/contact"} className="btn">{h.cta_secondary_label}</Link></Magnetic>
              {cv && <a href="/api/cv" className="btn" download><Download size={16} aria-hidden />{h.cta_cv_label}</a>}
            </div>
          </div>
          <div className="scroll-cue absolute bottom-6 left-5 md:left-8" aria-hidden><i />Scroll</div>
        </div>
      </section>

      {ui.show_marquee && skillNames.length > 0 && (
        <div className="relative overflow-hidden border-y border-line bg-[color-mix(in_srgb,var(--bg)_55%,transparent)] py-6 backdrop-blur-sm md:py-10" aria-label="Skills">
          <VelocityMarquee items={skillNames.slice(0, 10)} base={-0.9} />
          <VelocityMarquee items={skillNames.slice(10, 21).length ? skillNames.slice(10, 21) : skillNames.slice(0, 8)} base={0.9} outline />
        </div>
      )}

      {ui.show_stats && stats.length > 0 && (
        <section className="border-b border-line bg-[color-mix(in_srgb,var(--bg)_55%,transparent)] backdrop-blur-sm" aria-label="At a glance">
          <Stagger className="container-x grid grid-cols-2 divide-x divide-line md:grid-cols-4" gap={0.06}>
            {stats.map((x) => (
              <Item key={x.l} className="contents">
                <Link href={x.href} className="stat group block px-4 py-9 text-center transition-colors hover:bg-[var(--accent-soft)] md:py-14" aria-label={`${x.n} ${x.l} — open`}>
                  <p className="font-display text-5xl text-accent transition-transform duration-300 group-hover:scale-110 md:text-7xl"><CountUp to={x.n} /></p>
                  <p className="eyebrow mt-3 inline-flex items-center gap-1.5">{x.l}<ArrowRight size={13} className="-translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" aria-hidden /></p>
                </Link>
              </Item>
            ))}
          </Stagger>
        </section>
      )}

      {vis("capabilities") && h.capabilities.length > 0 && (
        <section className="section" aria-labelledby="cap">
          <div className="container-x">
            <SectionHeading index="01" label="Capabilities" title={<span id="cap"><Scramble text={ui.h_capabilities || "What I do best"} /></span>} />
            <CapStack items={h.capabilities.map((c) => ({ key: c.key, title: c.title, description: brief(c.description, 70, short), icon: c.icon, points: c.points }))} />
          </div>
        </section>
      )}

      {vis("projects") && (
        <section aria-labelledby="work" className="border-t border-line">
          <div className="container-x pt-16 md:pt-28">
            <SectionHeading index="02" label="Selected work" title={<span id="work"><Scramble text={ui.h_work || "Products I’ve built"} /></span>}
              action={<Link href="/work" className="link-arrow">All <ArrowRight size={15} aria-hidden /></Link>} />
          </div>
          {projects.length === 0 ? (
            <div className="container-x pb-20"><p className="card p-8 text-muted">Projects appear here once published in the admin.</p></div>
          ) : (
            <>
              <div className="hidden md:block"><WorkReel projects={reel} /></div>
              <div className="pb-14 md:hidden"><MobileReel projects={reel} /></div>
            </>
          )}
        </section>
      )}

      {vis("achievements") && picks.length > 0 && (
        <section className="section border-t border-line" aria-labelledby="ach">
          <div className="container-x">
            <SectionHeading index="03" label="Recognition" title={<span id="ach"><Scramble text={ui.h_achievements || "Selected achievements"} /></span>}
              action={<Link href="/about#achievements" className="link-arrow">All <ArrowRight size={15} aria-hidden /></Link>} />
            <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
              {picks.map((a) => (
                <Item key={a.id}>
                  <Link href="/about#achievements" className="card lift block h-full p-6">
                    <p className="outline-num text-6xl">{a.year || "—"}</p>
                    <h3 className="font-display mt-5 line-clamp-2 text-xl">{a.title}</h3>
                  </Link>
                </Item>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {vis("services") && homeServices.length > 0 && (
        <section className="section border-t border-line" aria-labelledby="svc">
          <div className="container-x">
            <SectionHeading index="04" label="Services" title={<span id="svc"><Scramble text={ui.h_services || "How I can help"} /></span>}
              action={<Link href="/services" className="link-arrow">All <ArrowRight size={15} aria-hidden /></Link>} />
            <ul className="overflow-hidden rounded-3xl border border-line bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-md">
              {homeServices.map((s, i) => (
                <li key={s.id} className="border-b border-line last:border-b-0">
                  <Link href={`/services#${s.slug}`} className="svc-row group grid items-center gap-3 px-5 py-6 md:grid-cols-[4rem_1.1fr_1.2fr_auto] md:gap-8 md:px-8 md:py-9">
                    <span className="outline-num hidden text-4xl md:block md:text-5xl">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex items-center gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-accent"><NamedIcon name={s.icon} /></span><span className="font-display text-2xl leading-tight transition-transform duration-500 group-hover:translate-x-2 md:text-3xl">{s.title}</span></span>
                    <span className="text-base text-fg/85 md:text-lg">{brief(s.tagline, 55, short)}</span>
                    <span className="flex items-center justify-between gap-4 md:justify-end">
                      {s.price_from != null && <span className="rounded-full bg-[var(--accent-soft)] px-4 py-2 text-sm font-semibold text-fg md:text-base"><span className="font-normal text-fg/70">From </span>৳{Math.round(Number(s.price_from)).toLocaleString("en-US")}</span>}
                      <span className="ml-auto grid h-12 w-12 place-items-center rounded-full border border-line-strong transition-all duration-300 group-hover:rotate-[-45deg] group-hover:border-accent group-hover:bg-accent group-hover:text-[var(--accent-fg)]"><ArrowRight size={18} aria-hidden /></span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {vis("cta") && (
        <section className="section relative overflow-hidden border-t border-line">
          <div className="container-x relative text-center">
            <h2 className="giant-cta font-display"><Scramble text={brief(h.final_cta_headline, 40, short)} /></h2>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Magnetic><Link href={safeUrl(h.final_cta_url) ?? "/quote"} className="btn btn-primary !min-h-14 !px-8 !text-base">{h.final_cta_label}<ArrowRight size={18} aria-hidden /></Link></Magnetic>
              <Magnetic><Link href="/pricing" className="btn !min-h-14 !px-8 !text-base">Pricing</Link></Magnetic>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
