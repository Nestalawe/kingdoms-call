-- Does this realm, in a game the signed-in account runs, still have this game and this player (null: a computer
-- realm)? For the game_players rule by which a GM changes a realm, which asks it so a change never gives a realm to
-- another account or moves it to another game: stable, so inside a change it reads the realm as it was before. security
-- definer, so a rule on game_players can ask without reading game_players under its own rules (which would recurse).
-- It answers false for a game the caller doesn't run. Signed-in accounts only.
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

REVOKE ALL ON FUNCTION "public"."gm_keeps_realm"(uuid, uuid, uuid) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."gm_keeps_realm"(uuid, uuid, uuid) FROM "anon";

REVOKE ALL ON FUNCTION "public"."gm_keeps_realm"(uuid, uuid, uuid) FROM "authenticated";

GRANT EXECUTE ON FUNCTION "public"."gm_keeps_realm"(uuid, uuid, uuid) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."gm_keeps_realm"(uuid, uuid, uuid) TO "service_role";
