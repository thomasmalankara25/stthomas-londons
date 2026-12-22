-- STEP 4. Run last, once every administrator has signed in with a new account.
-- Wipes the old readable passwords. This cannot be undone.
update public.users set password = 'removed';
