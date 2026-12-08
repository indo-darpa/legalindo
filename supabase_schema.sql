-- ============================================================================
-- LEGALINDO CMS — SUPABASE DATABASE BASELINE
-- Version: 1.0
-- Date: 2026-12-08
--
-- IMPORTANT:
-- 1. This file is the database source of truth for the first implementation.
-- 2. The project owner must review and run this SQL manually in Supabase SQL Editor.
-- 3. The AI/coding agent must NEVER execute this against the owner's Supabase project.
-- 4. No public signup is intended. New Auth users are created as pending/inactive.
-- 5. All active admin/editor/author roles have identical permissions in phase one.
-- 6. This schema intentionally has no pricing table, package table, or leads table.
-- ============================================================================

begin;

-- --------------------------------------------------------------------------
-- 1. Utility: updated_at trigger function
-- --------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- --------------------------------------------------------------------------
-- 2. Profiles linked to Supabase Auth
--    New users are pending until owner explicitly activates them.
-- --------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'pending'
    check (role in ('pending', 'admin', 'editor', 'author')),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_active_idx
  on public.profiles (role, is_active);

-- Security-definer helper avoids recursive RLS checks on profiles.
create or replace function public.is_admin_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles as p
    where p.id = (select auth.uid())
      and p.is_active = true
      and p.role in ('admin', 'editor', 'author')
  );
$$;

revoke all on function public.is_admin_member() from public;
grant execute on function public.is_admin_member() to anon, authenticated;

-- Create an inactive profile whenever a user is created in Supabase Auth.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role, is_active)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      split_part(coalesce(new.email, 'admin'), '@', 1)
    ),
    'pending',
    false
  )
  on conflict (id) do update
    set email = excluded.email;

  return new;
end;
$$;

-- Recreate trigger safely for repeatable setup.
drop trigger if exists on_auth_user_created_create_profile on auth.users;
create trigger on_auth_user_created_create_profile
after insert on auth.users
for each row execute procedure public.handle_new_auth_user();

-- Backfill Auth users that existed before this SQL was run.
-- They remain pending/inactive until the owner activates them.
insert into public.profiles (id, email, full_name, role, is_active)
select
  u.id,
  u.email,
  coalesce(
    nullif(u.raw_user_meta_data ->> 'full_name', ''),
    nullif(u.raw_user_meta_data ->> 'name', ''),
    split_part(coalesce(u.email, 'admin'), '@', 1)
  ),
  'pending',
  false
from auth.users as u
on conflict (id) do nothing;

-- --------------------------------------------------------------------------
-- 3. Article categories
-- --------------------------------------------------------------------------
create table if not exists public.article_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 100),
  slug text not null unique check (length(trim(slug)) between 1 and 120),
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists article_categories_active_sort_idx
  on public.article_categories (is_active, sort_order, name);

-- --------------------------------------------------------------------------
-- 4. Articles
--    content stores structured rich-text JSON, e.g. a Tiptap document.
-- --------------------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.article_categories (id) on delete set null,
  author_id uuid references public.profiles (id) on delete set null,
  title text not null check (length(trim(title)) between 1 and 200),
  slug text not null unique check (length(trim(slug)) between 1 and 220),
  excerpt text not null check (length(trim(excerpt)) between 1 and 500),
  content jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  cover_image_path text,
  cover_image_alt text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  is_featured boolean not null default false,
  published_at timestamptz,
  seo_title text check (seo_title is null or length(seo_title) <= 70),
  seo_description text check (seo_description is null or length(seo_description) <= 180),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint articles_published_requires_date
    check (status <> 'published' or published_at is not null)
);

create index if not exists articles_publication_idx
  on public.articles (status, published_at desc);

create index if not exists articles_featured_publication_idx
  on public.articles (is_featured desc, published_at desc)
  where status = 'published';

create index if not exists articles_category_publication_idx
  on public.articles (category_id, status, published_at desc);

create index if not exists articles_updated_at_idx
  on public.articles (updated_at desc);

-- Automatically stamp update time and set published_at on first publication
-- or when an article is republished after being draft/archived.
create or replace function public.prepare_article_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();

  if new.status = 'published' then
    if tg_op = 'INSERT' then
      new.published_at := coalesce(new.published_at, now());
    elsif old.status <> 'published' then
      new.published_at := now();
    else
      new.published_at := coalesce(new.published_at, now());
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists articles_prepare_write on public.articles;
create trigger articles_prepare_write
before insert or update on public.articles
for each row execute procedure public.prepare_article_write();

