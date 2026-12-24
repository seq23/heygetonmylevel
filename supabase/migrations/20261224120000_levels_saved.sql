-- Saved levels and group pages for levels.time-2-read.com (24 Dec 2026). Additive only: two new
-- tables and their functions; nothing that exists is changed.
--
-- A saved learner is an app-picked label (two numbers into a word list), an age band, the levels
-- reached per language and subject, and when it was last used. No name, birthday, email, school,
-- free text, answers or writing. A return code is never stored, only its SHA-256.
--
-- The browser can neither read nor write any of this: RLS is on with no policies, the grants are
-- revoked, and every function is for the service role only (the `levels` edge function).

CREATE TABLE public.levels_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  leader_hash text NOT NULL UNIQUE CHECK (leader_hash ~ '^[0-9a-f]{64}$'),
  join_hash text NOT NULL UNIQUE CHECK (join_hash ~ '^[0-9a-f]{64}$'),
  -- when the leader ticked "I am 18 or older, I lead this group and I keep the list of names"
  lead_confirmed_at timestamptz NOT NULL DEFAULT now(),
  -- when the leader ticked parent or school permission for under-13s; NULL = not ticked
  permission_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.levels_learners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code_hash text NOT NULL UNIQUE CHECK (code_hash ~ '^[0-9a-f]{64}$'),
  group_id uuid REFERENCES public.levels_groups (id) ON DELETE SET NULL,
  -- true when joining a group is what saved this learner: deleting the group deletes them
  made_in_group boolean NOT NULL DEFAULT false,
  label text NOT NULL CHECK (label ~ '^[0-9]{1,2}-[0-9]{1,2}$'),
  age_band text NOT NULL CHECK (age_band IN ('under13', 'teen', 'adult')),
  levels jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (pg_column_size(levels) < 4096),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX levels_learners_group ON public.levels_learners (group_id);
CREATE INDEX levels_learners_used ON public.levels_learners (last_used_at);

ALTER TABLE public.levels_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.levels_learners ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.levels_groups FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.levels_learners FROM PUBLIC, anon, authenticated;

-- The union of two saved level sets. A level only goes up; passed grades and finished pieces are
-- added, never removed; only the known languages and subjects are copied.
CREATE FUNCTION public.levels_merge(p_old jsonb, p_new jsonb)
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
      merged := merged || jsonb_build_object(l, COALESCE(merged -> l, '{}'::jsonb) || jsonb_build_object(s, part));
    END LOOP;
  END LOOP;
  RETURN merged;
END $$;

CREATE FUNCTION public.levels_learner_json(r public.levels_learners)
RETURNS jsonb LANGUAGE sql SET search_path = '' AS $$
  SELECT jsonb_build_object('label', r.label, 'age', r.age_band, 'levels', r.levels, 'group', r.group_id IS NOT NULL)
$$;

