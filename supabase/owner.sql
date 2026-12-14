-- =====================================================================
-- OWNER SETUP — run ONCE in the Supabase SQL editor, after creating your user.
-- Replace the email with the exact email of your Supabase Auth user.
-- =====================================================================
insert into public.owner_allowlist (email)
values (lower('you@example.com'))
on conflict (email) do nothing;
