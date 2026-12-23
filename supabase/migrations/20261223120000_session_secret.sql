-- 23 Dec 2026 security audit (row heygetonmylevel #13): knowing a session id was enough to
-- change, add to or delete that session's data. delete_session_data(uuid) was callable by
-- PUBLIC with no check at all; update_session and the answer insert needed only the id.
--
-- New contract: every session has a secret that only the browser that started it holds.
--   * The browser makes a random secret, keeps it in memory (never in storage), and sends
--     only its SHA-256 hex when it starts the session. The database stores that hash.
--   * Every later write or delete passes the secret; the function hashes it and compares.
--     A wrong secret, an unknown id and a session with no stored hash all fail the same way
--     (SQLSTATE 42501), so the answer does not say whether an id exists.
--   * A session can no longer be started without a hash (insert policy), so no new session
--     can ever be left without a secret.
--   * The three direct insert policies (passages, questions, responses) are dropped; what
--     the browser does with them goes through add_passage, add_questions and add_response,
--     which check the secret. Questions can only go on a passage of the same session.
--   * The old signatures are dropped, so a caller with only an id cannot reach any path.
-- Additive for data: one nullable column; no row is changed. Sessions that exist today have
-- no hash, so a browser cannot change or delete them (they are dead after 24 hours anyway).
-- Deploy order: apply this and ship the site together; a tab opened before the deploy cannot
-- save until it is reloaded (it fails closed, it never writes without the secret).
-- Test: supabase/tests/session_secret.test.ts replays every migration.

ALTER TABLE public.sessions ADD COLUMN IF NOT EXISTS secret_hash text;

DROP POLICY IF EXISTS "Browser can start a session" ON public.sessions;
CREATE POLICY "Browser can start a session with a secret" ON public.sessions
  FOR INSERT TO anon, authenticated
  WITH CHECK (end_time IS NULL AND secret_hash ~ '^[0-9a-f]{64}$');

DROP POLICY IF EXISTS "Browser can add a passage to an open session" ON public.passages;
DROP POLICY IF EXISTS "Browser can add questions to an open passage" ON public.questions;
DROP POLICY IF EXISTS "Browser can add answers to an open session" ON public.responses;

-- True only when the session exists, has a stored hash and the secret hashes to it.
CREATE OR REPLACE FUNCTION public.session_secret_ok(session_uuid uuid, p_secret text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((
    SELECT s.secret_hash IS NOT NULL
       AND p_secret IS NOT NULL AND length(p_secret) >= 32
       AND s.secret_hash = encode(sha256(convert_to(p_secret, 'utf8')), 'hex')
      FROM public.sessions s WHERE s.id = session_uuid
  ), false);
$$;

DROP FUNCTION IF EXISTS public.update_session(uuid, integer, boolean, boolean);
CREATE OR REPLACE FUNCTION public.update_session(
  session_uuid uuid,
  p_secret text,
  p_reading_level integer DEFAULT NULL,
  p_assessment_taken boolean DEFAULT NULL,
  p_end boolean DEFAULT false
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.session_secret_ok(session_uuid, p_secret) THEN
    RAISE EXCEPTION 'session secret required' USING ERRCODE = '42501';
  END IF;
  IF p_reading_level IS NOT NULL AND (p_reading_level < 1 OR p_reading_level > 13) THEN
    RAISE EXCEPTION 'reading level must be 1 to 13' USING ERRCODE = '22023';
  END IF;
  UPDATE public.sessions
     SET selected_reading_level = COALESCE(p_reading_level, selected_reading_level),
         assessment_taken       = assessment_taken IS TRUE OR p_assessment_taken IS TRUE,
         end_time               = CASE WHEN p_end THEN now() ELSE end_time END
   WHERE id = session_uuid
     AND end_time IS NULL
     AND start_time > now() - interval '24 hours';
END $$;

DROP FUNCTION IF EXISTS public.delete_session_data(uuid);
CREATE OR REPLACE FUNCTION public.delete_session_data(session_uuid uuid, p_secret text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.session_secret_ok(session_uuid, p_secret) THEN
    RAISE EXCEPTION 'session secret required' USING ERRCODE = '42501';
  END IF;
  DELETE FROM public.sessions WHERE id = session_uuid;
END $$;

CREATE OR REPLACE FUNCTION public.add_response(
  session_uuid uuid, p_secret text, p_question_id uuid, p_user_answer text, p_is_correct boolean
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.session_secret_ok(session_uuid, p_secret) THEN
    RAISE EXCEPTION 'session secret required' USING ERRCODE = '42501';
  END IF;
  IF NOT public.session_is_open(session_uuid) THEN
    RETURN;
  END IF;
  INSERT INTO public.responses (question_id, session_id, user_answer, is_correct)
  VALUES (p_question_id, session_uuid, p_user_answer, p_is_correct);
END $$;

REVOKE ALL ON FUNCTION public.session_secret_ok(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.session_secret_ok(uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.update_session(uuid, text, integer, boolean, boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.delete_session_data(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.add_response(uuid, text, uuid, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_session(uuid, text, integer, boolean, boolean) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.delete_session_data(uuid, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.add_response(uuid, text, uuid, text, boolean) TO anon, authenticated, service_role;

-- The two other things the browser adds to a session, with the same secret check.
-- The passage must be new (a chosen id cannot overwrite a row) and the questions must go
-- on a passage of THIS session (a stranger's passage id is not enough).
CREATE OR REPLACE FUNCTION public.add_passage(
  session_uuid uuid, p_secret text, p_id uuid, p_text text, p_fk_grade_level integer, p_skill_focus text DEFAULT NULL
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.session_secret_ok(session_uuid, p_secret) THEN
    RAISE EXCEPTION 'session secret required' USING ERRCODE = '42501';
  END IF;
  IF NOT public.session_is_open(session_uuid) THEN
    RETURN;
  END IF;
  INSERT INTO public.passages (id, session_id, text, fk_grade_level, skill_focus)
  VALUES (p_id, session_uuid, p_text, p_fk_grade_level, p_skill_focus);
END $$;

CREATE OR REPLACE FUNCTION public.add_questions(
  session_uuid uuid, p_secret text, p_passage_id uuid, p_questions jsonb
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.session_secret_ok(session_uuid, p_secret) THEN
    RAISE EXCEPTION 'session secret required' USING ERRCODE = '42501';
  END IF;
  IF jsonb_typeof(p_questions) IS DISTINCT FROM 'array' OR jsonb_array_length(p_questions) > 50 THEN
    RAISE EXCEPTION 'questions must be an array of at most 50' USING ERRCODE = '22023';
  END IF;
  IF NOT public.session_is_open(session_uuid)
     OR NOT EXISTS (SELECT 1 FROM public.passages WHERE id = p_passage_id AND session_id = session_uuid) THEN
    RETURN;
  END IF;
  INSERT INTO public.questions (id, passage_id, text, question_type, correct_answer, explanation, options)
  SELECT q.id, p_passage_id, q.text, q.question_type, q.correct_answer, q.explanation, q.options
    FROM jsonb_to_recordset(p_questions) AS q(id uuid, text text, question_type text, correct_answer text, explanation text, options jsonb);
END $$;

REVOKE ALL ON FUNCTION public.add_passage(uuid, text, uuid, text, integer, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.add_questions(uuid, text, uuid, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.add_passage(uuid, text, uuid, text, integer, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.add_questions(uuid, text, uuid, jsonb) TO anon, authenticated, service_role;
