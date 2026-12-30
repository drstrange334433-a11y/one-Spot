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


-- Production hardening: protect profile roles and keep short-link passwords private.
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists profiles_select_own_or_admin on public.profiles;
drop policy if exists profiles_update_own_name on public.profiles;
create policy profiles_select_own_or_admin on public.profiles for select to authenticated
using ((select auth.uid())=id or public.is_admin((select auth.uid())));
create policy profiles_update_own_name on public.profiles for update to authenticated
using ((select auth.uid())=id or public.is_admin((select auth.uid())))
with check ((select auth.uid())=id or public.is_admin((select auth.uid())));
revoke update on public.profiles from authenticated;
grant update(full_name,updated_at) on public.profiles to authenticated;
create unique index if not exists short_links_code_ci_unique on public.short_links(lower(code));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path='' as $$
declare assigned_role text := 'user';
begin
 perform pg_advisory_xact_lock(hashtext('onespot_first_admin'));
 if not exists(select 1 from public.profiles) then assigned_role := 'admin'; end if;
 insert into public.profiles(id,email,full_name,role)
 values(new.id,coalesce(new.email,''),coalesce(new.raw_user_meta_data->>'full_name',''),assigned_role)
 on conflict(id) do update set email=excluded.email;
 return new;
end; $$;
revoke all on function public.handle_new_user() from public,anon,authenticated;
drop trigger if exists on_auth_user_created_onespot on auth.users;
create trigger on_auth_user_created_onespot after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.create_short_link(p_code text,p_target_url text,p_user_id uuid,p_password text default null,p_expires_at timestamptz default null)
returns public.short_links language plpgsql security definer set search_path=''
as $$ declare l public.short_links%rowtype; begin
 if p_user_id is not null and p_user_id is distinct from auth.uid() then raise exception 'invalid_owner' using errcode='42501'; end if;
 insert into public.short_links(code,target_url,user_id,password_hash,password_salt,expires_at)
 values(p_code,p_target_url,p_user_id,case when coalesce(p_password,'')='' then null else extensions.crypt(p_password,extensions.gen_salt('bf',12)) end,null,p_expires_at)
 returning * into l; return l;
end; $$;
drop function if exists public.resolve_short_link(text,text,text,text);
create function public.resolve_short_link(p_code text,p_country text default 'Unknown',p_referrer text default 'Direct',p_device text default 'Desktop')
returns table(status text,target_url text,link_id uuid,password_required boolean)
language plpgsql security definer set search_path=''
as $$ declare l public.short_links%rowtype; begin
 select * into l from public.short_links where lower(code)=lower(trim(p_code)) limit 1;
 if not found then return query select 'not_found',null::text,null::uuid,false; return; end if;
 if l.is_disabled then return query select 'disabled',null::text,l.id,false; return; end if;
 if l.expires_at is not null and l.expires_at<=now() then return query select 'expired',null::text,l.id,false; return; end if;
 return query select 'ok',l.target_url,l.id,(l.password_hash is not null);
end; $$;
create or replace function public.verify_short_link_password(p_link_id uuid,p_password text)
returns boolean language sql stable security definer set search_path=''
as $$ select exists(select 1 from public.short_links l where l.id=p_link_id and l.password_hash is not null and extensions.crypt(p_password,l.password_hash)=l.password_hash and not l.is_disabled and (l.expires_at is null or l.expires_at>now())); $$;
create or replace function public.record_short_link_click(p_link_id uuid,p_country text default 'Unknown',p_referrer text default 'Direct',p_device text default 'Desktop')
returns void language plpgsql security definer set search_path=''
as $$ begin
 update public.short_links set click_count=click_count+1 where id=p_link_id and not is_disabled and (expires_at is null or expires_at>now());
 if found then insert into public.link_clicks(link_id,country,referrer,device) values(p_link_id,left(coalesce(p_country,'Unknown'),80),left(coalesce(p_referrer,'Direct'),255),left(coalesce(p_device,'Desktop'),40)); end if;
