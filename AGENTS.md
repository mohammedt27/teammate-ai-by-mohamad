## Application architecture

- Keep the landing experience in reusable frontend sections with bilingual copy and typed demonstration projects; this isolates future service integration without simulating authentication.
- Co-founder attribution ("Mohammed Tareq & Mumin Mohammed" / "محمد طارق ومومن محمد", "Co-Founders" / "المؤسسان المشاركان") is a permanent branding requirement in the About section, footer, route metadata, and docs.
- Language state (Arabic RTL default / English LTR) lives in `src/components/language/language-provider.tsx`, persisted to `localStorage` + cookie with `?lang=` override; read it via `useLanguage()` rather than local state.
- Account actions (sign-up, log-in, password recovery, session) go through Supabase Auth (`src/lib/supabase.ts`, `src/components/auth/`); collect credentials only there. Keep explicit preview dialogs for actions whose backend is not connected yet (e.g. team actions).
- Centralize scroll parallax, ambient motion, and interactive card motion in `src/components/motion/` using a single rAF scroll loop and CSS custom properties so animations stay GPU-composited, mobile-dampened, and reduced-motion safe without extra dependencies.
- Keep the campus drawing and its typed legend/coordinate overlays separate from the landing page; bundle the drawings in `public/campus/` (no external asset host) and keep image-space SVG coordinates so alignment is preserved and the shared zoom library handles touch navigation without inferring architectural dimensions.
- Manage platform-wide native fullscreen and route transitions at `src/routes/__root.tsx` via `FullscreenProvider` and `PageTransition` so fullscreen persists across internal routes, paired with manifest-only standalone PWA support (no app-shell service worker).
