-- STEP 3. Run right after the new code is live and you can sign in at /admin.
-- Visitors keep reading published news, events, photos and service times, and can
-- still send registrations. Everything else needs an administrator.
-- It runs as one unit: if anything fails, nothing changes. Safe to run again.

begin;

do $$
begin
  if not exists (select 1 from public.admin_users) then
    raise exception 'Stopped, nothing changed: add an administrator first (step 2).';
  end if;
end $$;

-- Remove every old rule on these tables, whatever it was called.
do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname from pg_policies
    where schemaname = 'public'
      and tablename in ('users', 'membership_registrations', 'event_registrations',
                        'events', 'news', 'mass', 'albums', 'album_images')
  loop
    execute format('drop policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

alter table public.users                    enable row level security;
alter table public.membership_registrations enable row level security;
alter table public.event_registrations      enable row level security;
alter table public.events                   enable row level security;
alter table public.news                     enable row level security;
alter table public.mass                     enable row level security;
alter table public.albums                   enable row level security;
alter table public.album_images             enable row level security;

-- The old login table: nobody can reach it through the website any more.
revoke all on public.users from anon, authenticated;

-- Visitors: only the rights they need.
revoke all on public.membership_registrations, public.event_registrations, public.events,
              public.news, public.mass, public.albums, public.album_images from anon, authenticated;
grant select on public.events, public.news, public.mass, public.albums, public.album_images to anon, authenticated;
grant insert on public.membership_registrations, public.event_registrations to anon, authenticated;

-- Administrators sign in as "authenticated"; the rules below then check is_admin().
grant select, insert, update, delete on public.membership_registrations, public.event_registrations,
  public.events, public.news, public.mass, public.albums, public.album_images to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- What everyone may read
create policy "Public reads published events" on public.events
  for select to anon, authenticated using (status = 'upcoming');
create policy "Public reads published news" on public.news
  for select to anon, authenticated using (status = 'published');
create policy "Public reads service times" on public.mass
  for select to anon, authenticated using (true);
create policy "Public reads albums" on public.albums
  for select to anon, authenticated using (true);
create policy "Public reads album photos" on public.album_images
  for select to anon, authenticated using (true);

-- What everyone may send
create policy "Public sends a membership registration" on public.membership_registrations
  for insert to anon, authenticated
  with check (
    registration_status = 'pending'
    and processed_by is null
    and notes is null
    and length(home_address) <= 500
    and pg_column_size(additional_members) <= 20000
  );
create policy "Public registers for an open event" on public.event_registrations
  for insert to anon, authenticated
  with check (
    pg_column_size(registration_data) <= 20000
    and exists (
      select 1 from public.events e
      where e.id = event_id
        and e.status = 'upcoming'
        and e.registration_form ->> 'enabled' = 'true'
    )
  );

-- Administrators may do everything
do $$
declare t text;
begin
  foreach t in array array['membership_registrations', 'event_registrations', 'events', 'news',
                           'mass', 'albums', 'album_images']
  loop
    execute format(
      'create policy "Administrators manage %1$s" on public.%1$I for all to authenticated
         using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end $$;

commit;

-- Check. Every row should say "ok".
select c.relname as table_name,
       case when c.relrowsecurity then 'ok' else 'NOT PROTECTED: ask your developer' end as protection
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by 2 desc, 1;

-- Tell the website's data service about the change.
notify pgrst, 'reload schema';
