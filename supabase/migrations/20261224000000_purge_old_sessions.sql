-- Clean-up for practice sessions the browser never managed to delete (closed tab, lost
-- connection, or started before session secrets existed). Built OFF:
--   * applying this file deletes nothing and schedules nothing;
--   * called with no arguments it only COUNTS what it would delete;
--   * it deletes only when called with p_delete => true, by service_role or the owner.
-- Old = started over 7 days ago AND no passage or answer added in the last 7 days. The second
-- half matters: a tab left open can still add passages and answers after 24 hours
-- (session_is_open checks only end_time). Passages, questions and answers go with the session.
-- Additive: one new function, no table or row changed. Turning it on: docs/session-cleanup.md.
-- Test: supabase/tests/purge_old_sessions.test.ts

CREATE OR REPLACE FUNCTION public.purge_old_sessions(p_delete boolean DEFAULT false, p_limit integer DEFAULT 500)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  cutoff timestamptz := now() - interval '7 days';
  old_ids uuid[];
BEGIN
  SELECT array_agg(id) INTO old_ids FROM (
    SELECT s.id FROM public.sessions s
     WHERE s.start_time < cutoff
       AND NOT EXISTS (SELECT 1 FROM public.passages p WHERE p.session_id = s.id AND p.created_at >= cutoff)
       AND NOT EXISTS (SELECT 1 FROM public.responses r WHERE r.session_id = s.id AND r.created_at >= cutoff)
     ORDER BY s.start_time
     -- a count sees everything; a delete is a bounded batch, oldest first
     LIMIT CASE WHEN p_delete IS TRUE THEN LEAST(GREATEST(COALESCE(p_limit, 0), 0), 5000) END
  ) old;
  IF p_delete IS TRUE THEN
    DELETE FROM public.sessions WHERE id = ANY (old_ids);
  END IF;
  RETURN COALESCE(cardinality(old_ids), 0);
END $$;

REVOKE ALL ON FUNCTION public.purge_old_sessions(boolean, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_old_sessions(boolean, integer) TO service_role;
