# 02 — Technical Requirements Document

## Stack
React + TypeScript + Vite, React Router, Tailwind CSS (build-time, **not** the CDN used in the Stitch HTML), Supabase (Postgres, Auth, Storage), one Cloudflare Worker serving static assets plus `/api/*`, Cloudflare Workers AI through AI Gateway.

## UI base
Source of truth: Google Drive file `OneSpotTools_UI_Stitch.zip`. See `04_UI_UX_Design_Brief.md`.
Convert each `code.html` into React components: keep markup structure and classes; move the shared Tailwind config into `tailwind.config`; extract Header, Footer, AdminSidebar, ToolCard, Modal, Toast, AiAssistantButton, AiAssistantPanel; replace static data and demo scripts with real state.

## Folder structure
```
src/ app/ components/ layouts/ pages/ tools/<slug>/ services/ lib/supabase.ts hooks/ types/
worker/ index.ts routes/ lib/
shared/ (types, reserved words, validation used by both)
public/
wrangler.jsonc  .npmrc  package.json  package-lock.json  .env.example
```

## Supabase
Client uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Auth: email+password, Google, password reset, persisted session. Table and column names exactly as in `05_Backend_Schema.md`. The database does not exist yet; code must show a friendly "not configured" state and never crash when variables are missing.

## Worker API (all JSON; errors `{ "error": { "code", "message" } }`)
The Worker verifies the Supabase access token (`Authorization: Bearer`) where login is needed, and uses the service role key only server-side.

| Method and path | Auth | Purpose |
|---|---|---|
| POST /api/links | optional | create short link |
| PATCH /api/links/:id | owner | edit destination, alias, expiry, password |
| DELETE /api/links/:id | owner | delete |
| POST /api/links/resolve | none | `{code, password?, referrer}` → destination or `password_required` / `expired` / `disabled` / `not_found`; records the click |
| POST /api/reports | none | abuse report |
| POST /api/messages | none | contact or tool request |
| POST /api/images | user | validate type/size, upload, insert row |
| DELETE /api/images/:id | owner | delete file and row |
| POST /api/ai/assistant | optional | returns `{reply, tool_slug}`; slug must be an enabled tool |
| POST /api/ai/text | optional | `{action: summarize|translate|grammar, text, options}`, max 8,000 chars |
| GET /api/ai/quota | optional | remaining daily uses |
| POST /api/tools/run | optional | `{tool_slug}` usage counter |
| DELETE /api/account | user | delete own account and data |
| PATCH /api/admin/users/:id | admin | `{status}` |

Scheduled (cron, daily): delete expired images and old `usage_counters`.

## Short links
The SPA route `/:code` calls `/api/links/resolve`, then redirects with `window.location.replace`. Country comes from `request.cf.country`, device from User-Agent. The displayed short link is `window.location.origin + "/" + code`, never a hardcoded domain.

## Browser tool libraries
- PDF: `pdf-lib`, `pdfjs-dist`. Compress re-renders pages as JPEG and rebuilds; tell the user selectable text is lost.
- QR: `qrcode` (PNG, SVG, centre logo with high error correction).
- Background remover: `@huggingface/transformers` with a model whose licence allows commercial use. Record the licence in the README. Do not use non-commercial or AGPL packages.
- Passport photo: canvas crop and 4×6 sheet at 300 DPI.
- Text, converter, BMI, password (use `crypto.getRandomValues`): plain TypeScript.

## Security
RLS on every table; no service role key in client or repo; server-side validation of all input; block `javascript:`/`data:` URLs; link passwords hashed with PBKDF2-SHA256 (100,000 iterations, random salt); rate limits keyed by salted IP hash; admin checks on server and RLS, not only UI; render user text safely.

## AI (finalised in the separate AI Gateway step)
Build the UI, endpoints, quota check and a provider interface now. If the `AI` binding is missing, return `ai_not_configured` and show a friendly message. Never fake AI answers.

## Cloudflare deployment
Build `npm run build`, output `dist`. SPA fallback comes from wrangler (do **not** add a `/* /index.html 200` `_redirects` rule):
```jsonc
{
  "name": "onespot-tools",
  "main": "./worker/index.ts",
  "compatibility_date": "<build date>",
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS",
    "not_found_handling": "single-page-application",
    "run_worker_first": ["/api/*"]
  },
  "triggers": { "crons": ["0 3 * * *"] }
}
```
Repo must have `package-lock.json`, no `bun.lock`/`bun.lockb`, and root `.npmrc` with `legacy-peer-deps=true`.

## Environment variables (complete list)
| Name | Where | Secret |
|---|---|---|
| VITE_SUPABASE_URL | build variable | no |
| VITE_SUPABASE_PUBLISHABLE_KEY | build variable | no |
| SUPABASE_URL | Worker runtime | no |
| SUPABASE_SERVICE_ROLE_KEY | Worker secret | **yes** |
| IP_HASH_SALT | Worker secret | **yes** |
| AI_GATEWAY_ID | Worker runtime | no |

`AI` is a Workers AI binding in wrangler (added in the AI step), not a variable.
