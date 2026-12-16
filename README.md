# Ashraful Alam Omi — Portfolio & Digital Solutions Studio

A fast, server-rendered portfolio + services + pricing + quotation platform with a private CMS, built with Next.js (App Router), TypeScript, Tailwind CSS v4, Framer Motion, Supabase (Postgres, Auth, Storage, RLS) and deployed on Vercel.

**Public site:** Home · Selected Work (+ case studies) · Services · Pricing · Quotation builder · About (+ CV) · Contact
**Private admin (`/control-room`):** Overview · Projects · Homepage · About · Services · Pricing · Quotations · Enquiries · Testimonials · Media · Settings · Feature manager

All content, prices, services, project data and images are managed from the admin and stored in Supabase. No code edits are needed for normal updates.

---

## Quick start

```bash
npm install
cp .env.example .env.local      # fill in the values (see below)
npm run dev                     # http://localhost:3000
```
Before the app can show content you must set up Supabase — follow **[supabase/README.md](supabase/README.md)** (≈10 minutes).

## Environment variables

| Variable | Public? | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | public | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | yes | Anon/publishable key (protected by RLS) |
| `NEXT_PUBLIC_SITE_URL` | public | recommended | Canonical URL for sitemap / Open Graph, e.g. `https://yourname.vercel.app` |
| `SUPABASE_SERVICE_ROLE_KEY` | **SECRET** | yes | Server-only. Used for validated quotation/contact submissions, rate limiting, CV download counting |
| `OWNER_EMAIL` | secret | optional | Default recipient of notification emails (does **not** grant admin access) |
| `RATE_LIMIT_SALT` | secret | recommended | Random string used to hash visitor IPs for rate limiting |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | public / secret | optional | Cloudflare Turnstile bot protection (leave blank to use honeypot + rate limit only) |
| `RESEND_API_KEY`, `NOTIFY_EMAIL_TO`, `NOTIFY_EMAIL_FROM` | secret | optional | Email notification of new quotations/enquiries via [Resend](https://resend.com) |
| `NOTIFY_WEBHOOK_URL`, `NOTIFY_WEBHOOK_SECRET` | secret | optional | Webhook notification (e.g. an **n8n** Webhook node). Secret is sent as `X-Webhook-Secret` |

Never commit `.env*` files. `.gitignore` already excludes them.

## Push to GitHub
```bash
cd portfolio-studio
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```
(Create the empty repository on github.com first. Do not add a README there, to avoid a merge conflict.)

## Deploy on Vercel
1. <https://vercel.com/new> → **Import** your GitHub repository. Framework is auto-detected as Next.js; keep the defaults.
2. Under **Environment Variables**, add everything from the table above (at minimum the three Supabase variables and `NEXT_PUBLIC_SITE_URL`).
3. **Deploy**.
4. Back in Supabase → **Authentication → URL Configuration**, set *Site URL* to your Vercel URL.
5. Open `https://<your-site>/control-room`, sign in with the owner account, and start editing.

> If you deploy before the Supabase variables exist, add them and **redeploy** (Deployments → ⋯ → Redeploy).

## First things to do in the admin
1. **About page → CV file**: upload your PDF. The *Download CV* buttons stay hidden until a CV exists.
2. **Settings → Contact**: check email/phone/LinkedIn; add your GitHub URL and WhatsApp number.
3. **About page → Content**: upload a profile photo.
4. **Projects**: add cover images/screenshots; fill *Problem / Solution / Key features / Challenges* only with details you have verified; add GitHub links. Publish when ready.
5. **About page → Skills**: only skills you are comfortable claiming are published; the rest are hidden placeholders.
6. **Pricing → Maintenance plans**: fill in *Included working hours / scope* for each plan.
7. **Pricing → Quotation add-ons**: n8n and AI add-ons are intentionally unpriced (they show “Manual assessment”); set prices if you want them calculated automatically.

## How quotations are calculated
`Estimated one-time price = base package + selected add-ons + enabled complexity adjustments`
- Add-ons already included in the chosen package are shown as *Included* and never charged.
- Monthly maintenance is shown separately and never added to the one-time total.
- Custom requirements and unpriced options are flagged **Requires manual assessment** and add nothing to the number.
- Rules in *Pricing → Complexity & charges* are disabled by default; nothing is added silently.
- The browser shows a live estimate, but on submission the **server recomputes the price from the database** and stores that result. The browser's number is never trusted.
- The engine lives in `src/lib/pricing/engine.ts` and is unit-tested: `npm test`.

## Project structure
```
src/app/(public)/       public pages (static/ISR, revalidated on admin save)
src/app/(admin)/control-room/   private admin (dynamic, no-store) + server actions
src/app/api/            quotation, contact, CV download routes
src/components/         ui · layout · portfolio · pricing · quotation · admin
src/lib/                supabase clients · auth (owner check) · pricing engine · admin definitions
src/proxy.ts            session refresh + noindex for /control-room
supabase/               migrations · seed · setup.sql · owner.sql · README
```
The admin forms and the server-side validation are both generated from the same definitions in `src/lib/admin/resources.ts`, so adding a field is a one-place change.

## Performance notes
- Public pages are statically generated with hourly ISR; saving in the admin purges the cache immediately (`updateTag` + `revalidatePath`).
- Fonts (Fraunces, Inter) are self-hosted, subset, `display: swap`. Hero is pure server HTML/CSS/SVG — no JS needed for first paint.
- Framer Motion is loaded through `LazyMotion` (small bundle); animations respect `prefers-reduced-motion`.
- The admin bundle is separate (its own route group); nothing from it ships to public pages.
- Uploaded images are resized and converted to WebP in the browser, and served through `next/image` (AVIF/WebP, responsive sizes, lazy-loaded below the fold).

## Scripts
`npm run dev` · `npm run build` · `npm start` · `npm run lint` · `npm run typecheck` · `npm test` · `npm run build:sql`

## Verification status
See the delivery summary for what was tested in this build and what still needs to be tested with your own Supabase credentials (Auth sign-in, Storage uploads, live notifications).


## Troubleshooting
- **No projects / admin errors**: re-run `supabase/setup.sql` (includes table grants), then redeploy on Vercel.
- **404 on every page on Vercel**: Project Settings → General → Framework Preset must be *Next.js* and Root Directory must be the folder containing `package.json`. Check the latest deployment actually succeeded.
- **Menu icon (three lines)** fixed: the mobile menu no longer renders inside the blurred header.


## 3D / WebGL front end
The public site has a persistent WebGL scene (`src/components/three/`): ~38k GPU particles (custom GLSL) that morph between shapes
as you scroll and navigate (name → torus knot → wave field → sphere) and repel from the pointer. Also: Lenis smooth scroll, custom cursor,
intro curtain, pinned 3D project reel (`WorkReel`), stacked capability cards with CSS-3D visuals (`CapStack`), kinetic marquees, text-decode headings.
- Starts ~1.8 s after load so it never blocks first paint. Disabled automatically for reduced-motion, Save-Data and no-WebGL devices (the CSS design remains).
- Fewer particles on phones / low-memory devices. Tune counts in `SceneRoot.tsx`, shapes in `shapes.ts`, colours/behaviour in `Particles.tsx`.
- Stack added: `three`, `@react-three/fiber`, `lenis`.


## What the owner can change from the admin (/control-room → Settings)
- **Look & motion:** accent colour (also tints the 3D particles), animation speed (fast / normal / off), short-text mode, 3D background on/off, the word the particles form, particle amount, intro curtain, custom cursor, smooth scrolling.
- **Home page layout:** show/hide the role line, skills banner and numbers strip; rename the numbers and section headings; edit the role line. Section visibility and all hero/capability/CTA copy are under *Homepage*.
- **Page headings:** title and intro for Work, Services, Pricing, Quote, About and Contact.
- **Menu labels** and header button text, navigation visibility, contact details, footer, SEO, quotation wording, logo/favicon.
- Projects, services, pricing, skills, achievements, FAQs, testimonials, media and the CV have their own admin sections.
Public pages cache for up to an hour but are refreshed immediately when you save in the admin.
