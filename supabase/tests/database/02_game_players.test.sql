-- game_players: a realm's slot (who plays it, their orders, their latest report).
--
-- What the game needs:
--   a player reads their own slot in full, and saves, submits and revises their own orders through the orders
--   function (submit_orders: its own tests are in 23_saving_orders);
--   a signed-in account joins a game in setup as itself: a public one, or a private one it's invited to. The game's GM
--   joins their own game the same way;
--   the GM reads every slot of their own game, writes the reports, clears orders, adds bot realms and
--   removes a realm.
-- Also checked: nobody reads another realm's slot (other realms are seen only through get_game_slots, P0-20),
-- nobody joins a running or finished game, nor a private one without an invitation; nobody changes another realm's
-- slot or puts another account into a game, the game's GM neither (by adding a realm, or by changing one's account or
-- its game); only the game's GM adds computer realms or removes realms, and a player's own slot changes only through
-- the orders function (P2-05): its report, its game, its place and a finished game's orders stay as they are, and a
-- direct change of its orders is refused with an error (so a page opened before the order form used the function says
-- the save failed).
begin;
\ir ../lib/world.psql
select plan(46);

-- ── what the game needs ──────────────────────────────────────────────────────────────────────

select pg_temp.kc_as('p1');
select is(pg_temp.kc_count($$select orders, turn_report from public.game_players
          where game_id = pg_temp.kc_game('A') and user_id = auth.uid()$$), 1,
  'a player reads their own slot, orders and report');
select is(pg_temp.kc_writes($$select public.submit_orders(pg_temp.kc_game('A'), 3,
          '{"orders":{},"encounterPlans":{},"forTurn":3}'::jsonb, false)$$), 1,
  'a player saves a draft of their orders');
select is(pg_temp.kc_writes($$select public.submit_orders(pg_temp.kc_game('A'), 3,
          '{"orders":{},"encounterPlans":{},"forTurn":3}'::jsonb, true)$$), 1,
  'a player submits their orders');

select pg_temp.kc_as('stranger');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name, turn_report)
          values (pg_temp.kc_game('S'), auth.uid(), 0, 'Ashby Hold', '{"status":"joined"}')$$), 1,
  'a signed-in account joins an open public game as itself');

select pg_temp.kc_as('invitee');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('P'), auth.uid(), 0, 'Lunehall')$$), 1,
  'an invited account joins the private game');

select pg_temp.kc_as('gm');
select is(pg_temp.kc_count($$select orders, turn_report from public.game_players
          where game_id = pg_temp.kc_game('A')$$), 4,
  'the GM reads every slot of their own game');
select is(pg_temp.kc_writes($$update public.game_players
          set turn_report = '{"report":"turn 4"}', orders = null, orders_submitted = false
          where game_id = pg_temp.kc_game('A')$$), 4,
  'the GM writes every realm''s report and clears the orders');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name, turn_report)
          values (pg_temp.kc_game('S'), null, 1, 'Ironhold', '{"isBot":true}')$$), 1,
  'the GM adds a bot realm to their own game');
select is(pg_temp.kc_writes($$delete from public.game_players
          where game_id = pg_temp.kc_game('A') and player_index = 3$$), 1,
  'the GM removes a realm from their own game');

-- ── who may join: a game in setup, public or inviting the account ────────────────────────────

select pg_temp.kc_as('gm');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('S'), auth.uid(), 0, 'Oakenhold')$$), 1,
  'a GM who plays joins their own public game as itself');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('P'), auth.uid(), 0, 'Oakenhold')$$), 0,
  'but not their own private game without inviting themself, as the join form says');

select pg_temp.kc_as('stranger');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('P'), auth.uid(), 0, 'Ashby Hold')$$), 0,
  'an account that isn''t invited can''t join a private game');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('A'), auth.uid(), 4, 'Ashby Hold')$$), 0,
  'nobody joins a running game');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('C'), auth.uid(), 4, 'Ashby Hold')$$), 0,
  'nor a finished one');
select is(pg_temp.kc_outcome($$select public.is_game_open_to_join(pg_temp.kc_game('S'))::text$$), 'ok:true',
  'a public game in setup is open to any signed-in account');
select is(pg_temp.kc_outcome($$select public.is_game_open_to_join(pg_temp.kc_game('A'))::text$$), 'ok:false',
  'a running game isn''t');
select pg_temp.kc_as('anon');
select throws_ok($$select public.is_game_open_to_join(pg_temp.kc_game('S'))$$, '42501', null,
  'a signed-out visitor can''t ask whether a game is open to join');

-- The portals save a game's settings as JSON text inside jsonb, and an invitation counts only while in setup.
select pg_temp.kc_as('postgres');
update public.games set game_state = to_jsonb(game_state::text) where id = pg_temp.kc_game('P');
select pg_temp.kc_as('invitee');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('P'), auth.uid(), 0, 'Lunehall')$$), 1,
  'an invited account joins a private game whose settings are saved as text');
select pg_temp.kc_as('stranger');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('P'), auth.uid(), 0, 'Ashby Hold')$$), 0,
  'an account that isn''t invited still can''t');
select pg_temp.kc_as('postgres');
update public.games set status = 'active' where id = pg_temp.kc_game('P');
select pg_temp.kc_as('invitee');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('P'), auth.uid(), 0, 'Lunehall')$$), 0,
  'an invited account can''t join once the game has started');

-- ── a GM seats no account: players join for themselves ───────────────────────────────────────

select pg_temp.kc_as('gm');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('S'), pg_temp.kc_uid('p3'), 1, 'Pressed')$$), 0,
  'the GM can''t add a realm for another account to their own game');
select is(pg_temp.kc_writes($$update public.game_players set user_id = pg_temp.kc_uid('p3')
          where game_id = pg_temp.kc_game('A') and player_index = 2$$), 0,
  'nor give a computer realm to an account');
