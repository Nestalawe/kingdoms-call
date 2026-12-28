-- Is this game open for the signed-in account to join: in setup, and public or inviting the account? The one place
-- the access rules word it: the games rule that lets an account read a game in setup, and the game_players rule by
-- which a player adds their own realm, both ask it (the join form asks the same; get_game_slots words it for itself).
-- game_state holds JSON as text inside jsonb (the portals write JSON.stringify), or older rows an object: both are
-- read; text that isn't valid JSON reads as a public game. security definer, so a rule on games can ask without
-- reading games under its own rules (which would recurse). Signed-in accounts only.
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

REVOKE ALL ON FUNCTION "public"."is_game_open_to_join"(uuid) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."is_game_open_to_join"(uuid) FROM "anon";

REVOKE ALL ON FUNCTION "public"."is_game_open_to_join"(uuid) FROM "authenticated";

GRANT EXECUTE ON FUNCTION "public"."is_game_open_to_join"(uuid) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."is_game_open_to_join"(uuid) TO "service_role";
