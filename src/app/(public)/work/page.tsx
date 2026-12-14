import type { Metadata } from "next";
import { getCategories, getProjects } from "@/lib/data";
import { PageHeader } from "@/components/ui/PageHeader";
import { WorkFilter } from "@/components/portfolio/WorkFilter";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Selected Work",
  description: "Web applications, AI applications, business solutions and automation projects built by Ashraful Alam Omi.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const [projects, categories] = await Promise.all([getProjects(), getCategories()]);
  const published = projects.filter((p) => p.is_published);
  return (
    <>
      <PageHeader index="02" label="Selected work" title="Projects built to solve real problems."
        intro="Web applications, AI products and automation. Each one started with a problem, not a template." />
      <section className="section container-x">
        {published.length === 0
          ? <p className="card p-8 text-muted">Projects will appear here once they are published from the admin dashboard.</p>
          : <WorkFilter projects={published} categories={categories} />}
      </section>
    </>
  );
}
