-- Adds the last day of an event, and the day until which a news article counts as current.
-- Run once in Supabase > SQL Editor, before the update goes live. Safe to run again.
-- It only adds two empty columns. No event or article is changed.
begin;
alter table public.events add column if not exists end_date date;
alter table public.news add column if not exists show_until date;
commit;
notify pgrst, 'reload schema';