-- --------------------------------------------------------------------------
-- 5. Article tags and many-to-many relation
-- --------------------------------------------------------------------------
create table if not exists public.article_tags (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 60),
  slug text not null unique check (length(trim(slug)) between 1 and 80),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists article_tags_active_name_idx
  on public.article_tags (is_active, name);

create table if not exists public.article_tag_links (
  article_id uuid not null references public.articles (id) on delete cascade,
  tag_id uuid not null references public.article_tags (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (article_id, tag_id)
);

create index if not exists article_tag_links_tag_idx
  on public.article_tag_links (tag_id, article_id);

-- --------------------------------------------------------------------------
-- 6. updated_at triggers
-- --------------------------------------------------------------------------
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();

drop trigger if exists article_categories_set_updated_at on public.article_categories;
create trigger article_categories_set_updated_at
before update on public.article_categories
for each row execute procedure public.set_updated_at();

drop trigger if exists article_tags_set_updated_at on public.article_tags;
create trigger article_tags_set_updated_at
before update on public.article_tags
for each row execute procedure public.set_updated_at();

-- --------------------------------------------------------------------------
-- 7. Enable RLS
-- --------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.article_categories enable row level security;
alter table public.articles enable row level security;
alter table public.article_tags enable row level security;
alter table public.article_tag_links enable row level security;

-- --------------------------------------------------------------------------
-- 8. Remove policies with known names before recreating them
-- --------------------------------------------------------------------------
drop policy if exists profiles_select_self_or_admin on public.profiles;

drop policy if exists categories_public_read_or_admin on public.article_categories;
drop policy if exists categories_admin_insert on public.article_categories;
drop policy if exists categories_admin_update on public.article_categories;
drop policy if exists categories_admin_delete on public.article_categories;

drop policy if exists articles_public_read_or_admin on public.articles;
drop policy if exists articles_admin_insert on public.articles;
drop policy if exists articles_admin_update on public.articles;
drop policy if exists articles_admin_delete on public.articles;

drop policy if exists tags_public_read_or_admin on public.article_tags;
drop policy if exists tags_admin_insert on public.article_tags;
drop policy if exists tags_admin_update on public.article_tags;
drop policy if exists tags_admin_delete on public.article_tags;

drop policy if exists article_tag_links_public_read_or_admin on public.article_tag_links;
drop policy if exists article_tag_links_admin_insert on public.article_tag_links;
drop policy if exists article_tag_links_admin_update on public.article_tag_links;
drop policy if exists article_tag_links_admin_delete on public.article_tag_links;

-- Profiles: users can read their own profile; active staff can read staff profiles.
-- There is intentionally no client-side INSERT/UPDATE/DELETE policy for profiles.
create policy profiles_select_self_or_admin
on public.profiles
for select
to authenticated
using (
  id = (select auth.uid())
  or (select public.is_admin_member())
);

-- Categories: public reads active rows; active staff can read all and CRUD.
create policy categories_public_read_or_admin
on public.article_categories
for select
to anon, authenticated
using (
  is_active = true
  or (select public.is_admin_member())
);

create policy categories_admin_insert
on public.article_categories
for insert
to authenticated
with check ((select public.is_admin_member()));

create policy categories_admin_update
on public.article_categories
for update
to authenticated
using ((select public.is_admin_member()))
with check ((select public.is_admin_member()));

create policy categories_admin_delete
on public.article_categories
for delete
to authenticated
using ((select public.is_admin_member()));

-- Articles: anon can read only currently published articles.
-- Active staff can read drafts/archived and perform CRUD.
create policy articles_public_read_or_admin
on public.articles
for select
to anon, authenticated
using (
  (
    status = 'published'
    and published_at is not null
    and published_at <= now()
  )
  or (select public.is_admin_member())
);

create policy articles_admin_insert
on public.articles
for insert
to authenticated
with check ((select public.is_admin_member()));

create policy articles_admin_update
on public.articles
for update
to authenticated
using ((select public.is_admin_member()))
with check ((select public.is_admin_member()));

create policy articles_admin_delete
on public.articles
for delete
to authenticated
using ((select public.is_admin_member()));

-- Tags: public reads active tags; active staff can read all and CRUD.
create policy tags_public_read_or_admin
on public.article_tags
for select
to anon, authenticated
using (
  is_active = true
  or (select public.is_admin_member())
);

create policy tags_admin_insert
on public.article_tags
for insert
to authenticated
with check ((select public.is_admin_member()));

create policy tags_admin_update
on public.article_tags
for update
to authenticated
using ((select public.is_admin_member()))
with check ((select public.is_admin_member()));

create policy tags_admin_delete
on public.article_tags
for delete
to authenticated
using ((select public.is_admin_member()));

-- Relation rows are public only when their article is public and their tag is active.
create policy article_tag_links_public_read_or_admin
on public.article_tag_links
for select
to anon, authenticated
using (
  (
    exists (
      select 1
      from public.articles as a
      where a.id = article_id
        and a.status = 'published'
        and a.published_at is not null
        and a.published_at <= now()
    )
    and exists (
      select 1
      from public.article_tags as t
      where t.id = tag_id
        and t.is_active = true
    )
  )
  or (select public.is_admin_member())
);

create policy article_tag_links_admin_insert
on public.article_tag_links
for insert
to authenticated
with check ((select public.is_admin_member()));

create policy article_tag_links_admin_update
on public.article_tag_links
for update
to authenticated
using ((select public.is_admin_member()))
with check ((select public.is_admin_member()));

create policy article_tag_links_admin_delete
on public.article_tag_links
for delete
to authenticated
using ((select public.is_admin_member()));

-- --------------------------------------------------------------------------
-- 9. Grants for Supabase Data API roles
--    RLS remains the authorization boundary.
-- --------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.article_categories to anon, authenticated;
grant select on public.articles to anon, authenticated;
grant select on public.article_tags to anon, authenticated;
grant select on public.article_tag_links to anon, authenticated;

grant insert, update, delete on public.article_categories to authenticated;
grant insert, update, delete on public.articles to authenticated;
grant insert, update, delete on public.article_tags to authenticated;
grant insert, update, delete on public.article_tag_links to authenticated;

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
-- Intentionally do not grant client INSERT/UPDATE/DELETE on profiles.

-- --------------------------------------------------------------------------
-- 10. Supabase Storage bucket for article media
--     Public read; write/delete restricted to active staff via RLS policies.
-- --------------------------------------------------------------------------
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'article-media',
  'article-media',
  true,
  5242880,
  array['image/webp']::text[]
)
on conflict (id) do update
set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Drop known policy names to allow safe re-running of this baseline.
drop policy if exists article_media_public_read on storage.objects;
drop policy if exists article_media_admin_insert on storage.objects;
drop policy if exists article_media_admin_update on storage.objects;
drop policy if exists article_media_admin_delete on storage.objects;

