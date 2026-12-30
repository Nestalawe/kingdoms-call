-- Every turn kept (step P2-01): the world before it, its orders and its seed.
--
-- Two new tables, kept_turns (the list) and kept_turn_contents (what each keeps, every realm's secrets), and save_turn,
-- which saves a turn and keeps it in one transaction. may_open_kept_turn says who opens the contents.
--
-- Adds only; no data changes. The site that is live now uses none of it, and saves its turns as before.
--
-- Rollback (safe to run twice; it deletes every turn kept so far, and no game changes. Once the page that calls
-- save_turn is live, it saves its turns the old way again, unkept):
--   DROP FUNCTION IF EXISTS "public"."save_turn"(uuid, integer, jsonb, jsonb, text, jsonb);
--   DROP TABLE IF EXISTS "public"."kept_turn_contents";
--   DROP TABLE IF EXISTS "public"."kept_turns";
--   DROP FUNCTION IF EXISTS "public"."may_open_kept_turn"(uuid);
SET local check_function_bodies = off;

CREATE TABLE "public"."kept_turns" (
  "id"           uuid                     NOT NULL DEFAULT extensions.uuid_generate_v4(),
  "game_id"      uuid                     NOT NULL,
  "turn"         integer                  NOT NULL,
  "ran_at"       timestamp with time zone NOT NULL DEFAULT now(),
  "build"        text,
  "save_version" integer,
  "result_hash"  text,
  "size_bytes"   integer                  NOT NULL,
  CONSTRAINT "kept_turns_game_id_fkey" FOREIGN KEY (game_id) REFERENCES public.games(id) ON DELETE CASCADE,
  CONSTRAINT "kept_turns_pkey" PRIMARY KEY (id)
);

COMMENT ON TABLE "public"."kept_turns" IS 'One row per turn run and kept: which game and turn, when, by which build, and its size. The contents are in kept_turn_contents.';

CREATE INDEX kept_turns_game_id_turn_idx ON public.kept_turns USING btree (game_id, turn);

ALTER TABLE "public"."kept_turns"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "the game's GM and the Overlord read the list" ON "public"."kept_turns"
  FOR SELECT
  TO "authenticated"
  USING ((public.is_game_gm(game_id) OR ( SELECT public.is_site_admin() AS is_site_admin)));

CREATE TABLE "public"."kept_turn_contents" (
  "kept_turn_id" uuid   NOT NULL,
  "state"        text   NOT NULL,
  "slots"        text   NOT NULL,
  "seed"         bigint NOT NULL,
  CONSTRAINT "kept_turn_contents_kept_turn_id_fkey" FOREIGN KEY (kept_turn_id) REFERENCES public.kept_turns(id) ON DELETE CASCADE,
  CONSTRAINT "kept_turn_contents_pkey" PRIMARY KEY (kept_turn_id)
);

COMMENT ON TABLE "public"."kept_turn_contents" IS 'What each kept turn holds: the world before it, every realm''s orders and its seed. Every realm''s secrets: no player reads it.';

ALTER TABLE "public"."kept_turn_contents"
  ENABLE ROW LEVEL SECURITY;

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

REVOKE ALL ON FUNCTION "public"."may_open_kept_turn"(uuid) FROM PUBLIC, "anon";

GRANT EXECUTE ON FUNCTION "public"."may_open_kept_turn"(uuid) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."may_open_kept_turn"(uuid) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."may_open_kept_turn"(uuid) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."may_open_kept_turn"(uuid) TO "service_role";

CREATE POLICY "opened by those may_open_kept_turn names" ON "public"."kept_turn_contents"
  FOR SELECT
  TO "authenticated"
  USING (public.may_open_kept_turn(kept_turn_id));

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

REVOKE ALL ON FUNCTION "public"."save_turn"(uuid, integer, jsonb, jsonb, text, jsonb) FROM PUBLIC, "anon";

GRANT EXECUTE ON FUNCTION "public"."save_turn"(uuid, integer, jsonb, jsonb, text, jsonb) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."save_turn"(uuid, integer, jsonb, jsonb, text, jsonb) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."save_turn"(uuid, integer, jsonb, jsonb, text, jsonb) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."save_turn"(uuid, integer, jsonb, jsonb, text, jsonb) TO "service_role";

REVOKE ALL ON TABLE "public"."kept_turns" FROM "anon";

REVOKE ALL ON TABLE "public"."kept_turns" FROM "authenticated";

GRANT SELECT ON TABLE "public"."kept_turns" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."kept_turns" TO "service_role";

REVOKE ALL ON TABLE "public"."kept_turns" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."kept_turns" TO "postgres";

REVOKE ALL ON TABLE "public"."kept_turn_contents" FROM "anon";

REVOKE ALL ON TABLE "public"."kept_turn_contents" FROM "authenticated";

GRANT SELECT ON TABLE "public"."kept_turn_contents" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."kept_turn_contents" TO "service_role";

REVOKE ALL ON TABLE "public"."kept_turn_contents" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."kept_turn_contents" TO "postgres";
