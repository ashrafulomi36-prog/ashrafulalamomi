-- =====================================================================
-- 002 ROW LEVEL SECURITY
-- Principle: visitors read published/active public content only.
-- Everything else is owner-only via public.is_owner() (server-verified, allowlist-based).
-- Public submissions (quotations, enquiries) have NO anon insert policy: they go through
-- server API routes that validate, rate-limit, recalculate prices and write with the service role.
-- =====================================================================

do $$
declare t text;
begin
  foreach t in array array[
    'owner_allowlist','site_settings','homepage_content','about_content','education','achievements','skills',
    'project_categories','projects','project_images','services','service_features',
    'pricing_packages','pricing_features','maintenance_plans','pricing_rules','faqs','testimonials',
    'quotations','quotation_items','enquiries','cv_documents','media_assets','activity_logs','rate_limits'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ---- owner: full access on every table except allowlist/rate_limits (never exposed) ----
do $$
declare t text;
begin
  foreach t in array array[
    'site_settings','homepage_content','about_content','education','achievements','skills',
    'project_categories','projects','project_images','services','service_features',
    'pricing_packages','pricing_features','maintenance_plans','pricing_rules','faqs','testimonials',
    'quotations','quotation_items','enquiries','cv_documents','media_assets','activity_logs'
  ] loop
    execute format('drop policy if exists "owner full access" on public.%I', t);
    execute format('create policy "owner full access" on public.%I for all to authenticated using (public.is_owner()) with check (public.is_owner())', t);
  end loop;
end $$;

-- ---- public read policies (published / active only) ----
drop policy if exists "public read" on public.site_settings;
create policy "public read" on public.site_settings for select to anon, authenticated using (true);

drop policy if exists "public read" on public.homepage_content;
create policy "public read" on public.homepage_content for select to anon, authenticated using (true);

drop policy if exists "public read" on public.about_content;
create policy "public read" on public.about_content for select to anon, authenticated using (true);

drop policy if exists "public read" on public.education;
create policy "public read" on public.education for select to anon, authenticated using (is_published);

drop policy if exists "public read" on public.achievements;
create policy "public read" on public.achievements for select to anon, authenticated using (is_published);

drop policy if exists "public read" on public.skills;
create policy "public read" on public.skills for select to anon, authenticated using (is_published);

drop policy if exists "public read" on public.project_categories;
create policy "public read" on public.project_categories for select to anon, authenticated using (is_active);

drop policy if exists "public read" on public.projects;
create policy "public read" on public.projects for select to anon, authenticated using (is_published);

drop policy if exists "public read" on public.project_images;
create policy "public read" on public.project_images for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.is_published));

drop policy if exists "public read" on public.services;
create policy "public read" on public.services for select to anon, authenticated using (is_published);

drop policy if exists "public read" on public.service_features;
create policy "public read" on public.service_features for select to anon, authenticated
  using (exists (select 1 from public.services s where s.id = service_id and s.is_published));

drop policy if exists "public read" on public.pricing_packages;
create policy "public read" on public.pricing_packages for select to anon, authenticated using (is_active);

drop policy if exists "public read" on public.pricing_features;
create policy "public read" on public.pricing_features for select to anon, authenticated using (is_active);

drop policy if exists "public read" on public.maintenance_plans;
create policy "public read" on public.maintenance_plans for select to anon, authenticated using (is_active);

drop policy if exists "public read" on public.pricing_rules;
create policy "public read" on public.pricing_rules for select to anon, authenticated using (is_active);

drop policy if exists "public read" on public.faqs;
create policy "public read" on public.faqs for select to anon, authenticated using (is_published);

drop policy if exists "public read" on public.testimonials;
create policy "public read" on public.testimonials for select to anon, authenticated using (is_published);

drop policy if exists "public read" on public.cv_documents;
create policy "public read" on public.cv_documents for select to anon, authenticated using (is_active);

-- ---- defence in depth: strip table privileges from anon on private tables ----
revoke all on public.quotations, public.quotation_items, public.enquiries, public.media_assets,
              public.activity_logs, public.rate_limits, public.owner_allowlist from anon;
revoke all on public.rate_limits, public.owner_allowlist from authenticated;

-- ---- anon may never write to any content table ----
revoke insert, update, delete, truncate on
  public.site_settings, public.homepage_content, public.about_content, public.education, public.achievements,
  public.skills, public.project_categories, public.projects, public.project_images, public.services,
  public.service_features, public.pricing_packages, public.pricing_features, public.maintenance_plans,
  public.pricing_rules, public.faqs, public.testimonials, public.cv_documents
from anon;
