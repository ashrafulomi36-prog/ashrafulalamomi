import type { Metadata } from "next";
import { brief } from "@/lib/ui";
import Image from "next/image";
import Link from "next/link";
import { Download, FileText } from "lucide-react";
import { getAbout, getAchievements, getCv, getEducation, getSkills, getTestimonials, getSettings } from "@/lib/data";
import { safeUrl } from "@/lib/utils/site";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RichText } from "@/components/ui/RichText";
import { Reveal } from "@/components/ui/Reveal";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "About",
  description: "Ashraful Alam Omi — CSE undergraduate at East Delta University building full-stack products, AI systems and n8n automation. Education, achievements and expertise.",
  alternates: { canonical: "/about" },
};

const SKILL_ORDER = ["Programming", "Frontend", "Backend", "Database", "AI & Machine Learning", "Automation", "Deployment & Tools"];

export default async function AboutPage() {
  const [about, education, achievements, skills, cv, testimonials, settings] = await Promise.all([getAbout(), getEducation(), getAchievements(), getSkills(), getCv(), getTestimonials(), getSettings()]);
  const vis = (k: string) => about?.section_visibility?.[k] !== false;
  const grouped = SKILL_ORDER.map((c) => ({ c, items: skills.filter((s) => s.category === c) })).filter((g) => g.items.length > 0);
  const beyondUrl = safeUrl(about?.beyond_url);
  return (
    <>
      <PageHeader index="06" label="About" title={settings.pages.about_title || about?.headline || "Problems first. Then software."} intro={settings.pages.about_intro || undefined} />
      <section className="section container-x">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            {(() => { const bio = about?.biography ?? ""; const first = bio.split(/\n\s*\n/)[0] ?? ""; const short = brief(first, 260, settings.appearance.short_copy !== false); const more = bio.length > short.length + 5;
              return <><RichText text={short} className="text-lg" />{more && <details className="group mt-4"><summary className="inline-flex cursor-pointer list-none items-center gap-1 text-accent [&::-webkit-details-marker]:hidden">Read more<span className="transition-transform group-open:rotate-45" aria-hidden>+</span></summary><div className="mt-4"><RichText text={bio} className="text-base text-muted" /></div></details>}</>; })()}
          </Reveal>
          {about?.profile_image_url && (
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line"><Image src={about.profile_image_url} alt={about.profile_image_alt || "Ashraful Alam Omi"} fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover" priority /></div>
          )}
        </div>
      </section>

      {vis("education") && education.length > 0 && (
        <section className="section border-t border-line" aria-labelledby="edu">
          <div className="container-x">
            <SectionHeading label="Education" title={<span id="edu">Where I study</span>} />
            <ul className="divide-y divide-line border-y border-line">
              {education.map((e) => (
                <li key={e.id} className="grid gap-1 py-6 md:grid-cols-[10rem_1fr] md:gap-8">
                  <span className="text-sm text-accent">{e.period}</span>
                  <div><p className="font-display text-2xl">{e.degree}</p><p className="text-muted">{e.institution}</p></div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {vis("achievements") && achievements.length > 0 && (
        <section id="achievements" className="section scroll-mt-16 border-t border-line" aria-labelledby="ach">
          <div className="container-x">
            <SectionHeading label="Achievements" title={<span id="ach">Competitions, leadership & ventures</span>} />
            <ol className="relative ml-2 border-l border-line">
              {achievements.map((a) => (
                <Reveal as="li" key={a.id} className="relative pb-10 pl-8 last:pb-0">
                  <span className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full bg-accent" aria-hidden />
                  <p className="text-xs uppercase tracking-widest text-muted">{[a.year, a.category].filter(Boolean).join(" · ")}</p>
                  <h3 className="font-display mt-1 text-2xl">{a.title}</h3>
                  {a.organization && <p className="text-sm text-accent">{a.organization}</p>}
                  
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {vis("skills") && grouped.length > 0 && (
        <section id="skills" className="section scroll-mt-16 border-t border-line" aria-labelledby="skills-h">
          <div className="container-x">
            <SectionHeading label="Technical expertise" title={<span id="skills-h">What I work with</span>} />
            <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-[var(--line)] md:grid-cols-2">
              {grouped.map((g) => (
                <div key={g.c} className="bg-surface p-6">
                  <dt className="eyebrow">{g.c}</dt>
                  <dd className="mt-3 flex flex-wrap gap-2">{g.items.map((s) => <span key={s.id} className="chip !text-fg">{s.name}</span>)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {vis("research") && (about?.research_interests?.length ?? 0) > 0 && (
        <section className="section border-t border-line" aria-labelledby="res">
          <div className="container-x">
            <SectionHeading label="Research interests" title={<span id="res">Making AI more dependable</span>} />
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {about!.research_interests.map((r) => <li key={r.title} className="card p-5"><p className="font-display text-xl">{r.title}</p>{r.description && <p className="mt-1 line-clamp-2 text-sm text-fg/75">{brief(r.description, 70)}</p>}</li>)}
            </ul>
          </div>
        </section>
      )}

      {vis("beyond") && about?.beyond_title && (
        <section className="section border-t border-line" aria-labelledby="beyond">
          <div className="container-x grid gap-6 lg:grid-cols-[1fr_1.4fr]">
            <div><p className="eyebrow">Beyond development</p><h2 id="beyond" className="h2 font-display mt-3">{about.beyond_title}</h2></div>
            <div><p className="text-lg text-fg/80">{brief(about.beyond_body, 130, settings.appearance.short_copy !== false)}</p>{beyondUrl && <a className="link-arrow mt-5" href={beyondUrl} target="_blank" rel="noopener noreferrer">Visit ↗</a>}</div>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="section border-t border-line" aria-labelledby="testi">
          <div className="container-x">
            <SectionHeading label="Testimonials" title={<span id="testi">What clients say</span>} />
            <div className="grid gap-5 md:grid-cols-2">
              {testimonials.map((t) => (
                <figure key={t.id} className="card p-6">
                  <blockquote className="text-lg">“{t.body}”</blockquote>
                  <figcaption className="mt-4 flex items-center gap-3 text-sm">
                    {t.image_url && <Image src={t.image_url} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" />}
                    <span><span className="block font-medium">{t.client_name}</span><span className="text-muted">{t.designation}</span></span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {vis("cv") && (
        <section id="cv" className="section scroll-mt-16 border-t border-line" aria-labelledby="cvh">
          <div className="container-x">
            <div className="card flex flex-wrap items-center justify-between gap-6 p-8 md:p-10">
              <div className="flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--accent-soft)] text-accent"><FileText aria-hidden /></span>
                <div><h2 id="cvh" className="font-display text-2xl">Curriculum vitae</h2><p className="text-sm text-muted">{cv ? "Download my latest CV as a PDF — no sign-in needed." : "My CV will be available here shortly."}</p></div></div>
              <div className="flex flex-wrap gap-3">
                {cv && <a href="/api/cv" className="btn btn-primary" download><Download size={16} aria-hidden />Download CV</a>}
                <Link href="/contact" className="btn">Get in touch</Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
