-- Adds the video gallery: one table with a title and a YouTube video for each entry.
-- Run once in Supabase > SQL Editor, before the update goes live. Safe to run again.
-- It only adds things. Run 1-prepare.sql first: it creates public.is_admin().
begin;

create table if not exists public.videos (
  id         bigint generated always as identity primary key,
  title      text not null check (char_length(btrim(title)) between 1 and 150),
  -- Only the 11-character YouTube code is kept, so no other address can ever be opened.
  youtube_id text not null unique check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  hidden     boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.videos enable row level security;
revoke all on public.videos from public, anon, authenticated;
grant select on public.videos to anon, authenticated;
grant insert, update, delete on public.videos to authenticated;

drop policy if exists "Public reads shown videos" on public.videos;
create policy "Public reads shown videos" on public.videos
  for select to anon, authenticated using (not hidden);
drop policy if exists "Administrators manage videos" on public.videos;
create policy "Administrators manage videos" on public.videos
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

commit;
notify pgrst, 'reload schema';
