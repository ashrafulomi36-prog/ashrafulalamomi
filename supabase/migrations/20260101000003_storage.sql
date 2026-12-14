-- =====================================================================
-- 003 STORAGE BUCKETS & POLICIES
-- public-media : project images, service images, testimonials, profile photo (public read)
-- site-assets  : logo, favicon, Open Graph image (public read)
-- cv           : the downloadable CV PDF (public read, PDF only)
-- private-admin: owner-only private uploads (NOT publicly readable)
-- Public buckets serve files by URL without any SELECT policy, which also prevents anonymous listing.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('public-media',  'public-media',  true,  5242880,  array['image/jpeg','image/png','image/webp','image/avif','image/gif']),
  ('site-assets',   'site-assets',   true,  2097152,  array['image/jpeg','image/png','image/webp','image/avif','image/x-icon','image/vnd.microsoft.icon']),
  ('cv',            'cv',            true,  10485760, array['application/pdf']),
  ('private-admin', 'private-admin', false, 20971520, null)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "owner manage storage objects" on storage.objects;
create policy "owner manage storage objects" on storage.objects
  for all to authenticated
  using (bucket_id in ('public-media','site-assets','cv','private-admin') and public.is_owner())
  with check (bucket_id in ('public-media','site-assets','cv','private-admin') and public.is_owner());
