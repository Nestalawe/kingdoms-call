-- May the signed-in account open what this kept turn holds (step P2-01)? The Overlord, always. The game's GM too, unless
-- they hold a realm in the game: then only once the game is over, as the contents are every rival's secrets. For
-- kept_turn_contents' rule. security definer, so it asks the games and their realms without their own rules. Signed-in
-- accounts only.
CREATE OR REPLACE FUNCTION public.may_open_kept_turn(p_kept_turn uuid)
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
  select public.is_site_admin() or exists (
    select 1
    from public.kept_turns k
    join public.games g on g.id = k.game_id
    where k.id = p_kept_turn
      and g.gm_user_id = auth.uid()
      and (g.status = 'complete' or not public.is_game_member(g.id)))
$function$;

REVOKE ALL ON FUNCTION "public"."may_open_kept_turn"(uuid) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."may_open_kept_turn"(uuid) FROM "anon";

REVOKE ALL ON FUNCTION "public"."may_open_kept_turn"(uuid) FROM "authenticated";

GRANT EXECUTE ON FUNCTION "public"."may_open_kept_turn"(uuid) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."may_open_kept_turn"(uuid) TO "service_role";
