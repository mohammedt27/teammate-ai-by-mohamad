<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep the landing experience in reusable frontend sections with bilingual copy and typed demonstration projects; this isolates future service integration without simulating authentication.
- Use explicit preview dialogs for unavailable account and team actions; no credentials or user data are collected until real services are connected.
- Centralize scroll parallax, ambient motion, and interactive card motion in `src/components/motion/` using a single rAF scroll loop and CSS custom properties so animations stay GPU-composited, mobile-dampened, and reduced-motion safe without extra dependencies.
- Keep the campus drawing and its typed legend/coordinate overlays separate from the landing page; image-space SVG coordinates preserve alignment and the shared zoom library handles touch navigation without inferring architectural dimensions.
- Manage platform-wide native fullscreen and route transitions at `src/routes/__root.tsx` via `FullscreenProvider` and `PageTransition` so fullscreen persists across internal routes, paired with manifest-only standalone PWA support (no app-shell service worker).
