# Old session clean-up (OFF)

`public.purge_old_sessions()` removes practice sessions that started over 7 days ago and had no
passage or answer added in the last 7 days, with their passages, questions and answers. It never
touches cached passages, the daily counts or saved levels.

**It is off.** Nothing calls it and no schedule exists. Applying the migration deletes nothing.

**Turning it on needs the owner's yes: it deletes rows that are on the live database now, and this
function keeps no copy of them.** All steps are run in the SQL editor.

## Turning it on, in this order

1. Is the function there? Expect `t`. If `f`, apply
   `supabase/migrations/20261224000000_purge_old_sessions.sql` first (it deletes nothing).

   ```sql
   SELECT to_regprocedure('public.purge_old_sessions(boolean,integer)') IS NOT NULL;
   ```

2. Count only, deletes nothing. Write the number down and show it to the owner with the request.

   ```sql
   SELECT public.purge_old_sessions();
   ```

3. After the yes, schedule it (09:20 UTC daily, up to 500 sessions a run):

   ```sql
   CREATE EXTENSION IF NOT EXISTS pg_cron;
   SELECT cron.schedule('purge-old-sessions', '20 9 * * *', $$SELECT public.purge_old_sessions(true)$$);
   ```

4. Check it is there. Expect one row, `active` = `t`:

   ```sql
   SELECT jobname, schedule, active FROM cron.job WHERE jobname = 'purge-old-sessions';
   ```

5. The next day, check the run. Expect `succeeded`:

   ```sql
   SELECT status, return_message, start_time FROM cron.job_run_details
    WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'purge-old-sessions')
    ORDER BY start_time DESC LIMIT 3;
   ```

   Then run step 2 again. The number should have dropped. With a backlog over 500 it takes one day
   per 500.

6. **Only once step 2 shows a number under 500** (the backlog is gone), merge and publish the page
   wording: the branch `work/levels-cleanup-wording` changes "How Long We Keep Data" on `/privacy`
   and `/es/privacidad` and the two files in `docs/legal/`. Publishing it earlier would promise a
   deletion that has not happened yet. Until it is published those pages rightly say a session can
   stay.

## Turning it off again

```sql
SELECT cron.unschedule('purge-old-sessions');
```

Then take the wording change back too (revert that merge and publish), because the pages would be
promising a clean-up that no longer runs. Rows already deleted do not come back.
