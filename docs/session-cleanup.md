# Old session clean-up (OFF)

`public.purge_old_sessions()` removes practice sessions that started over 7 days ago and had no
passage or answer added in the last 7 days, with their passages, questions and answers. It never
touches cached passages or the daily counts.

**It is off.** Nothing calls it and no schedule exists. Applying the migration deletes nothing.

## Turning it on (coordinator, after reading the count)

In the SQL editor:

1. Count only, deletes nothing: `SELECT public.purge_old_sessions();`
2. If the number looks right, schedule it (09:20 UTC daily, up to 500 sessions a run):

   ```sql
   SELECT cron.schedule('purge-old-sessions', '20 9 * * *', $$SELECT public.purge_old_sessions(true)$$);
   ```

3. The first run is the first delete, and this function keeps no copy of what it deletes. The next
   day, repeat step 1: the number should have dropped.
4. Then update "How Long We Keep Data" on `/privacy` and `/es/privacidad`, and
   `docs/legal/DATA_RETENTION_POLICY.md`. Until then those pages rightly say a session can stay.

Off again: `SELECT cron.unschedule('purge-old-sessions');`
