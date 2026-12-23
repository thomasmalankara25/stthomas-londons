-- RELEASE 1. Adds two tables: special services (Home highlight) and page pictures.
-- It only adds things, runs as one unit, and is safe to run again.
-- Run 1-prepare.sql first: it creates public.is_admin().

begin;

create table if not exists public.special_services (
  id           bigint generated always as identity primary key,
  title        text not null check (char_length(btrim(title)) between 1 and 150),
  service_date date not null,
  start_time   time not null,
  note         text check (char_length(note) <= 400),
  show_from    date not null default (now() at time zone 'America/Toronto')::date,
  hidden       boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.page_pictures (
  page       text primary key check (page in ('home', 'about', 'community', 'events', 'news', 'gallery', 'contact')),
  image_url  text not null check (image_url ~ '^https://thomasbucket26\.s3(\.us-east-2)?\.amazonaws\.com/uploads/[A-Za-z0-9._-]+$'),
  updated_at timestamptz not null default now()
);

alter table public.special_services enable row level security;
alter table public.page_pictures    enable row level security;

revoke all on public.special_services, public.page_pictures from public, anon, authenticated;
grant select on public.special_services, public.page_pictures to anon, authenticated;
grant insert, update, delete on public.special_services, public.page_pictures to authenticated;

-- Visitors only ever receive services that are not hidden, have reached their
-- "show from" date, and started less than three hours ago (Ontario time).
drop policy if exists "Public reads current special services" on public.special_services;
create policy "Public reads current special services" on public.special_services
  for select to anon, authenticated using (
    not hidden
    and show_from <= (now() at time zone 'America/Toronto')::date
    and service_date + start_time + interval '3 hours' > (now() at time zone 'America/Toronto')
  );
drop policy if exists "Administrators manage special_services" on public.special_services;
create policy "Administrators manage special_services" on public.special_services
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Public reads page pictures" on public.page_pictures;
create policy "Public reads page pictures" on public.page_pictures
  for select to anon, authenticated using (true);
drop policy if exists "Administrators manage page_pictures" on public.page_pictures;
create policy "Administrators manage page_pictures" on public.page_pictures
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

commit;

notify pgrst, 'reload schema';

select relname as table_name, relrowsecurity as protected
from pg_class where oid in ('public.special_services'::regclass, 'public.page_pictures'::regclass);
