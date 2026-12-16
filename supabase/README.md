# Supabase setup

Everything the site needs in the database is in this folder. You never create tables or policies by hand.

| File | What it is |
|---|---|
| `migrations/20260101000001_core_schema.sql` | All tables, constraints, indexes, triggers, `is_owner()`, rate limiter |
| `migrations/20260101000002_rls_policies.sql` | Row Level Security on every table |
| `migrations/20260101000003_storage.sql` | Storage buckets + storage policies |
| `seed.sql` | Initial editable content (re-runnable, never overwrites your edits) |
| `setup.sql` | **Consolidated** = the three migrations + seed in one file (regenerate with `npm run build:sql`) |
| `owner.sql` | Authorises your email as the site owner (run once, after step 3) |

## Step-by-step

### 1. Create the project
1. Go to <https://supabase.com> → **New project**. Choose a region near your visitors (e.g. Singapore) and a strong database password.
2. Wait until the project is ready.

### 2. Run the database setup
1. Open **SQL Editor → New query**.
2. Paste the entire contents of `supabase/setup.sql` and click **Run**. It is safe to run again.
   *(Alternative: run the three files in `migrations/` in order, then `seed.sql`.)*

### 3. Create your owner login (no public registration)
1. **Authentication → Providers → Email**: keep Email enabled, and turn **OFF "Allow new users to sign up"** (Authentication → Sign In / Providers → *User Signups*). This blocks public registration.
2. **Authentication → Users → Add user → Create new user**. Enter your email and a strong password, and tick **Auto Confirm User**.
3. **Authentication → URL Configuration**: set *Site URL* to your Vercel URL (you can change it after deploy).

### 4. Authorise yourself as owner
Open `supabase/owner.sql`, replace `you@example.com` with **the exact email from step 3**, paste it into the SQL Editor and run it.

This inserts your email into `owner_allowlist`. That table is unreadable through the API. Admin access is decided in the database by `public.is_owner()`, which checks the signed-in user's email against this list and requires a confirmed email. Without this step nobody can use the admin, even with a valid login.

### 5. Copy your keys
**Project Settings → API**:
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon` / publishable key → `NEXT_PUBLIC_SUPABASE_ANON_KEY` (safe to expose)
- `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (**secret**, server only, never commit it)

### 6. Verify
In **Storage** you should see buckets `public-media`, `site-assets`, `cv` (public) and `private-admin` (private). In **Table Editor**, every table should show RLS enabled.

## Security model (summary)
- Visitors (`anon`) can only `SELECT` published/active content. They have **no** privileges on `quotations`, `quotation_items`, `enquiries`, `media_assets`, `activity_logs`, `rate_limits` or `owner_allowlist`.
- Visitors cannot insert quotations or enquiries directly. Submissions go through `/api/quotation` and `/api/contact`, which validate, rate-limit, **recalculate the price from the database**, then write with the service-role key on the server.
- The owner (verified by `is_owner()`) has full access via RLS policies. Admin pages additionally re-verify the owner on the server for every request and every action.
- Storage: only the owner can write to any bucket; public buckets are readable by URL but cannot be listed anonymously; `private-admin` is never public.

## Changing the owner later
Insert the new email into `owner_allowlist` and delete the old one:
```sql
insert into public.owner_allowlist (email) values ('new@example.com');
delete from public.owner_allowlist where email = 'old@example.com';
```


## Table grants (important on new Supabase projects)
Newer Supabase projects do NOT expose new `public` tables to the API automatically. Without GRANTs every request fails with
`42501 permission denied`, so the site shows no projects and the admin crashes. `setup.sql` now includes
`migrations/20260101000004_grants.sql` which grants the minimum needed (anon: read public content only; authenticated: owner-managed
tables, rows still limited by RLS; private tables never exposed to anon). If you already ran an older setup.sql, run `setup.sql` again (safe to re-run), then redeploy.
