# Wealth Tracker

A personal finance app with shared accounts. It **needs an internet connection and a connected database**. There is no offline mode and no browser-only mode: if the server cannot be reached, the app shows a "connection needed" screen instead of the sign-in form.

The **first person who ever creates an account becomes the super admin**, on any device.

## Files (all at the top level of your repository)
```
index.html
manifest.webmanifest
sw.js                        (only clears any old offline cache)
icon-192.png
icon-512.png
package.json
[...path].js                (Vercel API handler)
api.mjs                      (shared API implementation)
netlify.toml                 (Netlify configuration)
netlify/functions/api.mjs    (Netlify API handler)
```
Use either the Vercel files or the Netlify files, whichever host you deploy on. The other set is ignored.

## Database (pick one)
The server stores accounts and data in one of these. It uses Supabase if it is configured, otherwise Redis.

**Redis (simplest).** Create a free Redis database (for example at upstash.com, or the Redis storage option in Vercel). Add either `REDIS_URL`, or the two variables `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, to your Netlify site's environment variables. These names must match exactly, including every underscore. Set them for the Production deploy context (and Deploy Previews if you use previews), then trigger a new deploy.

**Supabase.** Open Supabase, go to the SQL editor and run this once:
```sql
create table if not exists public.wt_kv (
  key text primary key,
  value text not null,
  exp bigint
);
alter table public.wt_kv enable row level security;
```
Then make sure your site has the environment variables `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (Supabase, Project Settings, API). Vercel's Supabase integration adds them for you. Keep the service role key secret and never put it in the page.

## Deploy
1. Upload all the files to your GitHub repository and let Netlify or Vercel redeploy.
2. Open `https://YOUR-SITE/api/config`. You should see `"server":true`.
3. Open the site. The next account created on a brand new database is the super admin.

## Passwords
Every account has a security question. A forgotten password is reset by answering it. If someone cannot answer, they tap "Ask the admin". The admin sees the request in Admin, Accounts, sets a temporary password, and the user must choose their own at the next sign-in. Only the super admin can change other admins. Nobody can change or delete the super admin.

Emergency reset of everything: delete the `wt:db` record (Redis key, or the row with that key in the Supabase table). This removes all accounts, and the next person to register becomes the super admin.

## Currency converter
The Tools tab uses the free Exchange Rate API (exchangerate-api.com). The server fetches the rates, keeps them for an hour, and shows when they were last updated. Rates change once a day.

## Install on a phone
Open the site's https address on the phone and use the browser's Install or Add to Home Screen option, or the Install button in the sidebar. The installed app still needs an internet connection.
