-- OneSpot Tools — Supabase PostgreSQL Schema
-- Mirrors 05_Backend_Schema.md with RLS, functions, triggers, and v1 seed data.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  is_disabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tools (
  slug text primary key,
  name text not null,
  category text not null check (category in ('links', 'pdf', 'image', 'text', 'utilities', 'ai')),
  is_enabled boolean not null default true,
  run_count bigint not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.short_links (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  target_url text not null,
  user_id uuid references auth.users (id) on delete set null,
  password_hash text,
  password_salt text,
  expires_at timestamptz,
  is_disabled boolean not null default false,
  click_count bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_short_links_user on public.short_links (user_id, created_at desc);

create table if not exists public.link_clicks (
  id bigserial primary key,
  link_id uuid not null references public.short_links (id) on delete cascade,
  clicked_at timestamptz not null default now(),
  country text not null default 'Unknown',
  referrer text not null default 'Direct',
  device text not null default 'Desktop'
);

create index if not exists idx_link_clicks_link on public.link_clicks (link_id, clicked_at desc);

create table if not exists public.hosted_images (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 5242880),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  tool_slug text not null references public.tools (slug) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, tool_slug)
);

create table if not exists public.abuse_reports (
  id uuid primary key default gen_random_uuid(),
  target_url text not null,
  reason text not null,
  details text not null default '',
  reporter_email text not null default '',
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null default 'General',
  message text not null,
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.blocked_domains (
  domain text primary key,
  reason text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.usage_buckets (
  id bigserial primary key,
  scope text not null,
  actor_hash text not null,
  day date not null default current_date,
  count integer not null default 0,
  unique (scope, actor_hash, day)
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.tools enable row level security;
alter table public.short_links enable row level security;
alter table public.link_clicks enable row level security;
alter table public.hosted_images enable row level security;
alter table public.favorites enable row level security;
alter table public.abuse_reports enable row level security;
alter table public.contact_messages enable row level security;
alter table public.blocked_domains enable row level security;
alter table public.site_settings enable row level security;
alter table public.usage_buckets enable row level security;

-- Helper: admin check
create or replace function public.is_admin(uid uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.profiles where id = uid and role = 'admin' and not is_disabled
  );
$$;

-- RLS Policies
create policy "Users view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin(auth.uid()));

create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Public reads tools" on public.tools
  for select using (true);

create policy "Admins manage tools" on public.tools
  for all using (public.is_admin(auth.uid()));

create policy "Users manage own links" on public.short_links
  for all using (auth.uid() = user_id or public.is_admin(auth.uid()));

create policy "Users view own link clicks" on public.link_clicks
  for select using (
    exists (
      select 1 from public.short_links l
      where l.id = link_id and (l.user_id = auth.uid() or public.is_admin(auth.uid()))
    )
  );

create policy "Users manage own images" on public.hosted_images
  for all using (auth.uid() = user_id or public.is_admin(auth.uid()));

create policy "Users manage own favorites" on public.favorites
  for all using (auth.uid() = user_id);

create policy "Public submits abuse reports" on public.abuse_reports
  for insert with check (true);

create policy "Admins manage abuse reports" on public.abuse_reports
  for all using (public.is_admin(auth.uid()));

create policy "Public submits messages" on public.contact_messages
  for insert with check (true);

create policy "Admins manage messages" on public.contact_messages
  for all using (public.is_admin(auth.uid()));

create policy "Admins manage blocked domains" on public.blocked_domains
  for all using (public.is_admin(auth.uid()));

create policy "Admins manage settings" on public.site_settings
  for all using (public.is_admin(auth.uid()));

-- Seed default settings
insert into public.site_settings (key, value) values
  ('announcement_banner', '""'::jsonb),
  ('ai_daily_limit_anon', '10'::jsonb),
  ('ai_daily_limit_user', '50'::jsonb),
  ('allow_anonymous_short_links', 'true'::jsonb)
on conflict (key) do nothing;

-- Seed 21 v1 tools
insert into public.tools (slug, name, category) values
  ('link-shortener', 'Link Shortener', 'links'),
  ('qr-code', 'QR Code Generator', 'links'),
  ('whatsapp-link', 'WhatsApp Link Generator', 'links'),
  ('merge-pdf', 'Merge PDF', 'pdf'),
  ('split-pdf', 'Split PDF', 'pdf'),
  ('compress-pdf', 'Compress PDF', 'pdf'),
  ('rotate-pdf', 'Rotate PDF', 'pdf'),
  ('images-to-pdf', 'Images to PDF', 'pdf'),
  ('pdf-to-images', 'PDF to Images', 'pdf'),
  ('background-remover', 'Background Remover', 'image'),
  ('passport-photo', 'Passport Photo Maker', 'image'),
  ('image-to-url', 'Image to URL', 'image'),
  ('word-counter', 'Word Counter', 'text'),
  ('case-converter', 'Case Converter', 'text'),
  ('json-formatter', 'JSON Formatter', 'text'),
  ('unit-converter', 'Unit Converter', 'utilities'),
  ('password-generator', 'Password Generator', 'utilities'),
  ('bmi-calculator', 'BMI Calculator', 'utilities'),
  ('ai-summarizer', 'AI Summarizer', 'ai'),
  ('ai-translator', 'AI Translator', 'ai'),
  ('grammar-fix', 'Grammar Fix', 'ai')
on conflict (slug) do nothing;
