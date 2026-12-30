-- A turn saved and kept (step P2-01), by the game's GM while still a Game Master, or by the Overlord. In one transaction:
-- 1. the game moves on one turn, to the world, summary and status handed over, only if it is still on p_turn (another
--    tab or device may have run it already). A null summary leaves the one there.
-- 2. the turn is kept: p_kept holds, as the page writes them, state (the world the turn was played from, as JSON text),
--    slots (the realms and their orders, as JSON text), seed, build and resultHash.
-- Keeping never costs a turn: if step 2 fails, step 1 stands. The answer says which: 'kept', 'not_kept' (saved, but not
-- kept) or 'moved_on' (nothing was changed). A cancelled call (a timeout) undoes both.
CREATE OR REPLACE FUNCTION public.save_turn(p_game uuid, p_turn integer, p_new_state jsonb, p_meta jsonb, p_status text, p_kept jsonb)
  RETURNS text
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
declare
  v_state constant text := p_kept ->> 'state';
  v_slots constant text := p_kept ->> 'slots';
  v_kept_turn uuid;
begin
  if not (public.is_site_admin() or (public.is_game_gm(p_game) and public.is_game_master())) then
    raise exception 'Only the game''s GM saves its turns.' using errcode = '42501';
  end if;

  update public.games
     set game_state = p_new_state,
         meta       = coalesce(p_meta, meta),
         status     = p_status,
         turn       = p_turn + 1
   where id = p_game and turn = p_turn;
  if not found then
    return 'moved_on';
  end if;

  begin
    insert into public.kept_turns (game_id, turn, build, save_version, result_hash, size_bytes)
      values (p_game, p_turn, p_kept ->> 'build', (v_state::jsonb ->> 'schemaVersion')::integer,
              p_kept ->> 'resultHash', octet_length(v_state) + octet_length(v_slots))
      returning id into v_kept_turn;
    insert into public.kept_turn_contents (kept_turn_id, state, slots, seed)
      values (v_kept_turn, v_state, v_slots, (p_kept ->> 'seed')::bigint);
  exception when others then
    -- The reason goes to the database's log as its code only: its words could quote the world.
    raise warning 'save_turn: a turn was saved but not kept (%)', sqlstate;
    return 'not_kept';
  end;
  return 'kept';
end
$function$;

REVOKE ALL ON FUNCTION "public"."save_turn"(uuid, integer, jsonb, jsonb, text, jsonb) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."save_turn"(uuid, integer, jsonb, jsonb, text, jsonb) FROM "anon";

REVOKE ALL ON FUNCTION "public"."save_turn"(uuid, integer, jsonb, jsonb, text, jsonb) FROM "authenticated";

GRANT EXECUTE ON FUNCTION "public"."save_turn"(uuid, integer, jsonb, jsonb, text, jsonb) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."save_turn"(uuid, integer, jsonb, jsonb, text, jsonb) TO "service_role";
