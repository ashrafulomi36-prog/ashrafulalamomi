import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  About, Achievement, Category, ContactSettings, CvDoc, Education, Faq, Feature, FooterSettings, GeneralSettings,
  AppearanceSettings, HomeUiSettings, LabelSettings, PageSettings, Homepage, Maintenance, NavSettings, Package, Project, QuoteSettings, Rule, Service, Skill, Testimonial,
} from "@/types/db";

export const CONTENT_TAG = "content";
const opts = { tags: [CONTENT_TAG], revalidate: 3600 };

/** Run a public read; on any failure return the fallback so pages never crash (e.g. before Supabase is configured). */
async function safe<T>(fn: (db: NonNullable<ReturnType<typeof createPublicClient>>) => PromiseLike<{ data: unknown; error: unknown }>, fallback: T): Promise<T> {
  const db = createPublicClient();
  if (!db) throw new Error("Supabase is not configured"); // never cache the unconfigured state
  try {
    const { data, error } = await fn(db);
    if (error) {
      const e = error as { code?: string; message?: string };
      console.error(`[public read] ${e.code ?? ""} ${e.message ?? ""}`.trim(), e.code === "42501" ? "— table grants missing: run supabase/setup.sql (section 004_grants)" : "");
      throw new Error("query failed");
    }
    return (data ?? fallback) as T;
  } catch {
    throw new Error("public read failed"); // thrown results are never cached
  }
}

/** Cache with tag + hourly revalidation; on failure serve the fallback WITHOUT caching it. */
function cachedFn<A extends unknown[], R>(fn: (...a: A) => Promise<R>, keys: string[], _o: typeof opts, fallback: R) {
  const inner = unstable_cache(fn, keys, opts);
  return async (...a: A): Promise<R> => {
    try { return await inner(...a); } catch { return fallback; }
  };
}

const DEFAULT_GENERAL: GeneralSettings = {
  site_title: "Ashraful Alam Omi — Software Developer, AI & Automation Engineer",
  short_name: "Omi", tagline: "Software Developer | AI & Automation Engineer | Product Builder",
  description: "Software developer building web applications, AI-powered systems and n8n business automation.",
  keywords: "", logo_url: null, favicon_url: null, og_image_url: null, default_theme: "dark",
};
const DEFAULT_CONTACT: ContactSettings = { email: "", phone: "", whatsapp: "", linkedin: "", github: "", location: "", intro: "" };

function buildSettings(rows: { key: string; value: Record<string, unknown> }[]) {
  const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    general: { ...DEFAULT_GENERAL, ...(m.general as object) } as GeneralSettings,
    contact: { ...DEFAULT_CONTACT, ...(m.contact as object) } as ContactSettings,
    footer: { text: "", show_social: true, ...(m.footer as object) } as FooterSettings,
    nav: { work: true, services: true, pricing: true, quote: true, about: true, contact: true, ...(m.nav as object) } as NavSettings,
    appearance: { accent: "", motion: "fast", short_copy: true, scene_enabled: true, scene_text: "OMI", scene_density: "high", intro: true, cursor: true, smooth_scroll: true, ...(m.appearance as object) } as AppearanceSettings,
    home_ui: { show_roles: true, show_marquee: true, show_stats: true, stat_projects: "", stat_services: "", stat_skills: "", stat_recognitions: "", h_capabilities: "", h_work: "", h_achievements: "", h_services: "", roles: [], ...(m.home_ui as object) } as HomeUiSettings,
    pages: { ...(m.pages as object) } as PageSettings,
    labels: { ...(m.labels as object) } as LabelSettings,
    quote: { disclaimer: "", exclusions: "", notify_note: "", ...(m.quote as object) } as QuoteSettings,
  };
}
export const getSettings = cachedFn(async () => buildSettings(await safe<{ key: string; value: Record<string, unknown> }[]>((db) => db.from("site_settings").select("key,value"), [])), ["settings"], opts, buildSettings([]));

export const getCv = cachedFn(
  () => safe<CvDoc | null>((db) => db.from("cv_documents").select("public_url,filename").eq("is_active", true).maybeSingle(), null),
  ["cv"], opts, null);

export const getHomepage = cachedFn(
  () => safe<Homepage | null>((db) => db.from("homepage_content").select("*").eq("id", 1).maybeSingle(), null),
  ["homepage"], opts, null);

export const getAbout = cachedFn(
  () => safe<About | null>((db) => db.from("about_content").select("*").eq("id", 1).maybeSingle(), null),
  ["about"], opts, null);

export const getEducation = cachedFn(
  () => safe<Education[]>((db) => db.from("education").select("*").order("display_order"), []), ["education"], opts, []);
export const getAchievements = cachedFn(
  () => safe<Achievement[]>((db) => db.from("achievements").select("*").order("display_order"), []), ["achievements"], opts, []);
export const getSkills = cachedFn(
  () => safe<Skill[]>((db) => db.from("skills").select("*").order("display_order"), []), ["skills"], opts, []);

export const getCategories = cachedFn(
  () => safe<Category[]>((db) => db.from("project_categories").select("*").order("display_order"), []), ["categories"], opts, []);

const PROJECT_SELECT = "*, project_categories(name,slug), project_images(*)";
export const getProjects = cachedFn(async () => {
  const rows = await safe<Project[]>((db) => db.from("projects").select(PROJECT_SELECT).order("display_order"), []);
  return rows.map((p) => ({ ...p, project_images: [...(p.project_images ?? [])].sort((a, b) => a.display_order - b.display_order) }));
}, ["projects"], opts, [] as Project[]);

export const getProject = cachedFn(async (slug: string) => {
  const rows = await getProjects();
  return rows.find((p) => p.slug === slug) ?? null;
}, ["project"], opts, null as Project | null);

export const getServices = cachedFn(async () => {
  const rows = await safe<Service[]>((db) => db.from("services").select("*, service_features(*)").order("display_order"), []);
  return rows.map((s) => ({ ...s, service_features: [...(s.service_features ?? [])].sort((a, b) => a.display_order - b.display_order) }));
}, ["services"], opts, [] as Service[]);

export const getPricing = cachedFn(async () => {
  const [packages, features, maintenance, rules, faqs] = await Promise.all([
    safe<Package[]>((db) => db.from("pricing_packages").select("*").order("display_order"), []),
    safe<Feature[]>((db) => db.from("pricing_features").select("*").order("display_order"), []),
    safe<Maintenance[]>((db) => db.from("maintenance_plans").select("*").order("display_order"), []),
    safe<Rule[]>((db) => db.from("pricing_rules").select("*").order("display_order"), []),
    safe<Faq[]>((db) => db.from("faqs").select("*").eq("page", "pricing").order("display_order"), []),
  ]);
  return { packages, features, maintenance, rules, faqs };
}, ["pricing"], opts, { packages: [] as Package[], features: [] as Feature[], maintenance: [] as Maintenance[], rules: [] as Rule[], faqs: [] as Faq[] });

export const getTestimonials = cachedFn(
  () => safe<Testimonial[]>((db) => db.from("testimonials").select("*").order("display_order"), []), ["testimonials"], opts, []);
