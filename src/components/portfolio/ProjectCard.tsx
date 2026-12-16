import { brief } from "@/lib/ui";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Award } from "lucide-react";
import type { Project } from "@/types/db";
import { GithubIcon } from "@/components/ui/icons";
import { STATUS_LABEL, safeUrl } from "@/lib/utils/site";

export function ProjectMedia({ project, priority = false, sizes = "(min-width:1024px) 40vw, 100vw" }: { project: Project; priority?: boolean; sizes?: string }) {
  return (
    <div className="media-frame">
      {project.cover_image_url ? (
        <Image src={project.cover_image_url} alt={project.cover_image_alt || `${project.title} cover`} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div className="absolute inset-0 grid place-items-center" aria-hidden>
          <div className="grid-bg absolute inset-0" />
          <span className="font-display relative text-6xl text-accent/80">{project.title.slice(0, 1)}</span>
        </div>
      )}
    </div>
  );
}

export function ProjectCard({ project, priority = false }: { project: Project; priority?: boolean }) {
  const live = safeUrl(project.live_url);
  const gh = safeUrl(project.github_url);
  return (
    <article className="card hover-lift group flex h-full flex-col overflow-hidden">
      <Link href={`/work/${project.slug}`} tabIndex={-1} aria-hidden className="block">
        <ProjectMedia project={project} priority={priority} sizes="(min-width:1024px) 38vw, (min-width:640px) 50vw, 100vw" />
      </Link>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {project.project_categories?.name && <span className="chip">{project.project_categories.name}</span>}
          <span className={`chip ${project.status === "in_development" ? "chip-accent" : ""}`}>{STATUS_LABEL[project.status]}</span>
          {project.award && <span className="chip chip-accent"><Award size={12} aria-hidden />{project.award}</span>}
        </div>
        <h3 className="h3 font-display"><Link href={`/work/${project.slug}`} className="hover:text-accent">{project.title}</Link></h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{brief(project.short_description, 70)}</p>
        {project.technologies.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
            {project.technologies.slice(0, 3).map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5 text-sm">
          <Link href={`/work/${project.slug}`} className="link-arrow">View case study <ArrowUpRight size={15} aria-hidden /></Link>
          {live && <a href={live} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-fg">Live demo ↗</a>}
          {gh && <a href={gh} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-muted hover:text-fg"><GithubIcon width={14} height={14} />GitHub</a>}
        </div>
      </div>
    </article>
  );
}
