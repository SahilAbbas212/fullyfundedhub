-- Slug migration — PREPARED, NOT APPLIED. Requires explicit production
-- approval and a database backup/snapshot first. See docs/slug-migration.md.
-- Additive only: no existing column or URL is removed; UUIDs keep working.

begin;

alter table public.opportunities add column if not exists slug text;
alter table public.blog_posts    add column if not exists slug text;

-- Format guard (mirrors src/lib/slug.js isValidSlug, minus reserved words
-- which the app layer + redirect-map generator enforce).
alter table public.opportunities
  add constraint opportunities_slug_format
  check (slug is null or slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
alter table public.blog_posts
  add constraint blog_posts_slug_format
  check (slug is null or slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

-- Uniqueness among rows that have a slug. If this fails, resolve duplicates
-- from the redirect-map conflict report first — do not suffix silently.
create unique index if not exists opportunities_slug_unique
  on public.opportunities (slug) where slug is not null;
create unique index if not exists blog_posts_slug_unique
  on public.blog_posts (slug) where slug is not null;

commit;

-- Backfill is deliberately NOT done in SQL: generate assignments with
--   node scripts/slug-redirect-map.js rows.json opportunities
-- review conflicts editorially, then apply reviewed assignments in a
-- separate approved transaction, e.g.:
--   update public.opportunities set slug = $1 where id = $2 and slug is null;
--
-- Rollback (only if no slug URL has been shared/indexed yet):
--   drop index if exists public.opportunities_slug_unique;
--   drop index if exists public.blog_posts_slug_unique;
--   alter table public.opportunities drop constraint if exists opportunities_slug_format;
--   alter table public.blog_posts    drop constraint if exists blog_posts_slug_format;
--   alter table public.opportunities drop column if exists slug;
--   alter table public.blog_posts    drop column if exists slug;
-- After slug URLs are public, rollback = keep the column and stop linking
-- slugs; UUID URLs continue to resolve either way.