end; $$;
create or replace function public.get_usage_count(p_scope text,p_actor_hash text)
returns integer language sql stable security definer set search_path=''
as $$ select coalesce((select count from public.usage_buckets where scope=p_scope and actor_hash=p_actor_hash and day=current_date),0); $$;
create or replace function public.increment_usage(p_scope text,p_actor_hash text)
returns integer language plpgsql security definer set search_path=''
as $$ declare n integer; begin
 insert into public.usage_buckets(scope,actor_hash,day,count) values(p_scope,p_actor_hash,current_date,1)
 on conflict(scope,actor_hash,day) do update set count=public.usage_buckets.count+1 returning count into n; return n;
end; $$;
create or replace function public.increment_tool_run(p_slug text)
returns void language sql security definer set search_path=''
as $$ update public.tools set run_count=run_count+1,updated_at=now() where slug=p_slug; $$;
create or replace function public.has_any_admin()
returns boolean language sql stable security definer set search_path=''
as $$ select exists(select 1 from public.profiles where role='admin' and not is_disabled); $$;
create or replace function public.admin_update_profile(p_id uuid,p_role text,p_is_disabled boolean)
returns setof public.profiles language plpgsql security definer set search_path=''
as $$ begin
 if auth.uid() is null or not public.is_admin(auth.uid()) then raise exception 'admin_required' using errcode='42501'; end if;
 return query update public.profiles set role=coalesce(p_role,role),is_disabled=coalesce(p_is_disabled,is_disabled),updated_at=now() where id=p_id and id<>auth.uid() returning *;
end; $$;
create or replace function public.admin_ai_calls_today()
returns bigint language plpgsql stable security definer set search_path=''
as $$ begin
 if auth.uid() is null or not public.is_admin(auth.uid()) then raise exception 'admin_required' using errcode='42501'; end if;
 return (select coalesce(sum(count),0) from public.usage_buckets where scope='ai' and day=current_date);
end; $$;
create or replace function public.get_public_image_info(p_id uuid)
returns table(storage_path text,mime_type text,expires_at timestamptz)
language sql stable security definer set search_path=''
as $$ select h.storage_path,h.mime_type,h.expires_at from public.hosted_images h where h.id=p_id and h.expires_at>now() limit 1; $$;
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path=''
as $$ begin if auth.uid() is null then raise exception 'not_authenticated' using errcode='42501'; end if; delete from auth.users where id=auth.uid(); end; $$;
revoke all on function public.is_admin(uuid) from public,anon;
revoke all on function public.admin_ai_calls_today() from public,anon;
revoke all on function public.admin_update_profile(uuid,text,boolean) from public,anon;
revoke all on function public.delete_my_account() from public,anon;
grant execute on function public.is_admin(uuid) to authenticated;
grant execute on function public.admin_ai_calls_today() to authenticated;
grant execute on function public.admin_update_profile(uuid,text,boolean) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
grant execute on function public.create_short_link(text,text,uuid,text,timestamptz) to anon,authenticated;
grant execute on function public.resolve_short_link(text,text,text,text) to anon,authenticated;
grant execute on function public.verify_short_link_password(uuid,text) to anon,authenticated;
grant execute on function public.record_short_link_click(uuid,text,text,text) to anon,authenticated;
grant execute on function public.get_usage_count(text,text) to anon,authenticated;
grant execute on function public.increment_usage(text,text) to anon,authenticated;
grant execute on function public.increment_tool_run(text) to anon,authenticated;
grant execute on function public.has_any_admin() to anon,authenticated;
grant execute on function public.get_public_image_info(uuid) to anon,authenticated;

-- Public runtime configuration and blocked-domain checks.
drop policy if exists "Public reads site settings" on public.site_settings;
create policy "Public reads site settings" on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists "Public reads blocked domains" on public.blocked_domains;
create policy "Public reads blocked domains" on public.blocked_domains
  for select to anon, authenticated using (true);

