-- =====================================================================
-- 001 CORE SCHEMA — Omi Portfolio & Digital Solutions Studio
-- Safe to re-run: uses IF NOT EXISTS / CREATE OR REPLACE where possible.
-- =====================================================================

-- ---------- helpers -------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- owner authorization ------------------------------------
-- Only emails listed here can administer the site. The table has RLS enabled
-- with NO policies, so it is unreadable through the API. Server-verified:
-- the email is taken from the signed JWT, and must belong to a confirmed auth user.
create table if not exists public.owner_allowlist (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from auth.users u
    join public.owner_allowlist o on o.email = lower(u.email)
    where u.id = auth.uid()
      and u.email_confirmed_at is not null
  );
$$;
revoke all on function public.is_owner() from public;
grant execute on function public.is_owner() to anon, authenticated, service_role;

-- ---------- site settings (key/value, public-safe values only) -----
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------- homepage / about singletons ----------------------------
create table if not exists public.homepage_content (
  id int primary key default 1 check (id = 1),
  hero_eyebrow text not null default '',
  hero_headline text not null default '',
  hero_subtext text not null default '',
  intro text not null default '',
  cta_primary_label text not null default 'View My Work',
  cta_primary_url text not null default '/work',
  cta_secondary_label text not null default 'Let''s Work Together',
  cta_secondary_url text not null default '/contact',
  cta_cv_label text not null default 'Download CV',
  availability_status text not null default 'available' check (availability_status in ('available','limited','unavailable')),
  availability_label text not null default '',
  capabilities jsonb not null default '[]'::jsonb,
  final_cta_headline text not null default '',
  final_cta_text text not null default '',
  final_cta_label text not null default 'Request a quote',
  final_cta_url text not null default '/quote',
  section_visibility jsonb not null default '{"capabilities":true,"projects":true,"achievements":true,"services":true,"cta":true}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.about_content (
  id int primary key default 1 check (id = 1),
  headline text not null default '',
  biography text not null default '',
  profile_image_url text,
  profile_image_alt text not null default '',
  research_intro text not null default '',
  research_interests jsonb not null default '[]'::jsonb,
  beyond_title text not null default '',
  beyond_body text not null default '',
  beyond_url text,
  section_visibility jsonb not null default '{"education":true,"achievements":true,"skills":true,"research":true,"beyond":true,"cv":true}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text not null,
  period text not null default '',
  details text not null default '',
  is_published boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null default '',
  year text not null default '',
  description text not null default '',
  category text not null default 'competition' check (category in ('competition','academic','leadership','venture')),
  show_on_home boolean not null default false,
  is_published boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Programming','Frontend','Backend','Database','AI & Machine Learning','Automation','Deployment & Tools')),
  name text not null,
  is_published boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (category, name)
);

-- ---------- projects -----------------------------------------------
create table if not exists public.project_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  short_description text not null default '',
  full_description text not null default '',
  category_id uuid references public.project_categories(id) on delete set null,
  cover_image_url text,
  cover_image_alt text not null default '',
  status text not null default 'completed' check (status in ('live','completed','in_development','prototype','archived')),
  technologies text[] not null default '{}',
  live_url text,
  github_url text,
  extra_links jsonb not null default '[]'::jsonb,   -- [{ "label": "...", "url": "..." }]
  award text,
  problem text not null default '',
  solution text not null default '',
  key_features text[] not null default '{}',
  challenges text not null default '',
  case_study text not null default '',
  layout_variant text not null default 'standard' check (layout_variant in ('standard','split','showcase')),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_published_order_idx on public.projects (is_published, display_order);
create index if not exists projects_category_idx on public.projects (category_id);
create index if not exists projects_featured_idx on public.projects (is_featured) where is_featured;

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  url text not null,
  alt text not null default '',
  caption text not null default '',
  display_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists project_images_project_idx on public.project_images (project_id, display_order);

-- ---------- services -----------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  tagline text not null default '',
  problem text not null default '',
  description text not null default '',
  benefit text not null default '',
  icon text not null default 'code',
  image_url text,
  price_from numeric(12,2) check (price_from is null or price_from >= 0),
  price_label text not null default '',
  show_on_home boolean not null default true,
  is_published boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists services_pub_order_idx on public.services (is_published, display_order);

create table if not exists public.service_features (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  label text not null,
  description text not null default '',
  display_order int not null default 0
);
create index if not exists service_features_service_idx on public.service_features (service_id, display_order);

