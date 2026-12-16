/** Shared (server + client safe) definitions that drive the admin forms AND server-side validation. */

export type FieldType = "text" | "textarea" | "number" | "bool" | "select" | "tags" | "lines" | "image" | "url" | "objects" | "flags" | "color";

export interface FieldDef {
  key: string; label: string; type: FieldType;
  required?: boolean; nullable?: boolean; hint?: string; placeholder?: string; max?: number; half?: boolean;
  options?: { value: string; label: string }[];
  itemFields?: FieldDef[]; itemLabel?: string;
  flagKeys?: { key: string; label: string }[];
  bucket?: "public-media" | "site-assets"; folder?: string; rows?: number;
}
export interface ColumnDef { key: string; label: string; kind?: "text" | "bool" | "money" | "tags" | "status" | "image" }
export interface ChildDef { field: string; table: string; fk: string; cols: string[] }
export interface ResourceDef {
  key: string; table: string; label: string; plural: string; titleKey: string;
  fields: FieldDef[]; columns: ColumnDef[];
  publishKey?: string; featuredKey?: string; orderKey?: string; slugFrom?: string;
  defaults: Record<string, unknown>; searchKeys: string[]; child?: ChildDef; tags: string[];
}

const opt = (...v: string[]) => v.map((x) => ({ value: x, label: x.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) }));
const ORDER: FieldDef = { key: "display_order", label: "Display order", type: "number", half: true, hint: "Lower numbers appear first." };

