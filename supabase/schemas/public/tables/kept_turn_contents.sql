-- What a kept turn holds (step P2-01): the world just before it, its orders and its seed, from which the engine plays it
-- again exactly. Every realm's secrets, so no player reads it: may_open_kept_turn says who does. Written only by
-- save_turn. state and slots are text, never jsonb: jsonb reorders an object's fields, and the engine's play depends on
-- their order. slots is a list, in the order the turn loaded the realms: each realm's player_index, whether it is a
-- computer realm, and its orders; no account and no display name.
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

CREATE POLICY "opened by those may_open_kept_turn names" ON "public"."kept_turn_contents"
  FOR SELECT
  TO "authenticated"
  USING (public.may_open_kept_turn(kept_turn_id));

REVOKE ALL ON TABLE "public"."kept_turn_contents" FROM "anon";

REVOKE ALL ON TABLE "public"."kept_turn_contents" FROM "authenticated";

GRANT SELECT ON TABLE "public"."kept_turn_contents" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."kept_turn_contents" TO "service_role";

REVOKE ALL ON TABLE "public"."kept_turn_contents" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."kept_turn_contents" TO "postgres";