-- Foreign-key indexes and explicit deny policy for direct usage-bucket access.
create index if not exists idx_favorites_tool_slug on public.favorites(tool_slug);
create index if not exists idx_hosted_images_user_created on public.hosted_images(user_id, created_at desc);
drop policy if exists "No direct usage bucket access" on public.usage_buckets;
create policy "No direct usage bucket access" on public.usage_buckets
  for all to anon, authenticated using (false) with check (false);

-- Replace broad duplicate policies with scoped public read and admin-only writes.
drop policy if exists "Public reads site settings" on public.site_settings;
drop policy if exists settings_public_read on public.site_settings;
create policy settings_public_read on public.site_settings
  for select to anon, authenticated
  using (key = any (array['announcement_banner','allow_anonymous_short_links','ai_daily_limit_anon','ai_daily_limit_user']));

drop policy if exists "Public reads blocked domains" on public.blocked_domains;
drop policy if exists blocked_domains_admin_all on public.blocked_domains;
create policy blocked_domains_public_select on public.blocked_domains
  for select to anon, authenticated using (true);
create policy blocked_domains_admin_insert on public.blocked_domains
  for insert to authenticated with check (public.is_admin((select auth.uid())));
create policy blocked_domains_admin_update on public.blocked_domains
  for update to authenticated using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));
create policy blocked_domains_admin_delete on public.blocked_domains
  for delete to authenticated using (public.is_admin((select auth.uid())));

-- Do not expose password hashes or protected destinations from public RPCs.
drop function if exists public.create_short_link(text,text,uuid,text,timestamptz);
create function public.create_short_link(
  p_code text, p_target_url text, p_user_id uuid,
  p_password text default null, p_expires_at timestamptz default null
) returns jsonb
language plpgsql security definer set search_path=''
as $$
declare l public.short_links%rowtype;
begin
  if p_user_id is not null and p_user_id is distinct from auth.uid() then
    raise exception 'invalid_owner' using errcode='42501';
  end if;
  insert into public.short_links(code,target_url,user_id,password_hash,password_salt,expires_at)
  values(p_code,p_target_url,p_user_id,
    case when coalesce(p_password,'')='' then null else extensions.crypt(p_password,extensions.gen_salt('bf',12)) end,
    null,p_expires_at)
  returning * into l;
  return jsonb_build_object(
    'id',l.id,'code',l.code,'target_url',l.target_url,
    'expires_at',l.expires_at,'has_password',l.password_hash is not null,
    'created_at',l.created_at
  );
end;
$$;
grant execute on function public.create_short_link(text,text,uuid,text,timestamptz) to anon,authenticated;

create or replace function public.resolve_short_link(
  p_code text,p_country text default 'Unknown',p_referrer text default 'Direct',p_device text default 'Desktop'
) returns table(status text,target_url text,link_id uuid,password_required boolean)
language plpgsql security definer set search_path=''
as $$
declare l public.short_links%rowtype;
begin
  select * into l from public.short_links where lower(code)=lower(trim(p_code)) limit 1;
  if not found then return query select 'not_found',null::text,null::uuid,false; return; end if;
  if l.is_disabled then return query select 'disabled',null::text,l.id,false; return; end if;
  if l.expires_at is not null and l.expires_at<=now() then return query select 'expired',null::text,l.id,false; return; end if;
  return query select 'ok',case when l.password_hash is null then l.target_url else null::text end,l.id,(l.password_hash is not null);
end;
$$;

create or replace function public.unlock_short_link(p_link_id uuid,p_password text)
returns text
language sql security definer set search_path=''
as $$
  select l.target_url from public.short_links l
  where l.id=p_link_id and l.password_hash is not null
    and extensions.crypt(p_password,l.password_hash)=l.password_hash
    and not l.is_disabled and (l.expires_at is null or l.expires_at>now())
  limit 1;
$$;
revoke all on function public.unlock_short_link(uuid,text) from public;
grant execute on function public.unlock_short_link(uuid,text) to anon,authenticated;
