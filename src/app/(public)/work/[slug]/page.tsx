import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Award } from "lucide-react";
import { getProject, getProjects } from "@/lib/data";
import { STATUS_LABEL, safeUrl, siteUrl } from "@/lib/utils/site";
import { GithubIcon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import { ProjectMedia } from "@/components/portfolio/ProjectCard";
import { Reveal } from "@/components/ui/Reveal";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getProjects()).filter((p) => p.is_published).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p || !p.is_published) return { title: "Project not found" };
  return {
    title: p.title, description: p.short_description, alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: p.title, description: p.short_description, images: p.cover_image_url ? [{ url: p.cover_image_url }] : undefined },
  };
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <Reveal><section className="border-t border-line py-10 md:py-14"><h2 className="eyebrow mb-5">{title}</h2>{children}</section></Reveal>;
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!p || !p.is_published) notFound();
  const live = safeUrl(p.live_url);
  const gh = safeUrl(p.github_url);
  const extras = (p.extra_links ?? []).map((l) => ({ ...l, url: safeUrl(l.url) })).filter((l) => l.url);
  const list = all.filter((x) => x.is_published);
  const idx = list.findIndex((x) => x.id === p.id);
  const next = list.length > 1 ? list[(idx + 1) % list.length] : null;
  const shots = p.project_images ?? [];

  const links = (
    <div className="flex flex-wrap gap-3">
      {live && <a href={live} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Live demo <ArrowUpRight size={16} aria-hidden /></a>}
      {gh && <a href={gh} target="_blank" rel="noopener noreferrer" className="btn"><GithubIcon width={16} height={16} />Source code</a>}
      {extras.map((l) => <a key={l.url} href={l.url!} target="_blank" rel="noopener noreferrer" className="btn">{l.label} <ArrowUpRight size={16} aria-hidden /></a>)}
    </div>
  );
  const meta = (
    <dl className="grid gap-4 text-sm">
      <div><dt className="eyebrow">Status</dt><dd className="mt-1">{STATUS_LABEL[p.status]}</dd></div>
      {p.project_categories?.name && <div><dt className="eyebrow">Category</dt><dd className="mt-1">{p.project_categories.name}</dd></div>}
      {p.technologies.length > 0 && <div><dt className="eyebrow">Stack</dt><dd className="mt-2 flex flex-wrap gap-1.5">{p.technologies.map((t) => <span key={t} className="chip">{t}</span>)}</dd></div>}
    </dl>
  );
  const jsonLd = {
    "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: p.short_description,
    url: `${siteUrl()}/work/${p.slug}`, author: { "@type": "Person", name: "Ashraful Alam Omi" },
    ...(p.cover_image_url ? { image: p.cover_image_url } : {}),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container-x pt-8">
        <Link href="/work" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg"><ArrowLeft size={15} aria-hidden />All projects</Link>
      </div>

      {p.layout_variant === "split" ? (
        <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_1.2fr] lg:py-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="eyebrow">{p.project_categories?.name ?? "Project"}</p>
            <h1 className="h1 font-display mt-3">{p.title}</h1>
            <p className="lead mt-5">{p.short_description}</p>
            {p.award && <p className="chip chip-accent mt-5"><Award size={13} aria-hidden />{p.award}</p>}
            <div className="mt-8">{links}</div>
            <div className="mt-10 border-t border-line pt-8">{meta}</div>
          </div>
          <div><ProjectMedia project={p} priority sizes="(min-width:1024px) 55vw, 100vw" /></div>
        </div>
      ) : (
        <div className="container-x py-10 lg:py-16">
          <p className="eyebrow">{p.project_categories?.name ?? "Project"}</p>
          <h1 className="h1 font-display mt-3 max-w-4xl">{p.title}</h1>
          <p className="lead mt-5">{p.short_description}</p>
          {p.award && <p className="chip chip-accent mt-5"><Award size={13} aria-hidden />{p.award}</p>}
          <div className="mt-8">{links}</div>
          <div className={`mt-12 ${p.layout_variant === "showcase" ? "" : "grid gap-8 lg:grid-cols-[2fr_1fr]"}`}>
            <div className={p.layout_variant === "showcase" ? "[&_.media-frame]:aspect-[21/9] [&_.media-frame]:rounded-2xl" : "[&_.media-frame]:rounded-2xl"}>
              <ProjectMedia project={p} priority sizes="(min-width:1024px) 70vw, 100vw" />
            </div>
            <div className={p.layout_variant === "showcase" ? "mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-3 [&>dl]:contents" : "card h-fit p-6"}>{meta}</div>
          </div>
        </div>
      )}

      <div className="container-x max-w-4xl pb-6">
        {p.full_description && <Block title="Overview"><RichText text={p.full_description} className="text-lg" /></Block>}
        {(p.problem || p.solution) && (
          <Block title="Problem & solution">
            <div className="grid gap-8 md:grid-cols-2">
              {p.problem && <div><h3 className="font-display mb-2 text-xl">The problem</h3><RichText text={p.problem} /></div>}
              {p.solution && <div><h3 className="font-display mb-2 text-xl">The solution</h3><RichText text={p.solution} /></div>}
            </div>
          </Block>
        )}
        {p.key_features.length > 0 && (
          <Block title="Key features">
            <ul className="grid gap-3 sm:grid-cols-2">{p.key_features.map((f) => <li key={f} className="card flex gap-3 p-4 text-sm"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />{f}</li>)}</ul>
          </Block>
        )}
        {shots.length > 0 && (
          <Block title="Screenshots">
            <div className="grid gap-4 sm:grid-cols-2">
              {shots.map((s) => (
                <figure key={s.id} className="overflow-hidden rounded-xl border border-line">
                  <div className="media-frame"><Image src={s.url} alt={s.alt || `${p.title} screenshot`} fill sizes="(min-width:1024px) 40vw, 100vw" loading="lazy" className="object-cover" /></div>
                  {s.caption && <figcaption className="p-3 text-xs text-muted">{s.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </Block>
        )}
        {p.challenges && <Block title="Development challenges"><RichText text={p.challenges} /></Block>}
        {p.case_study && <Block title="Case study"><RichText text={p.case_study} /></Block>}
      </div>

      {next && next.id !== p.id && (
        <div className="border-t border-line">
          <Link href={`/work/${next.slug}`} className="container-x group flex items-center justify-between gap-6 py-12">
            <div><p className="eyebrow">Next project</p><p className="h2 font-display mt-2 group-hover:text-accent">{next.title}</p></div>
            <ArrowRight size={28} className="shrink-0 transition-transform group-hover:translate-x-2" aria-hidden />
          </Link>
        </div>
      )}
    </article>
  );
}
