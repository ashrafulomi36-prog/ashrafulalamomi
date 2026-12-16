-- =====================================================================
-- 004 TABLE GRANTS (required on new Supabase projects)
-- Since 2026 Supabase no longer exposes new tables to the Data API automatically.
-- Without explicit GRANTs every API call fails with "42501 permission denied",
-- so no content shows on the site and the admin cannot load.
-- Grants decide whether a role may touch a table at all; RLS (migration 002)
-- still decides WHICH ROWS. Both are required. Safe to re-run.
-- =====================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Public, read-only content: visitors may SELECT (RLS limits to published/active rows).
grant select on
  public.site_settings, public.homepage_content, public.about_content, public.education, public.achievements,
  public.skills, public.project_categories, public.projects, public.project_images, public.services,
  public.service_features, public.pricing_packages, public.pricing_features, public.maintenance_plans,
  public.pricing_rules, public.faqs, public.testimonials, public.cv_documents
to anon;

-- Signed-in users get table access, but RLS only lets the verified owner through (public.is_owner()).
grant select, insert, update, delete on
  public.site_settings, public.homepage_content, public.about_content, public.education, public.achievements,
  public.skills, public.project_categories, public.projects, public.project_images, public.services,
  public.service_features, public.pricing_packages, public.pricing_features, public.maintenance_plans,
  public.pricing_rules, public.faqs, public.testimonials, public.cv_documents,
  public.quotations, public.quotation_items, public.enquiries, public.media_assets, public.activity_logs
to authenticated;

-- Server-side code (validated submissions, rate limiting, CV counter) uses the service role.
grant select, insert, update, delete on all tables in schema public to service_role;

-- NEVER exposed to anon/authenticated: owner_allowlist, rate_limits (no grants, RLS enabled, no policies).
revoke all on public.owner_allowlist, public.rate_limits from anon, authenticated;
-- Private tables stay invisible to visitors.
revoke all on public.quotations, public.quotation_items, public.enquiries, public.media_assets, public.activity_logs from anon;
