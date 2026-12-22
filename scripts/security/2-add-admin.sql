-- STEP 2. Run once for each administrator.
-- First create the person in Supabase > Authentication > Users > Add user,
-- with a new strong password and "Auto Confirm User" ticked.
-- Then put their email between the quotes below and press Run.

do $$
declare
  admin_email text := 'PUT-THE-EMAIL-HERE';
  found_id uuid;
begin
  select id into found_id from auth.users where lower(email) = lower(trim(admin_email));
  if found_id is null then
    raise exception 'No user with the email %. Create the user under Authentication first.', admin_email;
  end if;
  insert into public.admin_users (user_id) values (found_id) on conflict do nothing;
  raise notice '% is now an administrator', admin_email;
end $$;

-- To remove an administrator:
-- delete from public.admin_users where user_id = (select id from auth.users where email = 'their@email');
