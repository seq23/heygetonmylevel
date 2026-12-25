# Saved levels, return codes and group pages

levels.time-2-read.com can keep a level for a learner who asks, under a random return code and a
made-up name, and give a group leader one page of levels with print sheets. There are no accounts.

- Tables: `levels_learners`, `levels_groups`. The browser can neither read nor write them.
- One door: the `levels` edge function (`supabase/functions/levels`). Codes are hashed there and only
  the hash is stored.
- A wrong code and an unknown code get the same answer. Guess limits are in `LIMITS` in
  `supabase/functions/levels/handler.ts`; counts live in the existing `rate_limit_hits` table.

## Putting it live

In this order. The screens say "we could not reach the server" until steps 1 and 2 are done, and the
privacy pages promise a 12-month delete that only step 3 provides, so do not publish before step 3.

1. SQL editor: run `supabase/migrations/20261224120000_levels_saved.sql`. It only adds. It needs
   `rate_limit_hit` from `20261103120000_rate_limit_hits.sql`, already applied.
2. Deploy the edge function `levels` (`verify_jwt = true`, set in `supabase/config.toml`). It uses the
   built-in `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. No new secret.
3. SQL editor: turn on the daily delete of entries unused for 12 months (03:17 UTC):

   ```sql
   CREATE EXTENSION IF NOT EXISTS pg_cron;
   SELECT cron.schedule('levels-purge-unused', '17 3 * * *', 'SELECT public.levels_purge_unused()');
   ```

4. Publish the site.

## Checks after publishing

1. Function is there (401 means deployed and asking for the key; 404 means not deployed):
   `curl -s -o /dev/null -w '%{http_code}' -X POST https://kiokmixifusessprnesk.supabase.co/functions/v1/levels`
2. SQL editor, the browser roles can read nothing (both must say `false`):
   `SELECT has_table_privilege('anon','public.levels_learners','SELECT'), has_table_privilege('anon','public.levels_groups','SELECT');`
3. SQL editor, the schedule exists: `SELECT jobname, schedule, active FROM cron.job WHERE jobname = 'levels-purge-unused';`
   The next day: `SELECT status, return_message FROM cron.job_run_details ORDER BY start_time DESC LIMIT 3;`
4. On the site, a TEST pass: take the English reading check, tap Save my level, write down the code,
   open `/levels/code`, type the code, see the level, tap Delete my code. Then in the SQL editor
   `SELECT count(*) FROM public.levels_learners;` is back to what it was before.

## Second release: writing help (13 and older)

Same order: database, functions, secrets, then publish.

1. SQL editor: run `supabase/migrations/20261224150000_writing_help.sql`. It adds two tables and two
   functions and teaches `levels_merge` two keys (`refresh`, `missed`).
2. Deploy the edge functions `levels` and `writing-help` (`verify_jwt = true`). The old `levels`
   function refuses a save that carries the new keys, so deploy both before publishing.
3. Set two secrets for the project: `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_WORKERS_AI_TOKEN` (a token
   that can only run Workers AI). Until both are set the screens show no writing help button.
4. Publish the site.

Check: an under-13 request is refused and costs nothing (the reply is `{"ok":false,"stop":"age"}`):

```
curl -s -X POST https://kiokmixifusessprnesk.supabase.co/functions/v1/writing-help \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Origin: https://levels.time-2-read.com" -H "Content-Type: application/json" \
  -d '{"op":"help","age":"under13","lang":"en","grade":4,"task":"TEST task","piece":"TEST piece, not a real learner."}'
```

To switch writing help off: remove either secret, or delete the `writing-help` function.

## Taking it back

- Stop saving and loading: delete the `levels` function. The screens then say the server could not be
  reached and keep the result on screen.
- Stop the daily delete: `SELECT cron.unschedule('levels-purge-unused');` (the privacy pages then need
  their 12-month sentence changed).

## Known limits

- A lost code cannot be recovered. A group leader can issue a new one for a learner in their group.
- A lost leader code means the group page is gone; its entries are deleted after 12 months unused.
- The counts used to stop guessing hold the caller's internet address and a hash of the code for a few
  days.
