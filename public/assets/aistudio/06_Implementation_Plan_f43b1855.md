# 06 — Implementation Plan (internal build order, do it all in one go)

Read 01–05 and `OneSpotTools_UI_Stitch.zip` first. Use the Zip code as the UI base (04).

1. Project setup: Vite React TS, Tailwind with Zip config, router, `.npmrc`, `.env.example`, wrangler.jsonc.
2. Design system: tokens, theme (light/dark/system), Header, Footer, AdminSidebar, ToolCard, Modal, Toast, form fields.
3. Public pages: Home, All Tools, Search, Category, Contact, Report, Legal, Not Found (tool registry in `shared/` matching the seed data).
4. Browser tools: PDF (6), background remover, passport photo, text (3), converter, BMI, password, QR, WhatsApp.
5. Supabase layer: client, types matching 05, auth pages, guards, favorites, settings.
6. Worker: API from 02, validation, rate limits, short links, redirect states, images, cron.
7. User area: Dashboard, My Links, Analytics, Account.
8. Admin: 6 screens with real data.
9. AI: assistant panel and 3 AI tools against the provider interface; "not configured" state.
10. Polish and QA.

Also include in the repo: `supabase/schema.sql` matching 05 exactly (not executed now), and a README with setup, variables and library licences.

## Testing checkpoints
- `npm run build` passes with no TypeScript errors and outputs `dist`
- Refresh on any route works
- Each browser tool tested with a real input; error cases handled
- Missing env vars do not crash the app
- No demo controls, sample numbers, `onespot.example` links or CDN Tailwind remain
- Compare every screen with the Zip at 390px and 1440px, light and dark
- No secret in client bundle or repo

## Final checklist
36 screens • 21 tools • guards work • RLS SQL covers every table • package-lock.json present • no bun.lock
