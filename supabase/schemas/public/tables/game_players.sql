CREATE TABLE "public"."game_players" (
  "id"                uuid                     NOT NULL DEFAULT extensions.uuid_generate_v4(),
  "game_id"           uuid                     NOT NULL,
  "user_id"           uuid,
  "player_index"      integer                  NOT NULL,
  "display_name"      text                     NOT NULL,
  "invite_code"       text                     DEFAULT substr(md5((random())::text), 0, 9),
  "orders_submitted"  boolean                  NOT NULL DEFAULT false,
  "turn_report"       jsonb,
  "orders"            jsonb,
  "last_submitted_at" timestamp with time zone,
  "created_at"        timestamp with time zone DEFAULT now(),
  CONSTRAINT "game_players_invite_code_key" UNIQUE (invite_code),
  CONSTRAINT "game_players_pkey" PRIMARY KEY (id),
  CONSTRAINT "game_players_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT "game_players_game_id_fkey" FOREIGN KEY (game_id) REFERENCES public.games(id) ON DELETE CASCADE
);

ALTER TABLE "public"."game_players"
  ENABLE ROW LEVEL SECURITY;

CREATE UNIQUE INDEX game_players_one_per_user ON public.game_players USING btree (game_id, user_id);

-- One realm per slot number in a game (P0-20). The join form picks the next free number by reading the game's
-- slots; a tab that can't see them would otherwise take a number twice.
CREATE UNIQUE INDEX game_players_one_per_number ON public.game_players USING btree (game_id, player_index);

-- A slot is read by the player who holds it and by the game's GM (P0-21). Everyone else sees other realms only
-- through get_game_slots (P0-20). is_game_gm is security definer, so this doesn't recurse.
CREATE POLICY "gp1" ON "public"."game_players"
  FOR SELECT
  TO "authenticated"
  USING (((user_id = ( SELECT auth.uid() AS uid)) OR ( SELECT public.is_game_gm(game_players.game_id) AS is_game_gm)));

-- A player adds their own realm, only to a game open to them: in setup, and public or inviting them, as the join form
-- asks. A GM who plays joins their own game the same way.
CREATE POLICY "gp2" ON "public"."game_players"
  FOR INSERT
  TO PUBLIC
  WITH CHECK (((user_id = auth.uid()) AND public.is_game_open_to_join(game_id)));

-- A player changes their own realm only through the orders function, submit_orders (P2-05): this rule lets a player
-- reach their own realm and refuses every change, with an error. It keeps a page opened before the order form used
-- the function (#620) from showing unsaved orders as sent: its save fails with an error instead. A later pull
-- request removes this rule once no such page remains. The table's update grant stays for the GM's and the
-- Overlord's rules.
CREATE POLICY "a player changes their realm only through the orders function" ON "public"."game_players"
  FOR UPDATE
  TO PUBLIC
  USING ((user_id = auth.uid()))
  WITH CHECK (false);

-- gp4, gp5, gp6: the game's GM adds, changes and removes realms, while still a Game Master (P0-32i, R-097). A GM adds
-- only computer realms (no account), as the Overlord does: players join for themselves (gp2). Nor does a change give a
-- realm to another account or move it to another game (gm_keeps_realm).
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

CREATE POLICY "gp6" ON "public"."game_players"
  FOR DELETE
  TO PUBLIC
  USING (((game_id IN ( SELECT games.id
   FROM public.games
  WHERE (games.gm_user_id = auth.uid()))) AND ( SELECT public.is_game_master() AS is_game_master)));

-- The Overlord is Master GM of every game (P0-32e, D-13): reads, changes and removes any realm, and adds bot realms
-- (no account) when starting a game, as its GM does.
CREATE POLICY "the Overlord reads every realm" ON "public"."game_players"
  FOR SELECT
  TO "authenticated"
  USING (( SELECT public.is_site_admin() AS is_site_admin));

CREATE POLICY "the Overlord adds bot realms" ON "public"."game_players"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((( SELECT public.is_site_admin() AS is_site_admin) AND (user_id IS NULL)));

CREATE POLICY "the Overlord changes any realm" ON "public"."game_players"
  FOR UPDATE
  TO "authenticated"
  USING (( SELECT public.is_site_admin() AS is_site_admin))
  WITH CHECK (( SELECT public.is_site_admin() AS is_site_admin));

CREATE POLICY "the Overlord removes any realm" ON "public"."game_players"
  FOR DELETE
  TO "authenticated"
  USING (( SELECT public.is_site_admin() AS is_site_admin));

-- The Overlord never holds a realm (P0-32d, D-13): no slot is added or changed to be theirs. Rows for other
-- accounts and bot rows (no account) are untouched. Restrictive: it narrows every other rule.
CREATE POLICY "the Overlord holds no realm (insert)" ON "public"."game_players"
  AS RESTRICTIVE
  FOR INSERT
  TO "authenticated"
  WITH CHECK (((user_id IS DISTINCT FROM ( SELECT auth.uid() AS uid)) OR (NOT ( SELECT public.is_site_admin() AS is_site_admin))));

CREATE POLICY "the Overlord holds no realm (update)" ON "public"."game_players"
  AS RESTRICTIVE
  FOR UPDATE
  TO "authenticated"
  USING (true)
  WITH CHECK (((user_id IS DISTINCT FROM ( SELECT auth.uid() AS uid)) OR (NOT ( SELECT public.is_site_admin() AS is_site_admin))));

REVOKE ALL ON TABLE "public"."game_players" FROM "anon";

REVOKE ALL ON TABLE "public"."game_players" FROM "authenticated";

GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE "public"."game_players" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."game_players" TO "service_role";

REVOKE ALL ON TABLE "public"."game_players" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."game_players" TO "postgres";