-- A first save. The browser makes the code, so a retry after a lost reply is the same row (merged,
-- never a second one). It returns nothing about a row that already existed.
CREATE FUNCTION public.levels_create(p_code_hash text, p_label text, p_age text, p_levels jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.levels_learners AS t (code_hash, label, age_band, levels)
  VALUES (p_code_hash, p_label, p_age, public.levels_merge('{}'::jsonb, p_levels))
  ON CONFLICT (code_hash) DO UPDATE SET levels = public.levels_merge(t.levels, p_levels), last_used_at = now();
  RETURN true;
END $$;

-- A later save. It only updates: a device still holding the code of deleted data cannot put it back.
CREATE FUNCTION public.levels_save(p_code_hash text, p_levels jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r public.levels_learners;
BEGIN
  UPDATE public.levels_learners SET levels = public.levels_merge(levels, p_levels), last_used_at = now()
  WHERE code_hash = p_code_hash RETURNING * INTO r;
  IF NOT FOUND THEN RETURN NULL; END IF;
  UPDATE public.levels_groups SET last_used_at = now() WHERE id = r.group_id;
  RETURN public.levels_learner_json(r);
END $$;

CREATE FUNCTION public.levels_load(p_code_hash text)
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.levels_save(p_code_hash, '{}'::jsonb)
$$;

CREATE FUNCTION public.levels_delete(p_code_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  DELETE FROM public.levels_learners WHERE code_hash = p_code_hash;
  RETURN FOUND;
END $$;

-- A learner who has had a birthday. In a group without the permission tick nobody becomes "under 13".
CREATE FUNCTION public.levels_set_age(p_code_hash text, p_age text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r public.levels_learners;
BEGIN
  SELECT * INTO r FROM public.levels_learners WHERE code_hash = p_code_hash FOR UPDATE;
  IF NOT FOUND THEN RETURN 'not_found'; END IF;
  IF p_age = 'under13' AND r.group_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.levels_groups WHERE id = r.group_id AND permission_at IS NOT NULL
  ) THEN RETURN 'permission_needed'; END IF;
  UPDATE public.levels_learners SET age_band = p_age, last_used_at = now() WHERE id = r.id;
  RETURN 'ok';
END $$;

CREATE FUNCTION public.levels_group_create(p_leader_hash text, p_join_hash text, p_permission boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.levels_groups (leader_hash, join_hash, permission_at)
  VALUES (p_leader_hash, p_join_hash, CASE WHEN p_permission THEN now() END)
  ON CONFLICT (leader_hash) DO NOTHING;
  RETURN true;
END $$;

CREATE FUNCTION public.levels_group_view(p_leader_hash text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE g public.levels_groups;
BEGIN
  UPDATE public.levels_groups SET last_used_at = now() WHERE leader_hash = p_leader_hash RETURNING * INTO g;
  IF NOT FOUND THEN RETURN NULL; END IF;
  RETURN jsonb_build_object(
    'permission', g.permission_at IS NOT NULL,
    'learners', (
      SELECT COALESCE(jsonb_agg(jsonb_build_object('id', l.id, 'label', l.label, 'age', l.age_band, 'levels', l.levels) ORDER BY l.created_at, l.id), '[]'::jsonb)
      FROM public.levels_learners l WHERE l.group_id = g.id));
END $$;

-- A new join code: the server keeps only hashes, so a leader who lost the join code gets another,
-- and the old one stops working.
CREATE FUNCTION public.levels_group_new_join(p_leader_hash text, p_join_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.levels_groups SET join_hash = p_join_hash, last_used_at = now()
  WHERE leader_hash = p_leader_hash;
  RETURN FOUND;
END $$;

CREATE FUNCTION public.levels_group_permission(p_leader_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.levels_groups SET permission_at = COALESCE(permission_at, now()), last_used_at = now()
  WHERE leader_hash = p_leader_hash;
  RETURN FOUND;
END $$;

-- Joining. A code that is already saved moves into the group and stays the learner's own; a new one
-- is saved as the group's. The group row is locked, so two joins cannot pass the 100 limit.
CREATE FUNCTION public.levels_group_join(p_join_hash text, p_code_hash text, p_labels text[], p_age text, p_levels jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE g public.levels_groups; r public.levels_learners; known boolean; free text;
BEGIN
  SELECT * INTO g FROM public.levels_groups WHERE join_hash = p_join_hash FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('stop', 'not_found'); END IF;
  SELECT * INTO r FROM public.levels_learners WHERE code_hash = p_code_hash FOR UPDATE;
  known := FOUND;
  IF NOT known OR r.group_id IS DISTINCT FROM g.id THEN
    IF (CASE WHEN known THEN r.age_band ELSE p_age END) = 'under13' AND g.permission_at IS NULL THEN
      RETURN jsonb_build_object('stop', 'permission_needed');
    END IF;
    IF (SELECT count(*) FROM public.levels_learners WHERE group_id = g.id) >= 100 THEN
      RETURN jsonb_build_object('stop', 'full');
    END IF;
    -- a label nobody in this group has: the learner's own when it is free
    SELECT c INTO free
    FROM unnest(CASE WHEN known THEN r.label || p_labels ELSE p_labels END) WITH ORDINALITY AS u (c, i)
    WHERE NOT EXISTS (SELECT 1 FROM public.levels_learners x WHERE x.group_id = g.id AND x.label = c)
    ORDER BY i LIMIT 1;
    IF free IS NULL THEN RETURN jsonb_build_object('stop', 'full'); END IF;
  END IF;
  IF NOT known THEN
    INSERT INTO public.levels_learners (code_hash, group_id, made_in_group, label, age_band, levels)
    VALUES (p_code_hash, g.id, true, free, p_age, public.levels_merge('{}'::jsonb, p_levels))
    RETURNING * INTO r;
  ELSE
    UPDATE public.levels_learners SET
      made_in_group = CASE WHEN group_id = g.id THEN made_in_group ELSE false END,
      group_id = g.id, label = COALESCE(free, label),
      levels = public.levels_merge(levels, p_levels), last_used_at = now()
    WHERE id = r.id RETURNING * INTO r;
  END IF;
  UPDATE public.levels_groups SET last_used_at = now() WHERE id = g.id;
  RETURN public.levels_learner_json(r);
END $$;

-- The three things a leader does to one learner all require that the learner is in that leader's group.
CREATE FUNCTION public.levels_group_new_code(p_leader_hash text, p_learner uuid, p_code_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.levels_learners SET code_hash = p_code_hash, last_used_at = now()
  WHERE id = p_learner AND group_id = (SELECT id FROM public.levels_groups WHERE leader_hash = p_leader_hash);
  RETURN FOUND;
END $$;

-- Removing: a learner the group saved is deleted; a learner who brought their own code keeps it.
CREATE FUNCTION public.levels_group_remove(p_leader_hash text, p_learner uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE gid uuid;
BEGIN
  SELECT id INTO gid FROM public.levels_groups WHERE leader_hash = p_leader_hash;
  DELETE FROM public.levels_learners WHERE id = p_learner AND group_id = gid AND made_in_group;
  IF FOUND THEN RETURN true; END IF;
  UPDATE public.levels_learners SET group_id = NULL WHERE id = p_learner AND group_id = gid;
  RETURN FOUND;
END $$;

CREATE FUNCTION public.levels_group_delete(p_leader_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE gid uuid;
BEGIN
  SELECT id INTO gid FROM public.levels_groups WHERE leader_hash = p_leader_hash FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  DELETE FROM public.levels_learners WHERE group_id = gid AND made_in_group;
  DELETE FROM public.levels_groups WHERE id = gid; -- own-code learners are detached by the key
  RETURN true;
END $$;

-- Deletes saved learners and groups unused for 12 months. Only these two tables. Run daily by the
-- schedule line in docs/levels-saved.md.
CREATE FUNCTION public.levels_purge_unused(p_limit integer DEFAULT 1000)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE learners int; groups int;
BEGIN
  DELETE FROM public.levels_learners WHERE id IN (
    SELECT id FROM public.levels_learners WHERE last_used_at < now() - interval '12 months'
    ORDER BY last_used_at LIMIT GREATEST(COALESCE(p_limit, 0), 0));
  GET DIAGNOSTICS learners = ROW_COUNT;
  DELETE FROM public.levels_groups WHERE id IN (
    SELECT g.id FROM public.levels_groups g WHERE g.last_used_at < now() - interval '12 months'
      AND NOT EXISTS (SELECT 1 FROM public.levels_learners l WHERE l.group_id = g.id AND l.last_used_at >= now() - interval '12 months')
    ORDER BY g.last_used_at LIMIT GREATEST(COALESCE(p_limit, 0), 0));
  GET DIAGNOSTICS groups = ROW_COUNT;
  RETURN learners + groups;
END $$;

-- Gives back one counted hit: a right code is not a guess.
CREATE FUNCTION public.rate_limit_refund(p_bucket text, p_window_seconds integer)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.rate_limit_hits SET hits = GREATEST(hits - 1, 0)
  WHERE bucket = p_bucket
    AND window_start = to_timestamp(floor(extract(epoch FROM now()) / p_window_seconds) * p_window_seconds)
$$;

DO $$
DECLARE f regprocedure;
BEGIN
  FOR f IN SELECT p.oid::regprocedure FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
           WHERE n.nspname = 'public' AND (p.proname LIKE 'levels\_%' OR p.proname = 'rate_limit_refund')
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', f);
  END LOOP;
END $$;
