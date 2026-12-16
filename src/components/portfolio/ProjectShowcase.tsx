import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/db";
import { STATUS_LABEL } from "@/lib/utils/site";

const HUES = [28, 215, 150, 330, 260, 190];

/** Image-first project tile. Title always visible; the description and tags expand on hover/focus (always shown on touch). */
export function ProjectShowcase({ project, index = 0, priority = false }: { project: Project; index?: number; priority?: boolean }) {
  const hue = HUES[index % HUES.length];
  return (
    <Link href={`/work/${project.slug}`} className="showcase group" aria-label={`${project.title} — view case study`}>
      <div className="sc-bg">
        {project.cover_image_url ? (
          <Image src={project.cover_image_url} alt="" fill sizes="(min-width:768px) 45vw, 100vw" priority={priority} className="object-cover" />
        ) : (
          <div className="absolute inset-0" style={{ background: `radial-gradient(120% 90% at 20% 10%, hsl(${hue} 70% 55% / .55), transparent 60%), radial-gradient(90% 90% at 90% 90%, hsl(${(hue + 60) % 360} 70% 50% / .35), transparent 60%), var(--surface-2)` }}>
            <div className="grid-bg absolute inset-0" />
            <span className="font-display absolute right-6 top-2 text-[9rem] leading-none text-fg/10">{String(index + 1).padStart(2, "0")}</span>
          </div>
        )}
      </div>
      <div className="sc-shade" />
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
        <div className="mb-3 flex flex-wrap gap-2">
          {project.project_categories?.name && <span className="chip bg-bg/60 backdrop-blur">{project.project_categories.name}</span>}
          <span className={`chip bg-bg/60 backdrop-blur ${project.status === "in_development" ? "chip-accent" : ""}`}>{STATUS_LABEL[project.status]}</span>
        </div>
        <div className="flex items-end justify-between gap-4">
          <h3 className="font-display text-2xl md:text-3xl">{project.title}</h3>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line-strong bg-bg/60 backdrop-blur transition-all group-hover:rotate-45 group-hover:bg-accent group-hover:text-[var(--accent-fg)]"><ArrowUpRight size={18} aria-hidden /></span>
        </div>
        <div className="sc-more"><div>
          <p className="line-clamp-2 pt-3 text-sm text-muted">{project.short_description}</p>
          {project.technologies.length > 0 && <p className="pt-2 text-xs text-accent">{project.technologies.slice(0, 4).join("  ·  ")}</p>}
        </div></div>
      </div>
    </Link>
  );
}
