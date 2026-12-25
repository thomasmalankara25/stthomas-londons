-- Adds the photos of the five Community sections, so an administrator can manage them.
-- Run once in Supabase > SQL Editor, before the update goes live. Safe to run again.
-- It only adds things, and starts with the pictures the page already shows.
-- Run 1-prepare.sql first: it creates public.is_admin().
begin;

create table if not exists public.community_photos (
  id          bigint generated always as identity primary key,
  section     text not null check (section in ('holy-mass', 'catechism', 'prayer-meetings', 'mcym', 'mothers-forum')),
  image_url   text not null check (
    image_url ~ '^(/images/[a-z0-9-]+\.jpg|https://thomasbucket26\.s3(\.us-east-2)?\.amazonaws\.com/uploads/[A-Za-z0-9._-]+)$'
  ),
  position    integer not null default 0, -- lowest first
  hidden      boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (section, image_url)
);

alter table public.community_photos enable row level security;
revoke all on public.community_photos from public, anon, authenticated;
grant select on public.community_photos to anon, authenticated;
grant insert, update, delete on public.community_photos to authenticated;

drop policy if exists "Public reads shown community photos" on public.community_photos;
create policy "Public reads shown community photos" on public.community_photos
  for select to anon, authenticated using (not hidden);
drop policy if exists "Administrators manage community photos" on public.community_photos;
create policy "Administrators manage community photos" on public.community_photos
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

insert into public.community_photos (section, image_url) values
  ('holy-mass',       '/images/holy-mass-service.jpg'),
  ('catechism',       '/images/catechism-children.jpg'),
  ('prayer-meetings', '/images/prayer-meeting.jpg'),
  ('mcym',            '/images/mcym-youth-group.jpg'),
  ('mothers-forum',   '/images/mothers-forum.jpg')
on conflict (section, image_url) do nothing;

commit;
notify pgrst, 'reload schema';
