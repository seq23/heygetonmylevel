# Old session clean-up (ON)

`public.purge_old_sessions()` removes practice sessions that started over 7 days ago and had no
passage or answer added in the last 7 days, with their passages, questions and answers. It never
touches cached passages, the daily counts or saved levels.

**It is on.** The owner approved deleting old sessions on 24 December 2026 and the job
`purge-old-sessions` is scheduled for 09:20 UTC (03:20 Central) every day, up to 500 sessions a run.
The first run is Friday 25 December 2026. The function keeps no copy of what it deletes.

## Checking it

All steps are run in the SQL editor.

1. Is it scheduled? Expect one row, `active` = `t`:

   ```sql
   SELECT jobname, schedule, active FROM cron.job WHERE jobname = 'purge-old-sessions';
   ```

2. Did it run? Expect `succeeded`:

   ```sql
   SELECT status, return_message, start_time FROM cron.job_run_details
    WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'purge-old-sessions')
    ORDER BY start_time DESC LIMIT 3;
   ```

3. How many are still waiting? Counts only, deletes nothing. It drops by up to 500 a day.

   ```sql
   SELECT public.purge_old_sessions();
   ```

4. **Only once a run has succeeded and step 3 shows a number under 500**, merge and publish the page
   wording: the branch `work/levels-cleanup-wording` changes "How Long We Keep Data" on `/privacy`
   and `/es/privacidad` and the two files in `docs/legal/`. Publishing it earlier would promise a
   deletion that has not happened yet. Until it is published those pages say a session can stay.

## Turning it off again

```sql
SELECT cron.unschedule('purge-old-sessions');
```

Then take the wording change back too (revert that merge and publish), because the pages would be
promising a clean-up that no longer runs. Rows already deleted do not come back.
