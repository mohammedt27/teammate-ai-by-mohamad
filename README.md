# TEAMMATE AI

TEAMMATE AI is an Arabic-first, bilingual landing experience for an independently developed collaboration platform. It introduces project discovery, skills-based teammate matching, university communities, and balanced team formation.

## Founder and ownership

**Mohammed Tareq (محمد طارق)** — Founder, Original Creator, and Product Owner of TEAMMATE AI.

The founder attribution is a permanent branding and authorship requirement. It appears in the About section, website footer, and route metadata and must remain present in future design improvements.

© 2026 TEAMMATE AI. All Rights Reserved.

Created, Designed & Developed by Mohammed Tareq.

## Experience

- Arabic RTL by default, with an English LTR switch.
- Responsive dark interface built with semantic design tokens.
- Interactive collaboration network, expandable feature panels, project filters, and project detail dialogs.
- Demonstration dashboard with selectable teammate profiles, matching scores, and team composition.
- Scroll-triggered motion and reduced-motion support.
- Honest preview dialogs for unavailable account and contact actions; no credentials or personal data are collected.

All projects, profiles, scores, and recommendations shown in the interface are demonstration data. No live AI analysis, authentication, backend, or official contact service is connected.

## Development

The project uses TanStack Start, React, TypeScript, Tailwind CSS v4, and Vitest.

```sh
bun install
bun run dev
bun test
```

The landing experience is organized into reusable sections under `src/components/landing/`. Bilingual content and typed demonstration data live in `content.ts`; presentation tokens and motion styles live in `src/styles.css`. The structure is ready for future service integration without simulating unavailable functionality.
