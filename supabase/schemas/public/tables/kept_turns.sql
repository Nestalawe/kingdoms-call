-- The kept turns (step P2-01): one row per turn the GM's page ran and kept, the light list of them. What each keeps, every
-- realm's secrets, is in kept_turn_contents. Written only by save_turn, in one transaction with the turn's own save (no
-- API role writes it directly). Read by the game's GM and the Overlord, never a player. A turn may have more than one
-- row (a turn run again after the game was put back). save_version is the kept world's schemaVersion; result_hash the
-- SHA-256 of the world the turn made, in hex, before the page stamped the run's time on it: a replay checks itself
-- against it; size_bytes the size of what is kept, before the database compresses it.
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

REVOKE ALL ON TABLE "public"."kept_turns" FROM "anon";

REVOKE ALL ON TABLE "public"."kept_turns" FROM "authenticated";

GRANT SELECT ON TABLE "public"."kept_turns" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."kept_turns" TO "service_role";

REVOKE ALL ON TABLE "public"."kept_turns" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."kept_turns" TO "postgres";