select is(pg_temp.kc_writes($$update public.game_players set user_id = pg_temp.kc_uid('stranger')
          where game_id = pg_temp.kc_game('A') and player_index = 0$$), 0,
  'nor give a player''s realm to another account');
select is(pg_temp.kc_writes($$update public.game_players set user_id = auth.uid()
          where game_id = pg_temp.kc_game('A') and player_index = 2$$), 0,
  'nor take a realm for themself');
select is(pg_temp.kc_writes($$update public.game_players set user_id = null
          where game_id = pg_temp.kc_game('A') and player_index = 0$$), 0,
  'nor turn a player''s realm into a computer realm');
select is(pg_temp.kc_writes($$update public.game_players set game_id = pg_temp.kc_game('S')
          where game_id = pg_temp.kc_game('A') and player_index = 0$$), 0,
  'nor move a player''s realm to another of their games');
select is(pg_temp.kc_outcome($$select public.gm_keeps_realm(id, game_id, user_id)::text from public.game_players
          where game_id = pg_temp.kc_game('A') and player_index = 0$$), 'ok:true',
  'a realm left with its player and its game is kept');
select pg_temp.kc_as('p1');
select is(pg_temp.kc_outcome($$select public.gm_keeps_realm(id, game_id, user_id)::text from public.game_players
          where game_id = pg_temp.kc_game('A') and user_id = auth.uid()$$), 'ok:false',
  'the question answers only the game''s GM');
select pg_temp.kc_as('anon');
select throws_ok($$select public.gm_keeps_realm(pg_temp.kc_game('A'), pg_temp.kc_game('A'), null)$$, '42501', null,
  'and a signed-out visitor can''t ask it');

-- ── nobody reads another realm's slot (P0-21) ─────────────────────────────────────────────────

select pg_temp.kc_as('p2');
select is(pg_temp.kc_count($$select orders, turn_report from public.game_players
          where game_id = pg_temp.kc_game('A') and player_index = 0$$), 0,
  'a rival can''t read another realm''s orders or report');
select is(pg_temp.kc_count($$select id from public.game_players where game_id = pg_temp.kc_game('A')$$), 1,
  'a player reads only their own slot of their game');

select pg_temp.kc_as('p3');
select is(pg_temp.kc_count($$select id from public.game_players where game_id = pg_temp.kc_game('A')$$), 0,
  'a player in another game can''t read the game''s slots');

select pg_temp.kc_as('gm2');
select is(pg_temp.kc_count($$select id from public.game_players where game_id = pg_temp.kc_game('A')$$), 0,
  'another GM can''t read the game''s slots');

-- ── nobody changes another realm's slot ──────────────────────────────────────────────────────

select pg_temp.kc_as('p2');
select is(pg_temp.kc_writes($$update public.game_players set orders = '{"orders":"forged"}'
          where game_id = pg_temp.kc_game('A') and player_index = 0$$), 0,
  'a rival can''t write another realm''s orders');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('S'), pg_temp.kc_uid('p3'), 1, 'Pressed')$$), 0,
  'a player can''t put another account into a game');
select is(pg_temp.kc_writes($$delete from public.game_players where game_id = pg_temp.kc_game('A')$$), 0,
  'a player can''t remove any realm, their own included');

-- ── a player's own slot changes only through the orders function (P2-05) ─────────────────────

select pg_temp.kc_as('p1');
select is(pg_temp.kc_writes($$update public.game_players set turn_report = '{"report":"another report"}'
          where game_id = pg_temp.kc_game('A') and user_id = auth.uid()$$), 0,
  'a player''s own slot changes only through the orders function: its report stays as the turn wrote it');
select is(pg_temp.kc_writes($$update public.game_players set game_id = pg_temp.kc_game('P')
          where game_id = pg_temp.kc_game('A') and user_id = auth.uid()$$), 0,
  'a player''s own slot changes only through the orders function: it stays in the game it joined');
select is(pg_temp.kc_writes($$update public.game_players set player_index = 5
          where game_id = pg_temp.kc_game('A') and user_id = auth.uid()$$), 0,
  'a player''s own slot changes only through the orders function: its place in the game stays as it is');
select is(pg_temp.kc_writes($$update public.game_players set orders = '{"orders":"hold"}', orders_submitted = true
          where game_id = pg_temp.kc_game('C') and user_id = auth.uid()$$), 0,
  'a player''s own slot changes only through the orders function: a finished game''s orders stay as they were');
select throws_ok($$update public.game_players set orders = '{"orders":"hold"}', orders_submitted = true
          where game_id = pg_temp.kc_game('A') and user_id = auth.uid()$$, '42501', null,
  'a player''s own slot changes only through the orders function: a direct change of its orders is refused with an error');

select pg_temp.kc_as('gm2');
select is(pg_temp.kc_writes($$update public.game_players set turn_report = '{}'
          where game_id = pg_temp.kc_game('A')$$), 0,
  'another GM can''t write the game''s slots');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('A'), null, 5, 'Interloper')$$), 0,
  'another GM can''t add a realm to the game');
select is(pg_temp.kc_writes($$delete from public.game_players where game_id = pg_temp.kc_game('A')$$), 0,
  'another GM can''t remove the game''s realms');

select pg_temp.kc_as('anon');
select is(pg_temp.kc_count($$select id from public.game_players$$), 0,
  'a signed-out visitor can''t read any slot');
select is(pg_temp.kc_writes($$insert into public.game_players (game_id, user_id, player_index, display_name)
          values (pg_temp.kc_game('S'), null, 1, 'Nobody')$$), 0,
  'a signed-out visitor can''t join a game');

select * from finish();
rollback;
