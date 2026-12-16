"use client";
import { useMemo, useState } from "react";
import type { Project } from "@/types/db";
import { ProjectCard } from "./ProjectCard";

export function WorkFilter({ projects, categories }: { projects: Project[]; categories: { slug: string; name: string }[] }) {
  const [active, setActive] = useState("all");
  const present = useMemo(() => categories.filter((c) => projects.some((p) => p.project_categories?.slug === c.slug)), [categories, projects]);
  const shown = active === "all" ? projects : projects.filter((p) => p.project_categories?.slug === active);
  return (
    <>
      <h2 className="sr-only">Projects</h2>
      <div role="group" aria-label="Filter projects by category" className="-mx-1 mb-10 flex flex-wrap gap-2">
        {[{ slug: "all", name: "All" }, ...present].map((c) => (
          <button key={c.slug} type="button" onClick={() => setActive(c.slug)} aria-pressed={active === c.slug}
            className={`btn btn-sm ${active === c.slug ? "btn-primary" : ""}`}>{c.name}</button>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2" aria-live="polite">
        {shown.map((p, i) => <ProjectCard key={p.id} project={p} priority={i < 2} />)}
      </div>
      {shown.length === 0 && <p className="card p-8 text-muted">No projects in this category yet.</p>}
    </>
  );
}