export const RESOURCES: Record<string, ResourceDef> = {
  projects: {
    key: "projects", table: "projects", label: "project", plural: "Projects", titleKey: "title", slugFrom: "title",
    publishKey: "is_published", featuredKey: "is_featured", orderKey: "display_order", searchKeys: ["title", "short_description"], tags: ["content"],
    defaults: { status: "completed", layout_variant: "standard", is_published: false, is_featured: false, display_order: 100, technologies: [], key_features: [], extra_links: [], _images: [] },
    columns: [{ key: "cover_image_url", label: "", kind: "image" }, { key: "title", label: "Project" }, { key: "_category", label: "Category" }, { key: "status", label: "Status", kind: "status" }, { key: "is_featured", label: "Featured", kind: "bool" }, { key: "is_published", label: "Published", kind: "bool" }],
    child: { field: "_images", table: "project_images", fk: "project_id", cols: ["url", "alt", "caption", "display_order"] },
    fields: [
      { key: "title", label: "Title", type: "text", required: true, max: 150 },
      { key: "slug", label: "URL slug", type: "text", max: 80, half: true, hint: "Auto-generated from the title if left empty. Lowercase letters, numbers and dashes." },
      { key: "category_id", label: "Category", type: "select", nullable: true, half: true, options: [] },
      { key: "short_description", label: "Short description", type: "textarea", rows: 2, max: 300, hint: "Shown on cards." },
      { key: "full_description", label: "Full description", type: "textarea", rows: 5, max: 8000, hint: "Blank line = new paragraph. Start a line with “## ” for a heading and “- ” for bullets." },
      { key: "cover_image_url", label: "Cover image", type: "image", nullable: true, bucket: "public-media", folder: "projects" },
      { key: "cover_image_alt", label: "Cover image alt text", type: "text", max: 200 },
      { key: "_images", label: "Screenshots", type: "objects", itemLabel: "Screenshot", itemFields: [
        { key: "url", label: "Image", type: "image", required: true, bucket: "public-media", folder: "projects" },
        { key: "alt", label: "Alt text", type: "text", max: 200 }, { key: "caption", label: "Caption", type: "text", max: 200 }] },
      { key: "status", label: "Development status", type: "select", half: true, options: [{ value: "live", label: "Live" }, { value: "completed", label: "Completed" }, { value: "in_development", label: "In development" }, { value: "prototype", label: "Prototype" }, { value: "archived", label: "Archived" }] },
      { key: "layout_variant", label: "Detail page layout", type: "select", half: true, options: opt("standard", "split", "showcase") },
      { key: "technologies", label: "Technologies", type: "tags", hint: "Comma-separated, e.g. Next.js, Supabase" },
      { key: "live_url", label: "Live URL", type: "url", nullable: true, half: true, placeholder: "https://" },
      { key: "github_url", label: "GitHub URL", type: "url", nullable: true, half: true, placeholder: "https://github.com/…" },
      { key: "extra_links", label: "Extra links", type: "objects", itemLabel: "Link", itemFields: [{ key: "label", label: "Label", type: "text", required: true, max: 60 }, { key: "url", label: "URL", type: "url", required: true }] },
      { key: "award", label: "Award / recognition", type: "text", nullable: true, max: 150 },
      { key: "problem", label: "Problem being addressed", type: "textarea", rows: 3, max: 4000 },
      { key: "solution", label: "Solution", type: "textarea", rows: 3, max: 4000 },
      { key: "key_features", label: "Key features", type: "lines", hint: "One feature per line. Only list features you have verified." },
      { key: "challenges", label: "Development challenges", type: "textarea", rows: 3, max: 4000 },
      { key: "case_study", label: "Case study", type: "textarea", rows: 8, max: 20000 },
      ORDER,
      { key: "is_featured", label: "Featured on homepage", type: "bool", half: true },
      { key: "is_published", label: "Published (visible to visitors)", type: "bool", half: true },
    ],
  },
  categories: {
    key: "categories", table: "project_categories", label: "category", plural: "Project categories", titleKey: "name", slugFrom: "name", publishKey: "is_active", orderKey: "display_order", searchKeys: ["name"], tags: ["content"],
    defaults: { is_active: true, display_order: 100 },
    columns: [{ key: "name", label: "Name" }, { key: "slug", label: "Slug" }, { key: "is_active", label: "Active", kind: "bool" }],
    fields: [{ key: "name", label: "Name", type: "text", required: true, max: 80 }, { key: "slug", label: "Slug", type: "text", max: 80, half: true }, ORDER, { key: "is_active", label: "Active", type: "bool" }],
  },
  services: {
    key: "services", table: "services", label: "service", plural: "Services", titleKey: "title", slugFrom: "title", publishKey: "is_published", orderKey: "display_order", searchKeys: ["title", "tagline"], tags: ["content"],
    defaults: { icon: "code", is_published: true, show_on_home: true, display_order: 100, price_label: "Starting from", _features: [] },
    columns: [{ key: "title", label: "Service" }, { key: "price_from", label: "From", kind: "money" }, { key: "show_on_home", label: "On home", kind: "bool" }, { key: "is_published", label: "Published", kind: "bool" }],
    child: { field: "_features", table: "service_features", fk: "service_id", cols: ["label", "description", "display_order"] },
    fields: [
      { key: "title", label: "Title", type: "text", required: true, max: 120 }, { key: "slug", label: "Slug", type: "text", max: 80, half: true },
      { key: "icon", label: "Icon", type: "select", half: true, options: ["code", "brain", "workflow", "shield", "database", "globe", "layers", "rocket", "zap", "bot"].map((v) => ({ value: v, label: v })) },
      { key: "tagline", label: "Tagline", type: "text", max: 200 },
      { key: "problem", label: "Business problem it solves", type: "textarea", rows: 2, max: 600 },
      { key: "description", label: "Description", type: "textarea", rows: 3, max: 2000 },
      { key: "benefit", label: "Business benefit", type: "textarea", rows: 2, max: 600 },
      { key: "image_url", label: "Image", type: "image", nullable: true, bucket: "public-media", folder: "services" },
      { key: "price_from", label: "Starting price (BDT)", type: "number", nullable: true, half: true, hint: "Leave empty for “custom quote”." },
      { key: "price_label", label: "Price label", type: "text", half: true, max: 60 },
      { key: "_features", label: "Service features", type: "objects", itemLabel: "Feature", itemFields: [{ key: "label", label: "Feature", type: "text", required: true, max: 120 }, { key: "description", label: "Short description", type: "text", max: 200 }] },
      ORDER, { key: "show_on_home", label: "Show in homepage preview", type: "bool", half: true }, { key: "is_published", label: "Published", type: "bool", half: true },
    ],
  },
  packages: {
    key: "packages", table: "pricing_packages", label: "package", plural: "Packages", titleKey: "name", slugFrom: "name", publishKey: "is_active", orderKey: "display_order", searchKeys: ["name", "category"], tags: ["content"],
    defaults: { category: "website", billing: "one_time", price_prefix: "Starting from", includes: [], excludes: [], is_active: true, show_on_pricing: true, show_in_quote: true, is_recommended: false, display_order: 100 },
    columns: [{ key: "name", label: "Package" }, { key: "category", label: "Type", kind: "status" }, { key: "base_price", label: "Base price", kind: "money" }, { key: "is_recommended", label: "Popular", kind: "bool" }, { key: "show_on_pricing", label: "On pricing", kind: "bool" }, { key: "show_in_quote", label: "In quote", kind: "bool" }, { key: "is_active", label: "Active", kind: "bool" }],
    fields: [
      { key: "name", label: "Name", type: "text", required: true, max: 100 }, { key: "slug", label: "Slug (used by the quotation engine)", type: "text", max: 80, half: true },
      { key: "category", label: "Type", type: "select", half: true, options: opt("website", "automation", "ai", "custom", "other") },
      { key: "description", label: "Description", type: "textarea", rows: 2, max: 500 }, { key: "audience", label: "Who it is for", type: "text", max: 200 },
      { key: "base_price", label: "Base price (BDT)", type: "number", nullable: true, half: true, hint: "Empty = “Requires manual assessment”." },
      { key: "price_prefix", label: "Price prefix", type: "text", half: true, max: 40 },
      { key: "billing", label: "Billing", type: "select", half: true, options: [{ value: "one_time", label: "One-time" }, { value: "monthly", label: "Monthly (recurring)" }] },
      { key: "includes", label: "Inclusions", type: "lines", hint: "One per line." }, { key: "excludes", label: "Exclusions", type: "lines", hint: "One per line." },
      { key: "note", label: "Note", type: "textarea", rows: 2, max: 500 }, ORDER,
      { key: "is_recommended", label: "Mark as recommended / popular", type: "bool", half: true }, { key: "is_active", label: "Active", type: "bool", half: true },
      { key: "show_on_pricing", label: "Show on pricing page", type: "bool", half: true }, { key: "show_in_quote", label: "Offer in quotation builder", type: "bool", half: true },
    ],
  },
  features: {
    key: "features", table: "pricing_features", label: "add-on", plural: "Quotation add-ons", titleKey: "label", publishKey: "is_active", orderKey: "display_order", searchKeys: ["label", "group_name", "key"], tags: ["content"],
    defaults: { applies_to: ["website"], included_in: [], pricing_mode: "fixed", max_quantity: 1, is_starting_price: true, is_active: true, display_order: 100, unit_label: "", description: "" },
    columns: [{ key: "group_name", label: "Group" }, { key: "label", label: "Add-on" }, { key: "price", label: "Price", kind: "money" }, { key: "pricing_mode", label: "Mode", kind: "status" }, { key: "is_active", label: "Active", kind: "bool" }],
    fields: [
      { key: "label", label: "Label", type: "text", required: true, max: 120 }, { key: "key", label: "Key (unique, a-z 0-9 _)", type: "text", required: true, half: true, max: 60, hint: "Cannot be changed safely once quotations use it." },
      { key: "group_name", label: "Group heading", type: "text", required: true, half: true, max: 60 }, { key: "description", label: "Description", type: "text", max: 300 },
      { key: "applies_to", label: "Applies to package types", type: "tags", hint: "Any of: website, automation, ai, custom, other" },
      { key: "included_in", label: "Already included in packages (slugs)", type: "tags", hint: "Never charged for these packages, e.g. starter-website, business-website" },
      { key: "pricing_mode", label: "Pricing mode", type: "select", half: true, options: [{ value: "fixed", label: "Fixed price" }, { value: "per_unit", label: "Per unit (quantity)" }, { value: "manual", label: "Requires manual assessment" }] },
      { key: "price", label: "Price (BDT)", type: "number", nullable: true, half: true }, { key: "unit_label", label: "Unit label", type: "text", half: true, max: 40 },
      { key: "max_quantity", label: "Max quantity", type: "number", half: true }, ORDER,
      { key: "is_starting_price", label: "Show as “from” price", type: "bool", half: true }, { key: "is_active", label: "Active", type: "bool", half: true },
    ],
  },
  maintenance: {
    key: "maintenance", table: "maintenance_plans", label: "plan", plural: "Maintenance plans", titleKey: "name", slugFrom: "name", publishKey: "is_active", orderKey: "display_order", searchKeys: ["name"], tags: ["content"],
    defaults: { includes: [], excludes: [], is_active: true, is_recommended: false, display_order: 100, included_hours: "" },
    columns: [{ key: "name", label: "Plan" }, { key: "price", label: "Per month", kind: "money" }, { key: "included_hours", label: "Hours" }, { key: "is_active", label: "Active", kind: "bool" }],
    fields: [
      { key: "name", label: "Name", type: "text", required: true, max: 100 }, { key: "slug", label: "Slug", type: "text", max: 80, half: true },
      { key: "price", label: "Price per month (BDT)", type: "number", required: true, half: true }, { key: "description", label: "Description", type: "text", max: 300 },
      { key: "included_hours", label: "Included working hours / scope", type: "text", max: 200, placeholder: "e.g. up to 3 hours per month", hint: "Defines what is covered each month." },
      { key: "includes", label: "Inclusions", type: "lines" }, { key: "excludes", label: "Exclusions", type: "lines", hint: "e.g. major new features, redesigns, additional pages" },
      ORDER, { key: "is_recommended", label: "Highlight as most chosen", type: "bool", half: true }, { key: "is_active", label: "Active", type: "bool", half: true },
    ],
  },
  rules: {
    key: "rules", table: "pricing_rules", label: "rule", plural: "Complexity & additional charges", titleKey: "label", publishKey: "is_active", orderKey: "display_order", searchKeys: ["label", "key"], tags: ["content"],
    defaults: { kind: "multiplier", value: 0.2, trigger_type: "timeline", trigger_value: "urgent", applies_to: ["website", "automation", "ai", "custom", "other"], is_active: false, display_order: 100, description: "" },
    columns: [{ key: "label", label: "Rule" }, { key: "kind", label: "Kind", kind: "status" }, { key: "value", label: "Value" }, { key: "trigger_value", label: "Trigger" }, { key: "is_active", label: "Active", kind: "bool" }],
    fields: [
      { key: "label", label: "Label shown to visitors", type: "text", required: true, max: 120 }, { key: "key", label: "Key", type: "text", required: true, half: true, max: 60 },
      { key: "description", label: "Description", type: "textarea", rows: 2, max: 400 },
      { key: "kind", label: "Kind", type: "select", half: true, options: [{ value: "multiplier", label: "Multiplier (0.2 = +20% of subtotal)" }, { value: "charge", label: "Fixed charge (BDT)" }] },
      { key: "value", label: "Value", type: "number", required: true, half: true },
      { key: "trigger_type", label: "Triggered by", type: "select", half: true, options: [{ value: "timeline", label: "Selected timeline" }, { value: "always", label: "Always" }] },
      { key: "trigger_value", label: "Timeline value", type: "select", half: true, options: [{ value: "urgent", label: "Urgent — under 2 weeks" }, { value: "2-4-weeks", label: "2–4 weeks" }, { value: "1-2-months", label: "1–2 months" }, { value: "flexible", label: "Flexible" }, { value: "", label: "(not applicable)" }] },
      { key: "applies_to", label: "Applies to package types", type: "tags" }, ORDER, { key: "is_active", label: "Active (charged only when enabled)", type: "bool" },
    ],
  },
  faqs: {
    key: "faqs", table: "faqs", label: "FAQ", plural: "Pricing FAQs", titleKey: "question", publishKey: "is_published", orderKey: "display_order", searchKeys: ["question", "answer"], tags: ["content"],
    defaults: { page: "pricing", is_published: true, display_order: 100 },
    columns: [{ key: "question", label: "Question" }, { key: "is_published", label: "Published", kind: "bool" }],
    fields: [{ key: "question", label: "Question", type: "text", required: true, max: 250 }, { key: "answer", label: "Answer", type: "textarea", required: true, rows: 4, max: 2000 }, ORDER, { key: "is_published", label: "Published", type: "bool" }],
  },
  testimonials: {
    key: "testimonials", table: "testimonials", label: "testimonial", plural: "Testimonials", titleKey: "client_name", publishKey: "is_published", orderKey: "display_order", searchKeys: ["client_name", "body"], tags: ["content"],
    defaults: { is_published: false, display_order: 100, designation: "" },
    columns: [{ key: "client_name", label: "Client" }, { key: "designation", label: "Designation" }, { key: "is_published", label: "Published", kind: "bool" }],
    fields: [
      { key: "client_name", label: "Client name", type: "text", required: true, half: true, max: 100 }, { key: "designation", label: "Designation / company", type: "text", half: true, max: 150 },
      { key: "body", label: "Testimonial", type: "textarea", required: true, rows: 4, max: 1500, hint: "Only add real testimonials you have permission to publish." },
      { key: "image_url", label: "Photo (optional)", type: "image", nullable: true, bucket: "public-media", folder: "testimonials" }, ORDER, { key: "is_published", label: "Published", type: "bool" },
    ],
  },
  achievements: {
    key: "achievements", table: "achievements", label: "achievement", plural: "Achievements", titleKey: "title", publishKey: "is_published", orderKey: "display_order", searchKeys: ["title", "organization"], tags: ["content"],
    defaults: { category: "competition", show_on_home: false, is_published: true, display_order: 100, organization: "", year: "", description: "" },
    columns: [{ key: "title", label: "Achievement" }, { key: "year", label: "Year" }, { key: "show_on_home", label: "On home", kind: "bool" }, { key: "is_published", label: "Published", kind: "bool" }],
    fields: [
      { key: "title", label: "Title", type: "text", required: true, max: 200 }, { key: "organization", label: "Organisation", type: "text", half: true, max: 150 }, { key: "year", label: "Year", type: "text", half: true, max: 20 },
      { key: "category", label: "Category", type: "select", half: true, options: opt("competition", "academic", "leadership", "venture") },
      { key: "description", label: "Description", type: "textarea", rows: 3, max: 600 }, ORDER,
      { key: "show_on_home", label: "Show on homepage", type: "bool", half: true }, { key: "is_published", label: "Published", type: "bool", half: true },
    ],
  },
  education: {
    key: "education", table: "education", label: "education entry", plural: "Education", titleKey: "degree", publishKey: "is_published", orderKey: "display_order", searchKeys: ["degree", "institution"], tags: ["content"],
    defaults: { is_published: true, display_order: 100, period: "", details: "" },
    columns: [{ key: "degree", label: "Degree" }, { key: "institution", label: "Institution" }, { key: "period", label: "Period" }, { key: "is_published", label: "Published", kind: "bool" }],
    fields: [{ key: "degree", label: "Degree", type: "text", required: true, max: 200 }, { key: "institution", label: "Institution", type: "text", required: true, max: 200 }, { key: "period", label: "Period", type: "text", half: true, max: 60 }, { key: "details", label: "Details", type: "textarea", rows: 2, max: 500 }, ORDER, { key: "is_published", label: "Published", type: "bool" }],
  },
  skills: {
    key: "skills", table: "skills", label: "skill", plural: "Skills", titleKey: "name", publishKey: "is_published", orderKey: "display_order", searchKeys: ["name", "category"], tags: ["content"],
    defaults: { category: "Programming", is_published: true, display_order: 100 },
    columns: [{ key: "category", label: "Group" }, { key: "name", label: "Skill" }, { key: "is_published", label: "Published", kind: "bool" }],
    fields: [
      { key: "name", label: "Skill", type: "text", required: true, max: 80, half: true },
      { key: "category", label: "Group", type: "select", half: true, options: ["Programming", "Frontend", "Backend", "Database", "AI & Machine Learning", "Automation", "Deployment & Tools"].map((v) => ({ value: v, label: v })) },
      ORDER, { key: "is_published", label: "Published — only publish what you can genuinely work with", type: "bool" },
    ],
  },
};

