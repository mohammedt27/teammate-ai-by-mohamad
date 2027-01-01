# TEAMMATE AI

TEAMMATE AI is an Arabic-first, bilingual landing experience for an independently developed collaboration platform. It introduces project discovery, skills-based teammate matching, university communities, and balanced team formation.

## Co-founders and ownership

**Mohammed Tareq (محمد طارق) & Mumin Mohammed (مومن محمد)** — Co-Founders and Original Creators of TEAMMATE AI.

The co-founder attribution is a permanent branding and authorship requirement. Both names appear in the About section, website footer, and route metadata and must remain present in future design improvements.

© 2026 TEAMMATE AI. All Rights Reserved.

Co-Founded, Created, Designed & Developed by Mohammed Tareq & Mumin Mohammed.

## Experience

- Arabic RTL by default, with an English LTR switch persisted in `localStorage` and a cookie (`?lang=ar|en` overrides the saved choice for shareable links).
- Responsive dark interface built with semantic design tokens.
- Interactive collaboration network, expandable feature panels, project filters, and project detail dialogs.
- Demonstration dashboard with selectable teammate profiles, matching scores, and team composition.
- Interactive Innovation Radar and a source-faithful Digital Campus second-floor explorer (26 locations on locally bundled architectural drawings).
- Scroll-triggered motion and reduced-motion support.
- Real account creation, log-in, Google sign-in, and password recovery via Supabase Auth; honest preview dialogs for landing actions whose backend is not connected yet (e.g. team actions).
- Authenticated `/workspace` (noindex) backed by Supabase: bilingual profile onboarding and editing, real project/team creation, editing, and status updates, project search and category filters, applying and withdrawing pending applications, leaving teams, deterministic skills-based teammate matching with explainable reasons, and application review.
- Bilingual 404/error screens, canonical + `hreflang` metadata, Open Graph cover, and sitemap.

## Supabase setup (Auth + product data)

Account and workspace actions go through Supabase (`src/lib/supabase.ts`, `src/components/auth/`, `src/lib/product/`). The landing experience works without credentials and shows a "not configured" notice in the auth dialog and workspace until they are provided.

1. Create a Supabase project and copy `.env.local.example` to `.env.local` (git-ignored):

   ```sh
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   # Optional: canonical origin used in SEO tags and sitemap
   VITE_SITE_URL=https://your-domain.example
   ```

2. Apply all migrations in `supabase/migrations/` in chronological order with `supabase db push` (using `SUPABASE_DB_URL`) or paste them into the Supabase SQL Editor. The base migration creates `profiles`, `projects`, `project_members`, and `project_applications`, the `auth.users` → `profiles` trigger, owner/capacity triggers, indexes, and Row Level Security policies; the follow-up migration adds the RLS policy allowing applicants to withdraw their own pending applications.

3. In Supabase **Authentication → URL Configuration**, add your site origin to **Site URL** and **Redirect URLs** (e.g. `http://localhost:3000/**` and `https://your-domain.example/**`). This is required for email confirmation, password reset links, and Google OAuth redirects.

4. To enable **Continue with Google**, configure the Google provider under **Authentication → Providers** and set the Supabase callback URL in Google Cloud Console.

5. For deployment (e.g. Vercel), add the same `VITE_*` variables under Project Settings → Environment Variables.

The anon key is public by design; user data is protected by the Row Level Security policies in the migration. Never put a service-role key in `VITE_*` variables.

## Data status

The landing page's projects, teammate cards, and matching scores are typed demonstration data (`src/components/landing/content.ts`). The `/workspace` route uses only live Supabase data when configured; otherwise it displays an explicit setup notice and never renders demo records. Teammate matching in the workspace is a deterministic, explainable skill/interest scoring algorithm (`src/lib/product/matching.ts`) — no external AI analysis is claimed. There is no official contact service connected yet.

## Development

The project uses Bun, TanStack Start, React, TypeScript, Tailwind CSS v4, and Vitest. `bun.lock` is the single lockfile.

```sh
bun install
bun run dev
bun run typecheck
bun run lint
bun run test
bun run build
```

The landing experience is organized into reusable sections under `src/components/landing/`. Bilingual content and typed demonstration data live in `content.ts`; presentation tokens and motion styles live in `src/styles.css`. Campus drawings are bundled in `public/campus/`. The typed data layer (`src/lib/product/`) and SQL migration (`supabase/migrations/`) back the bilingual workspace under `src/components/workspace/`; Vitest covers scoring, validation, and repository behavior with an in-memory Supabase client stub.
