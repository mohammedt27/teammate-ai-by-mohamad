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
- Real account creation, log-in, Google sign-in, and password recovery via Supabase Auth; honest preview dialogs for actions whose backend is not connected yet (e.g. team actions).
- Bilingual 404/error screens, canonical + `hreflang` metadata, Open Graph cover, and sitemap.

## Authentication setup

Account actions go through Supabase Auth (`src/lib/supabase.ts`, `src/components/auth/`). The app works without credentials and shows a "not configured" notice in the auth dialog until they are provided.

1. Create a Supabase project and copy `.env.local.example` to `.env.local` (git-ignored):

   ```sh
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   # Optional: canonical origin used in SEO tags and sitemap
   VITE_SITE_URL=https://your-domain.example
   ```

2. In Supabase **Authentication → URL Configuration**, add your site origin to **Site URL** and **Redirect URLs** (e.g. `http://localhost:3000/**` and `https://your-domain.example/**`). This is required for email confirmation, password reset links, and Google OAuth redirects.

3. To enable **Continue with Google**, configure the Google provider under **Authentication → Providers** and set the Supabase callback URL in Google Cloud Console.

4. For deployment (e.g. Vercel), add the same `VITE_*` variables under Project Settings → Environment Variables.

The anon key is public by design; protect any future user data with Supabase Row Level Security policies.

## Data status

All projects, profiles, scores, and recommendations shown in the interface are demonstration data. No live AI analysis, project/team database, or official contact service is connected yet. Only authentication is backed by a live service when configured.

## Development

The project uses Bun, TanStack Start, React, TypeScript, Tailwind CSS v4, and Vitest. `bun.lock` is the single lockfile.

```sh
bun install
bun run dev
bun run typecheck
bun run lint
bun test
bun run build
```

The landing experience is organized into reusable sections under `src/components/landing/`. Bilingual content and typed demonstration data live in `content.ts`; presentation tokens and motion styles live in `src/styles.css`. Campus drawings are bundled in `public/campus/`. The structure is ready for future service integration without simulating unavailable functionality.