export interface SingletonDef { key: string; table: string; label: string; fields: FieldDef[] }
const VIS = (keys: [string, string][]) => ({ key: "section_visibility", label: "Section visibility", type: "flags" as const, flagKeys: keys.map(([key, label]) => ({ key, label })) });

export const SINGLETONS: Record<string, SingletonDef> = {
  homepage: {
    key: "homepage", table: "homepage_content", label: "Homepage",
    fields: [
      { key: "hero_headline", label: "Hero headline", type: "textarea", rows: 2, required: true, max: 300 },
      { key: "hero_subtext", label: "Supporting text", type: "textarea", rows: 3, max: 500 },
      { key: "hero_eyebrow", label: "Positioning line", type: "text", max: 200 },
      { key: "intro", label: "Introduction", type: "textarea", rows: 3, max: 800 },
      { key: "cta_primary_label", label: "Primary CTA label", type: "text", half: true, max: 40 }, { key: "cta_primary_url", label: "Primary CTA URL", type: "text", half: true, max: 200 },
      { key: "cta_secondary_label", label: "Secondary CTA label", type: "text", half: true, max: 40 }, { key: "cta_secondary_url", label: "Secondary CTA URL", type: "text", half: true, max: 200 },
      { key: "cta_cv_label", label: "CV button label", type: "text", half: true, max: 40 },
      { key: "availability_status", label: "Availability", type: "select", half: true, options: [{ value: "available", label: "Available for new projects" }, { value: "limited", label: "Limited availability" }, { value: "unavailable", label: "Unavailable" }] },
      { key: "availability_label", label: "Availability text", type: "text", max: 80 },
      { key: "capabilities", label: "Selected capabilities", type: "objects", itemLabel: "Capability", itemFields: [
        { key: "key", label: "Key", type: "text", required: true, half: true, max: 30 },
        { key: "icon", label: "Icon", type: "select", half: true, options: ["code", "brain", "workflow", "shield", "database", "globe", "layers", "rocket", "zap", "bot"].map((v) => ({ value: v, label: v })) },
        { key: "title", label: "Title", type: "text", required: true, max: 80 }, { key: "description", label: "Description", type: "textarea", rows: 2, max: 400 }, { key: "points", label: "Bullet points", type: "lines" }] },
      { key: "final_cta_headline", label: "Final CTA headline", type: "text", max: 200 }, { key: "final_cta_text", label: "Final CTA text", type: "textarea", rows: 2, max: 400 },
      { key: "final_cta_label", label: "Final CTA label", type: "text", half: true, max: 40 }, { key: "final_cta_url", label: "Final CTA URL", type: "text", half: true, max: 200 },
      VIS([["capabilities", "Capabilities"], ["projects", "Selected projects"], ["achievements", "Achievements"], ["services", "Services preview"], ["cta", "Final CTA"]]),
    ],
  },
  about: {
    key: "about", table: "about_content", label: "About page",
    fields: [
      { key: "headline", label: "Page headline", type: "text", max: 200 },
      { key: "biography", label: "Biography", type: "textarea", rows: 8, max: 6000, hint: "Blank line = new paragraph." },
      { key: "profile_image_url", label: "Profile image", type: "image", nullable: true, bucket: "public-media", folder: "profile" },
      { key: "profile_image_alt", label: "Profile image alt text", type: "text", max: 200 },
      { key: "research_intro", label: "Research interests — introduction", type: "textarea", rows: 2, max: 500 },
      { key: "research_interests", label: "Research interests", type: "objects", itemLabel: "Interest", itemFields: [{ key: "title", label: "Title", type: "text", required: true, max: 80 }, { key: "description", label: "Description", type: "text", max: 250 }] },
      { key: "beyond_title", label: "Beyond development — title", type: "text", max: 100 }, { key: "beyond_body", label: "Beyond development — text", type: "textarea", rows: 3, max: 800 },
      { key: "beyond_url", label: "Beyond development — link (optional)", type: "url", nullable: true },
      VIS([["education", "Education"], ["achievements", "Achievements"], ["skills", "Technical expertise"], ["research", "Research interests"], ["beyond", "Beyond development"], ["cv", "CV download"]]),
    ],
  },
};

