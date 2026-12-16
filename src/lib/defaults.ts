import type { Homepage } from "@/types/db";

/** Used only if the database has not been set up yet, so the site never renders blank. */
export const DEFAULT_HOME: Homepage = {
  hero_eyebrow: "Software Developer · AI & Automation Engineer · Product Builder",
  hero_headline: "I build digital products, intelligent systems and automation that solve real problems.",
  hero_subtext: "From modern web applications to AI-powered solutions and business automation, I turn ideas into practical, scalable digital experiences.",
  intro: "", cta_primary_label: "View My Work", cta_primary_url: "/work", cta_secondary_label: "Let's Work Together", cta_secondary_url: "/contact",
  cta_cv_label: "Download CV", availability_status: "available", availability_label: "Available for new projects", capabilities: [],
  final_cta_headline: "Have a problem worth solving?", final_cta_text: "Tell me what you need and get an instant estimate.",
  final_cta_label: "Request a quote", final_cta_url: "/quote", section_visibility: {},
};
