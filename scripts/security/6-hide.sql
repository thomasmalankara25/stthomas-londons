-- Lets administrators hide an event or a news article.
-- Run once in Supabase > SQL Editor, before the update goes live. Safe to run again.
-- It only allows one more word, 'hidden', in the status column. No event or article is changed,
-- and visitors can still read nothing but published items (see 3-lock.sql).
begin;

do $$
declare c record;
begin
  for c in
    select con.conname, con.conrelid::regclass as tbl
    from pg_constraint con
    where con.contype = 'c'
      and con.conrelid in ('public.events'::regclass, 'public.news'::regclass)
      and con.conkey = array[(select attnum from pg_attribute where attrelid = con.conrelid and attname = 'status')]
  loop
    execute format('alter table %s drop constraint %I', c.tbl, c.conname);
  end loop;
end $$;

alter table public.events add constraint events_status_check check (status in ('draft', 'upcoming', 'hidden'));
alter table public.news add constraint news_status_check check (status in ('draft', 'published', 'hidden'));

commit;
notify pgrst, 'reload schema';
