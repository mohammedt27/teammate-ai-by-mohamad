# Contributing to TEAMMATE AI

Thanks for helping improve TEAMMATE AI. Before you start, please note:

- **Co-founder attribution is permanent.** Keep "Mohammed Tareq & Mumin Mohammed (محمد طارق ومومن محمد)" as Co-Founders and Original Creators in the About section, footer, route metadata, and docs.
- **All rights reserved.** See [LICENSE.md](./LICENSE.md); contributions are reviewed and accepted at the founder's discretion.

## Local workflow

```sh
bun install --frozen-lockfile
bun run dev
bun run typecheck
bun run lint
bun test
bun run build
```

`bun.lock` is the single lockfile — do not commit `package-lock.json`, `yarn.lock`, or `pnpm-lock.yaml`. CI runs typecheck, lint, tests, and build on every push and pull request.

## Code conventions

- Keep landing content bilingual (`ar` RTL default, `en` LTR) in `src/components/landing/content.ts` or the matching feature module's copy file, and read the active language from `useLanguage()` (`src/components/language/language-provider.tsx`) instead of local state.
- Keep account actions in `src/components/auth/` via Supabase Auth. Never simulate credentials; keep explicit preview dialogs for features whose backend is not connected yet.
- Keep scroll parallax and ambient motion in `src/components/motion/` using the shared rAF loop, mobile dampening, and reduced-motion checks.
- Keep campus drawing overlays in image-space SVG coordinates and bundle drawing assets under `public/campus/` (no external asset host URLs).
- Add or update tests for new copy rules, data helpers, and auth flows.
