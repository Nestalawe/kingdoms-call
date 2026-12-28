-- Who may join a game.
--
-- KD-658: a player adds their own realm only to a game open to them, as the join form asks: in setup, and public or
-- inviting them. is_game_open_to_join holds that question, and the games rule that already worded it asks it too: who
-- reads which game doesn't change.
--
-- KD-659: a GM adds only computer realms (no account), and a GM's change to a realm keeps its player and its game
-- (gm_keeps_realm). Players join for themselves.
--
-- Access rules and functions only; no data changes: every realm already in a game stays.
--
-- Rollback (safe to run twice; its order matters):
--   DROP POLICY IF EXISTS "gp4" ON "public"."game_players";
--   CREATE POLICY "gp4" ON "public"."game_players"
--     FOR INSERT
--     TO PUBLIC
--     WITH CHECK (((game_id IN ( SELECT games.id
--      FROM public.games
--     WHERE (games.gm_user_id = auth.uid()))) AND ( SELECT public.is_game_master() AS is_game_master)));
--   DROP POLICY IF EXISTS "gp5" ON "public"."game_players";
--   CREATE POLICY "gp5" ON "public"."game_players"
--     FOR UPDATE
--     TO PUBLIC
--     USING (((game_id IN ( SELECT games.id
--      FROM public.games
--     WHERE (games.gm_user_id = auth.uid()))) AND ( SELECT public.is_game_master() AS is_game_master)));
--   DROP FUNCTION IF EXISTS "public"."gm_keeps_realm"(uuid, uuid, uuid);
--   DROP POLICY IF EXISTS "gp2" ON "public"."game_players";
--   CREATE POLICY "gp2" ON "public"."game_players"
--     FOR INSERT
--     TO PUBLIC
--     WITH CHECK ((user_id = auth.uid()));
--   DROP POLICY IF EXISTS "read games: its GM, its players, and open games in setup" ON "public"."games";
--   CREATE POLICY "read games: its GM, its players, and open games in setup" ON "public"."games"
--     FOR SELECT
--     TO "authenticated"
--     USING
--       (((gm_user_id = ( SELECT auth.uid() AS uid)) OR public.is_game_member(id) OR ((status = 'setup'::text) AND
--       ((COALESCE((CASE jsonb_typeof(game_state) WHEN 'string'::text THEN CASE WHEN pg_input_is_valid((game_state #>>
--       '{}'::text[]), 'jsonb'::text) THEN ((game_state #>> '{}'::text[]))::jsonb ELSE NULL::jsonb END ELSE game_state END
--       ->> 'visibility'::text), 'public'::text) <> 'private'::text) OR (COALESCE((CASE jsonb_typeof(game_state) WHEN
--       'string'::text THEN CASE WHEN pg_input_is_valid((game_state #>> '{}'::text[]), 'jsonb'::text) THEN ((game_state #>>
--       '{}'::text[]))::jsonb ELSE NULL::jsonb END ELSE game_state END -> 'invited'::text), '[]'::jsonb) ? (( SELECT
--       auth.uid() AS uid))::text)))));
--   DROP FUNCTION IF EXISTS "public"."is_game_open_to_join"(uuid);
SET local check_function_bodies = off;

DROP POLICY "gp2" ON "public"."game_players";

DROP POLICY "gp4" ON "public"."game_players";

DROP POLICY "gp5" ON "public"."game_players";

DROP POLICY "read games: its GM, its players, and open games in setup" ON "public"."games";

CREATE OR REPLACE FUNCTION public.is_game_open_to_join(p_game uuid)
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
  select exists (
    select 1
    from public.games g
    cross join lateral (select case jsonb_typeof(g.game_state)
                                 when 'string' then case when pg_input_is_valid(g.game_state #>> '{}', 'jsonb')
                                                         then (g.game_state #>> '{}')::jsonb end
                                 else g.game_state end as v) cfg
    where g.id = p_game
      and g.status = 'setup'
      and (coalesce(cfg.v ->> 'visibility', 'public') <> 'private'
           or coalesce(cfg.v -> 'invited', '[]'::jsonb) ? (auth.uid())::text))
$function$;

REVOKE ALL ON FUNCTION "public"."is_game_open_to_join"(uuid) FROM PUBLIC, "anon";

GRANT EXECUTE ON FUNCTION "public"."is_game_open_to_join"(uuid) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."is_game_open_to_join"(uuid) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."is_game_open_to_join"(uuid) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."is_game_open_to_join"(uuid) TO "service_role";

CREATE POLICY "gp2" ON "public"."game_players"
  FOR INSERT
  TO PUBLIC
  WITH CHECK (((user_id = auth.uid()) AND public.is_game_open_to_join(game_id)));

CREATE POLICY "read games: its GM, its players, and open games in setup" ON "public"."games"
  FOR SELECT
  TO "authenticated"
  USING (((gm_user_id = ( SELECT auth.uid() AS uid)) OR public.is_game_member(id) OR public.is_game_open_to_join(id)));

CREATE OR REPLACE FUNCTION public.gm_keeps_realm(p_realm uuid, p_game uuid, p_user uuid)
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
  select exists (
    select 1
    from public.game_players gp
    join public.games g on g.id = gp.game_id
    where gp.id = p_realm
      and gp.game_id = p_game
      and gp.user_id is not distinct from p_user
      and g.gm_user_id = auth.uid())
$function$;

REVOKE ALL ON FUNCTION "public"."gm_keeps_realm"(uuid, uuid, uuid) FROM PUBLIC, "anon";

GRANT EXECUTE ON FUNCTION "public"."gm_keeps_realm"(uuid, uuid, uuid) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."gm_keeps_realm"(uuid, uuid, uuid) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."gm_keeps_realm"(uuid, uuid, uuid) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."gm_keeps_realm"(uuid, uuid, uuid) TO "service_role";

CREATE POLICY "gp4" ON "public"."game_players"
  FOR INSERT
  TO PUBLIC
  WITH CHECK (((game_id IN ( SELECT games.id
   FROM public.games
  WHERE (games.gm_user_id = auth.uid()))) AND ( SELECT public.is_game_master() AS is_game_master) AND (user_id IS NULL)));

CREATE POLICY "gp5" ON "public"."game_players"
  FOR UPDATE
  TO PUBLIC
  USING (((game_id IN ( SELECT games.id
   FROM public.games
  WHERE (games.gm_user_id = auth.uid()))) AND ( SELECT public.is_game_master() AS is_game_master)))
  WITH CHECK ((( SELECT public.is_game_master() AS is_game_master) AND public.gm_keeps_realm(id, game_id, user_id)));