create policy article_media_public_read
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'article-media');

create policy article_media_admin_insert
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'article-media'
  and (select public.is_admin_member())
);

create policy article_media_admin_update
on storage.objects
for update
to authenticated
using (
  bucket_id = 'article-media'
  and (select public.is_admin_member())
)
with check (
  bucket_id = 'article-media'
  and (select public.is_admin_member())
);

create policy article_media_admin_delete
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'article-media'
  and (select public.is_admin_member())
);

commit;

-- ============================================================================
-- MANUAL ADMIN ACTIVATION — RUN ONLY AFTER CREATING THE USER IN SUPABASE AUTH
-- ============================================================================
-- 1. In Supabase Dashboard > Authentication > Users, create/invite the first
--    administrator using an email address owned by the project owner.
-- 2. Replace the email below with that exact email and run this query manually.
-- 3. This query activates only the matching profile. It is intentionally not
--    executed automatically as part of the schema baseline.
--
-- update public.profiles
-- set role = 'admin', is_active = true
-- where lower(email) = lower('YOUR_ADMIN_EMAIL@example.com');
--
-- Verify:
-- select id, email, full_name, role, is_active
-- from public.profiles
-- where lower(email) = lower('YOUR_ADMIN_EMAIL@example.com');
--
-- Expected: exactly one row with role='admin' and is_active=true.
-- Do not create a public sign-up page. Newly created Auth users are pending.
-- ============================================================================

-- OPTIONAL POST-SETUP VERIFICATION QUERIES (run manually):
-- select table_name
-- from information_schema.tables
-- where table_schema = 'public'
--   and table_name in (
--     'profiles', 'article_categories', 'articles',
--     'article_tags', 'article_tag_links'
--   )
-- order by table_name;
--
-- select schemaname, tablename, policyname, roles, cmd
-- from pg_policies
-- where (schemaname = 'public'
--        and tablename in (
--          'profiles', 'article_categories', 'articles',
--          'article_tags', 'article_tag_links'
--        ))
--    or (schemaname = 'storage' and tablename = 'objects'
--        and policyname like 'article_media_%')
-- order by schemaname, tablename, policyname;
--
-- select id, name, public, file_size_limit, allowed_mime_types
-- from storage.buckets
-- where id = 'article-media';
