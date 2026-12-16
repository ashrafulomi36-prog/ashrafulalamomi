import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/data";
import { siteUrl } from "@/lib/utils/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const projects = (await getProjects()).filter((p) => p.is_published);
  const pages = ["", "/work", "/services", "/pricing", "/quote", "/about", "/contact"];
  return [
    ...pages.map((p) => ({ url: base + p, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8 })),
    ...projects.map((p) => ({ url: `${base}/work/${p.slug}`, lastModified: p.updated_at ? new Date(p.updated_at) : undefined, priority: 0.7 })),
  ];
}
