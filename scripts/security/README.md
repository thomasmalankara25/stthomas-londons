# Installing the security update

The public site stays online the whole time. Only the admin area is briefly
unavailable, between steps 4 and 5. Allow about 45 minutes.

You need: the Supabase, Vercel, AWS and GitHub accounts for this site.

## 1. Prepare the database
First back it up: Supabase > Database > Backups, or export each table to CSV from
the Table Editor. Keep the files private, because they hold family details.

Supabase > SQL Editor > New query. Paste `1-prepare.sql`, press Run.
This only adds things. The live site does not change.

## 2. Create the new administrator logins
1. Supabase > Authentication > Users > Add user. Enter the person's email and a
   new strong password. Tick **Auto Confirm User**.
2. Put that email into `2-add-admin.sql` and run it. Repeat for each person.
3. Authentication > Sign In / Providers: turn off "Allow new users to sign up".

## 3. Replace the AWS key
1. AWS > IAM: create a new user with only the policy in
   `docs/iam-policy-s3-upload.json`, then create an access key for it.
2. Vercel > the project > Settings > Environment Variables, for Production and
   Preview: set `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`,
   `AWS_REGION` = `us-east-2`, `AWS_S3_BUCKET_NAME` = `thomasbucket26`.
3. Do not switch off the old key yet.

## 4. Put the new code live
1. Push this code to a new branch. Vercel makes a preview address for it.
2. On the preview: open every page, then sign in at `/admin` with the new login.
   The preview uses the real database, so do not delete anything while testing.
3. Merge the branch into `main`. Vercel publishes it in a few minutes.

If something is wrong: Vercel > Deployments > the previous one > Instant Rollback.
After step 5, the old version's public pages still open, but its admin login and
membership form do not work.

## 5. Lock the database
Run `3-lock.sql` straight away. The list at the end should say "ok" on every row.
If a row says NOT PROTECTED, that table is not one this website uses. Ask your
developer before changing it.

## 6. Close the old doors
1. Upload one picture in the admin area. When that works, in AWS **deactivate**
   the old key, check the site for a day, then delete it.
2. Run `4-remove-old-passwords.sql`.
3. Change the old admin passwords anywhere else they were used.
4. Optional: make the GitHub repository private. On Vercel's free Hobby plan, only
   the Vercel account owner's commits deploy from a private repository, so check
   the plan first.
5. Look at AWS CloudTrail and Billing for anything you do not recognize.

## 7. Check from outside
In a private browser window, signed out:
- the home page, events, news and gallery all open
- `/api/membership` shows an error
- `/admin` sends you to the login page

## Release 1 (December 2026)
Run `5-release-1.sql` once, before the release goes live. It adds the special services
and page pictures tables with the same protection. It is safe to run again, and the
website keeps working if it has not been run yet: Home simply shows no highlight.

## Hide button for events and news (December 2026)
Run `6-hide.sql` once, before the update goes live. It allows the status `hidden`. Visitors
cannot read hidden items, not even by link, because the rules in `3-lock.sql` only show
published ones.

## Event end dates and earlier news (December 2026)
Run `7-dates.sql` once, before the update goes live. It adds two empty columns:
`events.end_date` (last day of an event) and `news.show_until`.

## Video gallery (December 2026)
Run `8-videos.sql` once, before the update goes live. It adds the table `videos`. Visitors
read only videos that are not hidden; administrators add and change them.

## Community photos (December 2026)
Run `9-community.sql` once, before the update goes live. It adds the table `community_photos`
and fills it with the five pictures the Community page already shows. Visitors read only
photos that are not hidden; administrators add and change them.