export const SETTINGS: Record<string, { label: string; fields: FieldDef[] }> = {
  general: { label: "General & SEO", fields: [
    { key: "site_title", label: "Website title (default SEO title)", type: "text", required: true, max: 120 }, { key: "short_name", label: "Short brand name", type: "text", max: 30, half: true },
    { key: "default_theme", label: "Default theme", type: "select", half: true, options: [{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }] },
    { key: "tagline", label: "Tagline", type: "text", max: 200 }, { key: "description", label: "Meta description", type: "textarea", rows: 3, max: 300 }, { key: "keywords", label: "SEO keywords (comma separated)", type: "text", max: 400 },
    { key: "logo_url", label: "Logo", type: "image", nullable: true, bucket: "site-assets", folder: "branding" },
    { key: "favicon_url", label: "Favicon", type: "image", nullable: true, bucket: "site-assets", folder: "branding" },
    { key: "og_image_url", label: "Open Graph image (1200×630 recommended)", type: "image", nullable: true, bucket: "site-assets", folder: "branding" },
  ] },
  contact: { label: "Contact details & social links", fields: [
    { key: "email", label: "Email", type: "text", half: true, max: 200 }, { key: "phone", label: "Phone", type: "text", half: true, max: 40 },
    { key: "whatsapp", label: "WhatsApp number (with country code)", type: "text", half: true, max: 40, placeholder: "8801815569525" }, { key: "location", label: "Location", type: "text", half: true, max: 120 },
    { key: "linkedin", label: "LinkedIn URL", type: "url", half: true }, { key: "github", label: "GitHub URL", type: "url", half: true },
    { key: "intro", label: "Contact page intro", type: "textarea", rows: 3, max: 500 },
  ] },
  footer: { label: "Footer", fields: [{ key: "text", label: "Footer text", type: "textarea", rows: 2, max: 300 }, { key: "show_social", label: "Show social links in footer", type: "bool" }] },
  nav: { label: "Navigation visibility", fields: [{ key: "work", label: "Work", type: "bool", half: true }, { key: "services", label: "Services", type: "bool", half: true }, { key: "pricing", label: "Pricing", type: "bool", half: true }, { key: "quote", label: "Quote", type: "bool", half: true }, { key: "about", label: "About", type: "bool", half: true }, { key: "contact", label: "Contact", type: "bool", half: true }] },
  appearance: { label: "Look & motion", fields: [
    { key: "accent", label: "Accent colour", type: "color", half: true, hint: "Buttons, highlights and the 3D particles. Leave empty for the default amber." },
    { key: "motion", label: "Animation speed", type: "select", half: true, options: [{ value: "fast", label: "Fast (recommended)" }, { value: "normal", label: "Normal (slower)" }, { value: "off", label: "Off (no animations)" }] },
    { key: "short_copy", label: "Short-text mode (trims long descriptions on the public site)", type: "bool" },
    { key: "scene_enabled", label: "3D particle background", type: "bool" },
    { key: "scene_text", label: "Word formed by the particles (hero)", type: "text", half: true, max: 5, placeholder: "OMI" },
    { key: "scene_density", label: "Particle amount", type: "select", half: true, options: [{ value: "high", label: "High" }, { value: "medium", label: "Medium" }, { value: "low", label: "Low (fastest)" }] },
    { key: "intro", label: "Intro curtain on first visit", type: "bool" },
    { key: "cursor", label: "Custom cursor (desktop)", type: "bool" },
    { key: "smooth_scroll", label: "Smooth inertial scrolling", type: "bool" },
  ] },
  home_ui: { label: "Home page layout", fields: [
    { key: "show_roles", label: "Show animated role line in hero", type: "bool" },
    { key: "show_marquee", label: "Show scrolling skills banner", type: "bool" },
    { key: "show_stats", label: "Show numbers strip", type: "bool" },
    { key: "stat_projects", label: "Numbers: projects label", type: "text", half: true, max: 30, placeholder: "Projects" },
    { key: "stat_services", label: "Numbers: services label", type: "text", half: true, max: 30, placeholder: "Services" },
    { key: "stat_skills", label: "Numbers: skills label", type: "text", half: true, max: 30, placeholder: "Skills" },
    { key: "stat_recognitions", label: "Numbers: recognitions label", type: "text", half: true, max: 30, placeholder: "Recognitions" },
    { key: "h_capabilities", label: "Heading: capabilities", type: "text", half: true, max: 60, placeholder: "What I do best" },
    { key: "h_work", label: "Heading: projects", type: "text", half: true, max: 60, placeholder: "Products I’ve built" },
    { key: "h_achievements", label: "Heading: achievements", type: "text", half: true, max: 60, placeholder: "Selected achievements" },
    { key: "h_services", label: "Heading: services", type: "text", half: true, max: 60, placeholder: "How I can help" },
    { key: "roles", label: "Hero role line (one per line)", type: "lines", hint: "Cycles through these. Defaults to your three roles." },
  ] },
  pages: { label: "Page headings", fields: [
    { key: "work_title", label: "Work: title", type: "text", half: true, max: 120 }, { key: "work_intro", label: "Work: intro", type: "text", half: true, max: 200 },
    { key: "services_title", label: "Services: title", type: "text", half: true, max: 120 }, { key: "services_intro", label: "Services: intro", type: "text", half: true, max: 200 },
    { key: "pricing_title", label: "Pricing: title", type: "text", half: true, max: 120 }, { key: "pricing_intro", label: "Pricing: intro", type: "text", half: true, max: 200 },
    { key: "quote_title", label: "Quote: title", type: "text", half: true, max: 120 }, { key: "quote_intro", label: "Quote: intro", type: "text", half: true, max: 200 },
    { key: "about_title", label: "About: title", type: "text", half: true, max: 120 }, { key: "about_intro", label: "About: intro", type: "text", half: true, max: 200 },
    { key: "contact_title", label: "Contact: title", type: "text", half: true, max: 120 }, { key: "contact_intro_short", label: "Contact: intro", type: "text", half: true, max: 200 },
  ] },
  labels: { label: "Menu labels", fields: [
    { key: "work", label: "Work", type: "text", half: true, max: 24 }, { key: "services", label: "Services", type: "text", half: true, max: 24 },
    { key: "pricing", label: "Pricing", type: "text", half: true, max: 24 }, { key: "quote", label: "Quote", type: "text", half: true, max: 24 },
    { key: "about", label: "About", type: "text", half: true, max: 24 }, { key: "contact", label: "Contact", type: "text", half: true, max: 24 },
    { key: "cta", label: "Header button", type: "text", half: true, max: 30, placeholder: "Get a quote" },
  ] },
  quote: { label: "Quotation wording", fields: [
    { key: "disclaimer", label: "Estimate disclaimer", type: "textarea", rows: 2, max: 500 }, { key: "exclusions", label: "Exclusions notice (hosting, domain, third-party)", type: "textarea", rows: 3, max: 800 }, { key: "notify_note", label: "Confirmation message after submission", type: "textarea", rows: 2, max: 400 },
  ] },
};
