export type Json = unknown;

export interface Category { id: string; slug: string; name: string; display_order: number }
export interface ProjectImage { id: string; project_id: string; url: string; alt: string; caption: string; display_order: number }
export interface Project {
  id: string; slug: string; title: string; short_description: string; full_description: string;
  category_id: string | null; cover_image_url: string | null; cover_image_alt: string;
  status: "live" | "completed" | "in_development" | "prototype" | "archived";
  technologies: string[]; live_url: string | null; github_url: string | null;
  extra_links: { label: string; url: string }[]; award: string | null;
  problem: string; solution: string; key_features: string[]; challenges: string; case_study: string;
  layout_variant: "standard" | "split" | "showcase";
  is_featured: boolean; is_published: boolean; display_order: number; updated_at?: string;
  project_categories?: { name: string; slug: string } | null;
  project_images?: ProjectImage[];
}
export interface Capability { key: string; icon: string; title: string; description: string; points: string[] }
export interface Homepage {
  hero_eyebrow: string; hero_headline: string; hero_subtext: string; intro: string;
  cta_primary_label: string; cta_primary_url: string; cta_secondary_label: string; cta_secondary_url: string; cta_cv_label: string;
  availability_status: "available" | "limited" | "unavailable"; availability_label: string;
  capabilities: Capability[]; final_cta_headline: string; final_cta_text: string; final_cta_label: string; final_cta_url: string;
  section_visibility: Record<string, boolean>;
}
export interface About {
  headline: string; biography: string; profile_image_url: string | null; profile_image_alt: string;
  research_intro: string; research_interests: { title: string; description: string }[];
  beyond_title: string; beyond_body: string; beyond_url: string | null; section_visibility: Record<string, boolean>;
}
export interface Education { id: string; institution: string; degree: string; period: string; details: string }
export interface Achievement { id: string; title: string; organization: string; year: string; description: string; category: string; show_on_home: boolean }
export interface Skill { id: string; category: string; name: string }
export interface Service {
  id: string; slug: string; title: string; tagline: string; problem: string; description: string; benefit: string;
  icon: string; image_url: string | null; price_from: number | null; price_label: string; show_on_home: boolean;
  service_features?: { id: string; label: string; description: string; display_order: number }[];
}
export interface Package {
  id: string; slug: string; name: string; category: "website" | "automation" | "ai" | "custom" | "other";
  description: string; audience: string; base_price: number | null; price_prefix: string; billing: "one_time" | "monthly";
  includes: string[]; excludes: string[]; note: string; is_recommended: boolean; show_on_pricing: boolean; show_in_quote: boolean;
}
export interface Feature {
  id: string; key: string; group_name: string; label: string; description: string; applies_to: string[]; included_in: string[];
  price: number | null; pricing_mode: "fixed" | "per_unit" | "manual"; unit_label: string; max_quantity: number; is_starting_price: boolean;
}
export interface Maintenance {
  id: string; slug: string; name: string; description: string; price: number; included_hours: string;
  includes: string[]; excludes: string[]; is_recommended: boolean;
}
export interface Rule {
  id: string; key: string; label: string; description: string; kind: "multiplier" | "charge"; value: number;
  trigger_type: "timeline" | "always"; trigger_value: string; applies_to: string[];
}
export interface Faq { id: string; question: string; answer: string }
export interface Testimonial { id: string; client_name: string; designation: string; body: string; image_url: string | null }
export interface CvDoc { public_url: string; filename: string }
export interface GeneralSettings {
  site_title: string; short_name: string; tagline: string; description: string; keywords: string;
  logo_url: string | null; favicon_url: string | null; og_image_url: string | null; default_theme: "dark" | "light";
}
export interface ContactSettings { email: string; phone: string; whatsapp: string; linkedin: string; github: string; location: string; intro: string }
export interface FooterSettings { text: string; show_social: boolean }
export interface QuoteSettings { disclaimer: string; exclusions: string; notify_note: string }
export type NavSettings = Record<string, boolean>;
export interface AppearanceSettings { accent: string; motion: "fast" | "normal" | "off"; short_copy: boolean; scene_enabled: boolean; scene_text: string; scene_density: "high" | "medium" | "low"; intro: boolean; cursor: boolean; smooth_scroll: boolean }
export interface HomeUiSettings { show_roles: boolean; show_marquee: boolean; show_stats: boolean; stat_projects: string; stat_services: string; stat_skills: string; stat_recognitions: string; h_capabilities: string; h_work: string; h_achievements: string; h_services: string; roles: string[] }
export type PageSettings = Record<string, string>;
export type LabelSettings = Record<string, string>;
