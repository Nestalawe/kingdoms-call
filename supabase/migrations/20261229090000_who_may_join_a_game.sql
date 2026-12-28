-- Who may join a game.
--
-- KD-658: a player adds their own realm only to a game open to them, as the join form asks: in setup, and public or
-- inviting them. is_game_open_to_join holds that question, and the games rule that already worded it asks it too: who
-- reads which game doesn't change.
--
-- Access rules and functions only; no data changes: every realm already in a game stays.
--
-- Rollback (safe to run twice; its order matters):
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