-- ---------- pricing -------------------------------------------------
create table if not exists public.pricing_packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('website','automation','ai','custom','other')),
  description text not null default '',
  audience text not null default '',
  base_price numeric(12,2) check (base_price is null or base_price >= 0),  -- null => manual assessment
  price_prefix text not null default 'Starting from',
  billing text not null default 'one_time' check (billing in ('one_time','monthly')),
  includes text[] not null default '{}',
  excludes text[] not null default '{}',
  note text not null default '',
  is_recommended boolean not null default false,
  show_on_pricing boolean not null default true,
  show_in_quote boolean not null default true,
  is_active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pricing_features (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9_]+$'),
  group_name text not null,
  label text not null,
  description text not null default '',
  applies_to text[] not null default '{website}',   -- package categories
  included_in text[] not null default '{}',          -- package slugs where it is already included
  price numeric(12,2) check (price is null or price >= 0),
  pricing_mode text not null default 'fixed' check (pricing_mode in ('fixed','per_unit','manual')),
  unit_label text not null default '',
  max_quantity int not null default 1 check (max_quantity between 1 and 100),
  is_starting_price boolean not null default true,
  is_active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.maintenance_plans (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  price numeric(12,2) not null check (price >= 0),
  included_hours text not null default '',
  includes text[] not null default '{}',
  excludes text[] not null default '{}',
  is_recommended boolean not null default false,
  is_active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Configurable complexity adjustments / additional charges. Always itemised, never silent.
create table if not exists public.pricing_rules (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9_]+$'),
  label text not null,
  description text not null default '',
  kind text not null check (kind in ('multiplier','charge')),   -- multiplier: percent of subtotal (0.2 = +20%)
  value numeric(12,4) not null check (value >= 0),
  trigger_type text not null default 'timeline' check (trigger_type in ('timeline','always')),
  trigger_value text not null default '',
  applies_to text[] not null default '{website,automation,ai,custom,other}',
  is_active boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  page text not null default 'pricing',
  question text not null,
  answer text not null,
  is_published boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- testimonials -------------------------------------------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  designation text not null default '',
  body text not null,
  image_url text,
  is_published boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- quotations (private) -----------------------------------
create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique
    default ('Q-' || to_char(now() at time zone 'utc','YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6))),
  status text not null default 'new' check (status in ('new','pending','accepted','rejected','completed')),
  communication_status text not null default 'not_contacted' check (communication_status in ('not_contacted','contacted','awaiting_client','in_discussion','closed')),
  -- customer
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  company_name text,
  -- project
  project_name text,
  business_type text,
  project_description text,
  timeline text,
  existing_website text,
  reference_websites text,
  budget_range text,
  package_slug text not null,
  package_name text not null,
  maintenance_plan_slug text,
  custom_requirements text,
  -- calculation snapshot
  selections jsonb not null default '{}'::jsonb,
  breakdown jsonb not null default '{}'::jsonb,
  one_time_total numeric(12,2),
  monthly_total numeric(12,2),
  requires_manual_review boolean not null default false,
  -- owner fields
  final_price numeric(12,2),
  internal_notes text not null default '',
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists quotations_status_idx on public.quotations (status, created_at desc);
create index if not exists quotations_created_idx on public.quotations (created_at desc);

create table if not exists public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  kind text not null check (kind in ('base','addon','included','adjustment','maintenance','manual')),
  label text not null,
  quantity int not null default 1,
  unit_price numeric(12,2),
  total numeric(12,2),
  note text not null default '',
  display_order int not null default 0
);
create index if not exists quotation_items_quote_idx on public.quotation_items (quotation_id, display_order);

-- ---------- enquiries (private) ------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  is_read boolean not null default false,
  is_archived boolean not null default false,
  internal_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists enquiries_inbox_idx on public.enquiries (is_archived, is_read, created_at desc);

-- ---------- CV, media, logs, rate limits ---------------------------
create table if not exists public.cv_documents (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null,
  public_url text not null,
  filename text not null,
  size_bytes bigint,
  is_active boolean not null default false,
  download_count bigint not null default 0,
  uploaded_at timestamptz not null default now()
);
-- only one active CV
create unique index if not exists cv_documents_one_active on public.cv_documents (is_active) where is_active;

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null,
  path text not null,
  url text not null,
  filename text not null,
  mime_type text,
  size_bytes bigint,
  width int,
  height int,
  alt_text text not null default '',
  folder text not null default 'general',
  created_at timestamptz not null default now(),
  unique (bucket, path)
);
create index if not exists media_assets_folder_idx on public.media_assets (folder, created_at desc);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists activity_logs_created_idx on public.activity_logs (created_at desc);

create table if not exists public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits int not null default 0
);

-- Atomic fixed-window rate limiter (callable only with the service role).
create or replace function public.check_rate_limit(p_key text, p_max int, p_window_seconds int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hits int;
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update
    set window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end,
        hits = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end
  returning hits into v_hits;
  -- opportunistic cleanup
  if random() < 0.02 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;
  return v_hits <= p_max;
end $$;
revoke all on function public.check_rate_limit(text,int,int) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text,int,int) to service_role;

create or replace function public.increment_cv_download()
returns void
language sql
security definer
set search_path = public
as $$
  update public.cv_documents set download_count = download_count + 1 where is_active;
$$;
revoke all on function public.increment_cv_download() from public, anon, authenticated;
grant execute on function public.increment_cv_download() to service_role;

-- ---------- updated_at triggers ------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'site_settings','homepage_content','about_content','education','achievements','skills','projects','services',
    'pricing_packages','pricing_features','maintenance_plans','pricing_rules','faqs','testimonials','quotations','enquiries'
  ] loop
    execute format('drop trigger if exists trg_%1$s_updated on public.%1$s', t);
    execute format('create trigger trg_%1$s_updated before update on public.%1$s for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- Only one pricing package/maintenance plan flagged recommended per group is a UI concern; no constraint.
