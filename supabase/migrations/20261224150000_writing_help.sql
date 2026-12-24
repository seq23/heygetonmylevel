-- AI writing help and the "time for a refresh" mark (24 Dec 2026). Additive: one new table of daily
-- spend, two new functions, and levels_merge learns one new key. No row that exists is changed.
--
-- Nothing a learner writes is stored: writing_spend holds a day and an amount, and that is all.

CREATE TABLE public.writing_spend (
  day date PRIMARY KEY,
  micro_usd bigint NOT NULL DEFAULT 0 CHECK (micro_usd >= 0) -- millionths of a dollar
);
ALTER TABLE public.writing_spend ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.writing_spend FROM PUBLIC, anon, authenticated;

-- Adds to today's (UTC) total and returns it. The function reserves the most a model call can cost
-- BEFORE making it and gives back the difference after, so calls at the same moment cannot pass the cap.
CREATE FUNCTION public.writing_spend_add(p_micro bigint)
RETURNS bigint LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  INSERT INTO public.writing_spend AS s (day, micro_usd)
  VALUES ((now() AT TIME ZONE 'utc')::date, GREATEST(p_micro, 0))
  ON CONFLICT (day) DO UPDATE SET micro_usd = GREATEST(0, s.micro_usd + p_micro)
  RETURNING micro_usd
$$;

-- The saved age band and group behind a learner code, for the writing function only. NULL = no such code.
CREATE FUNCTION public.levels_writing_who(p_code_hash text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('age', age_band, 'group', group_id)
  FROM public.levels_learners WHERE code_hash = p_code_hash
$$;

REVOKE ALL ON FUNCTION public.writing_spend_add(bigint) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.levels_writing_who(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.writing_spend_add(bigint) TO service_role;
GRANT EXECUTE ON FUNCTION public.levels_writing_who(text) TO service_role;

-- levels_merge as before, plus `refresh` ("time for a refresh") and `missed` (the days a Level Check
-- went badly): the newer save's value wins, and a save that says nothing leaves it as it was. Levels
-- still only go up.
CREATE OR REPLACE FUNCTION public.levels_merge(p_old jsonb, p_new jsonb)
RETURNS jsonb LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  merged jsonb := '{}'::jsonb;
  l text; s text; o jsonb; n jsonb; old_level int; new_level int; part jsonb; k text;
BEGIN
  FOREACH l IN ARRAY ARRAY['en', 'es'] LOOP
    FOREACH s IN ARRAY ARRAY['reading', 'writing', 'math'] LOOP
      o := p_old -> l -> s;
      n := p_new -> l -> s;
      CONTINUE WHEN o IS NULL AND n IS NULL;
      old_level := (o ->> 'level')::int;
      new_level := (n ->> 'level')::int;
      IF new_level NOT BETWEEN 0 AND 13 THEN new_level := NULL; END IF;
      part := jsonb_build_object(
        'level', GREATEST(old_level, new_level),
        'at', CASE WHEN new_level IS NOT NULL AND (old_level IS NULL OR new_level > old_level)
                   THEN to_jsonb(now()) ELSE o -> 'at' END);
      FOREACH k IN ARRAY ARRAY['passed', 'pieces'] LOOP
        part := part || jsonb_build_object(k, (
          SELECT COALESCE(jsonb_agg(g ORDER BY g), '[]'::jsonb)
          FROM (SELECT DISTINCT v::int AS g
                FROM jsonb_array_elements_text(COALESCE(o -> k, '[]'::jsonb) || COALESCE(n -> k, '[]'::jsonb)) AS v) AS u
          WHERE g BETWEEN 1 AND 13));
      END LOOP;
      IF jsonb_typeof(n -> 'refresh') = 'boolean' THEN
        part := part || jsonb_build_object('refresh', n -> 'refresh');
      ELSIF jsonb_typeof(o -> 'refresh') = 'boolean' THEN
        part := part || jsonb_build_object('refresh', o -> 'refresh');
      END IF;
      -- The days a Level Check went badly (up to two dates): the newer save's list wins.
      IF jsonb_typeof(n -> 'missed') = 'object' THEN
        part := part || jsonb_build_object('missed', n -> 'missed');
      ELSIF jsonb_typeof(o -> 'missed') = 'object' THEN
        part := part || jsonb_build_object('missed', o -> 'missed');
      END IF;
      merged := merged || jsonb_build_object(l, COALESCE(merged -> l, '{}'::jsonb) || jsonb_build_object(s, part));
    END LOOP;
  END LOOP;
  RETURN merged;
END $$;
