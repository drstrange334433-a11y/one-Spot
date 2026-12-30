# 05 — Backend Schema (planning only; ChatGPT creates it in Supabase later)

All tables in `public`, RLS **enabled**, timestamps `timestamptz default now()`.

## Tables
**profiles**: id uuid PK → auth.users on delete cascade; full_name text; email text not null; status text not null default 'active' check (active, suspended); theme text default 'system' check (light, dark, system); created_at; updated_at
**admins**: user_id uuid PK → auth.users on delete cascade; created_at
**categories**: slug text PK; name text; color text; sort_order int
**tools**: slug text PK; name text; description text; category_slug text → categories; route text unique; is_enabled bool default true; is_featured bool default false; sort_order int; created_at; updated_at
**favorites**: user_id uuid → profiles cascade; tool_slug text → tools cascade; created_at; PK(user_id, tool_slug)
**short_links**: id uuid PK default gen_random_uuid(); code text unique not null; destination_url text not null; owner_id uuid null → profiles cascade; has_password bool default false; expires_at timestamptz null; status text default 'active' check (active, disabled); click_count bigint default 0; created_at; updated_at
**short_link_secrets**: link_id uuid PK → short_links cascade; password_hash text not null
**link_clicks**: id bigint identity PK; link_id uuid → short_links cascade; clicked_at; country_code text; device_type text check (mobile, desktop, tablet); referrer_domain text
**reports**: id uuid PK; link_id uuid null → short_links on delete set null; short_url text; reason text; details text; reporter_email text; status text default 'open' check (open, dismissed, actioned); created_at; resolved_at; resolved_by uuid
**blocked_domains**: domain text PK (lowercase); created_by uuid; created_at
**messages**: id uuid PK; type text check (contact, tool_request); name text; email text; body text; status text default 'open' check (open, resolved); created_at; resolved_at; resolved_by uuid
**images**: id uuid PK; owner_id uuid → profiles cascade; storage_path text unique; size_bytes int; mime_type text; expires_at timestamptz; created_at
**settings** (single row, id int PK check (id = 1)): anon_rate_limit_per_min int 10; user_rate_limit_per_min int 60; ai_daily_limit_anon int 5; ai_daily_limit_user int 25; max_upload_mb int 5; announcement_text text; announcement_enabled bool false; updated_at
**usage_counters**: bucket text; key_hash text; window_start timestamptz; count int; PK(bucket, key_hash, window_start)
**tool_runs**: tool_slug text → tools cascade; day date; runs bigint default 0; PK(tool_slug, day)

## Indexes
short_links(owner_id, created_at desc); link_clicks(link_id, clicked_at); reports(status, created_at desc); messages(status, created_at desc); images(expires_at); images(owner_id); tools(category_slug, sort_order)

## Functions and triggers
- `is_admin()` — security definer, fixed search_path, true if auth.uid() is in admins
- Trigger on auth.users insert → profiles row
- Trigger to maintain `updated_at`
- `check_rate_limit(p_bucket text, p_key_hash text, p_limit int, p_window_seconds int) returns boolean` (atomic)
- `record_click(p_link_id uuid, p_country text, p_device text, p_referrer text)` (insert + increment)
- `increment_tool_run(p_slug text)`
The last three: execute granted to service_role only.

## RLS (anon / authenticated; service_role bypasses)
| Table | Select | Write |
|---|---|---|
| categories, tools, settings | everyone | admin |
| profiles | own or admin | own update of full_name, theme only (column grants); status changes only via Worker |
| admins | own row | none from client (add first admin in SQL) |
| favorites | own | own insert/delete |
| short_links | own or admin | admin update of status; all else via Worker |
| short_link_secrets, usage_counters | none | none |
| link_clicks | owner of link or admin | none |
| reports, messages | admin | admin update; inserts via Worker |
| blocked_domains | admin | admin |
| images | own or admin | none (Worker) |
| tool_runs | admin | none |

## Storage
Bucket `images`: public read, no client write policies (Worker uploads), 5 MB, png/jpeg/webp/gif. Path `<owner_id>/<uuid>.<ext>`.

## Auth
Email+password with email confirmation, Google provider, reset redirect `<site>/reset-password`; add the site URL to allowed redirects.

## Seed data
6 categories (links, pdf, image, text, utilities, ai), 21 tools from the PRD, one settings row. Reserved aliases (in shared code): api, tools, search, category, login, reset-password, dashboard, account, report, contact, privacy, terms, admin, assets.
