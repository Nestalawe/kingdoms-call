-- The kept turns (step P2-01): each turn's world before it, its orders and its seed, written by save_turn as it saves
-- the turn. kept_turns is the list of them; kept_turn_contents holds what each keeps, which is every realm's secrets.
--
-- What the game needs:
--   the game's GM, or the Overlord, saves a turn through save_turn: the game moves on one turn, and the turn is kept;
--   the kept world comes back word for word, its fields in the order they were in (a replay depends on it);
--   a game already past the turn is left as it is, and nothing is kept;
--   a turn that can't be kept is still saved, and the answer says it wasn't kept;
--   the game's GM and the Overlord read the list; a GM who doesn't play in the game, and the Overlord, open the
--   contents at any time; a GM who plays in it opens them only once the game is over.
-- Also checked:
--   no player, other GM, account in no game or signed-out visitor saves a turn or reads anything kept, during the game
--   or after it;
--   a revoked GM saves no turn;
--   nobody adds, changes or removes a kept turn directly, the game's GM and the Overlord included;
--   a game's kept turns go when the game is deleted.
begin;
\ir ../lib/world.psql
select plan(58);

-- What the page hands over to keep. The world's fields are out of alphabetical order, with a space no JSON writer adds:
-- stored as jsonb, neither would come back.
create function pg_temp.kc_kept() returns jsonb language sql immutable as $$
  select jsonb_build_object('state', '{"zeal": 1,"army":2,"schemaVersion":7}',
                            'slots', '[{"player_index":0,"bot":false,"orders":"p1 marches"}]',
                            'seed', 4294967295, 'build', 'made-up-build', 'resultHash', repeat('ab', 32))
$$;
-- A save of a turn of a game, as the page sends it.
create function pg_temp.kc_save(game text, turn int, kept jsonb default pg_temp.kc_kept()) returns text language sql as $$
  select public.save_turn(pg_temp.kc_game(game), turn, to_jsonb('{"world":"after"}'::text),
                          '{"summary":"after"}'::jsonb, 'active', kept)
$$;
-- A game's row, and what is kept of it, as postgres reads them, whatever the point of view.
create function pg_temp.kc_row(game text) returns public.games language sql security definer as $$
  select * from public.games where id = pg_temp.kc_game(game)
$$;
create function pg_temp.kc_kept_count(game text) returns int language sql security definer as $$
  select count(*)::int from public.kept_turns k join public.kept_turn_contents c on c.kept_turn_id = k.id
   where k.game_id = pg_temp.kc_game(game)
$$;
create function pg_temp.kc_list(game text) returns int language sql as $$
  select pg_temp.kc_count(format('select id from public.kept_turns where game_id = %L', pg_temp.kc_game(game)))
$$;
create function pg_temp.kc_contents() returns int language sql as $$
  select pg_temp.kc_count('select state from public.kept_turn_contents')
$$;

select pg_temp.kc_as('postgres');
select is(public.kc_set_overlord('stranger@example.test', false), 'Overlord set', 'stranger is the Overlord');

-- ── who may not save a turn ──────────────────────────────────────────────────────────────────

select pg_temp.kc_as('p1');
select throws_ok($$select pg_temp.kc_save('A', 3)$$, '42501', 'Only the game''s GM saves its turns.', 'a player saves no turn');
select pg_temp.kc_as('p2');
select throws_ok($$select pg_temp.kc_save('A', 3)$$, '42501', 'Only the game''s GM saves its turns.', 'nor a rival');
select pg_temp.kc_as('gm2');
select throws_ok($$select pg_temp.kc_save('A', 3)$$, '42501', 'Only the game''s GM saves its turns.', 'nor another GM');
select pg_temp.kc_as('invitee');
select throws_ok($$select pg_temp.kc_save('A', 3)$$, '42501', 'Only the game''s GM saves its turns.', 'nor an account in no game');
select pg_temp.kc_as('anon');
select throws_ok($$select pg_temp.kc_save('A', 3)$$, '42501', null, 'nor a signed-out visitor');
select is((pg_temp.kc_row('A')).turn, 3, 'the game stays on its turn');
select is(pg_temp.kc_kept_count('A'), 0, 'and nothing is kept');

-- ── the GM saves a turn, and it is kept ──────────────────────────────────────────────────────

select pg_temp.kc_as('gm');
select is(pg_temp.kc_save('A', 2), 'moved_on', 'a save for a turn the game is past is told so');
select is((pg_temp.kc_row('A')).game_state, '{"world":"Marchwood hidden world"}'::jsonb, 'the world is left as it is');
select is(pg_temp.kc_kept_count('A'), 0, 'and nothing is kept');

select is(pg_temp.kc_save('A', 3), 'kept', 'the game''s GM saves its turn, and it is kept');
select is((pg_temp.kc_row('A')).turn, 4, 'the game moves on one turn');
select is((pg_temp.kc_row('A')).game_state, to_jsonb('{"world":"after"}'::text), 'to the world the turn left');
select is((pg_temp.kc_row('A')).meta, '{"summary":"after"}'::jsonb, 'with its summary');
select is(pg_temp.kc_save('A', 3), 'moved_on', 'the same turn saved again is told the game has moved on');
select is(pg_temp.kc_kept_count('A'), 1, 'and is kept once');

select is((select row(turn, build, save_version, result_hash)::text from public.kept_turns
            where game_id = pg_temp.kc_game('A')),
  row(3, 'made-up-build', 7, repeat('ab', 32))::text, 'the list says which turn, build, save version and result');
select is((select size_bytes from public.kept_turns where game_id = pg_temp.kc_game('A')),
  octet_length(pg_temp.kc_kept() ->> 'state') + octet_length(pg_temp.kc_kept() ->> 'slots'), 'and its size');
select is((select state from public.kept_turn_contents), '{"zeal": 1,"army":2,"schemaVersion":7}',
  'the world is kept word for word, its fields in their order');
select is((select slots from public.kept_turn_contents), pg_temp.kc_kept() ->> 'slots', 'the orders too');
select is((select seed from public.kept_turn_contents), 4294967295::bigint, 'and the largest seed there is');

-- ── a turn that can't be kept is still saved ─────────────────────────────────────────────────

select is(pg_temp.kc_save('A', 4, pg_temp.kc_kept() - 'seed'), 'not_kept', 'a turn with no seed is saved, not kept');
select is((pg_temp.kc_row('A')).turn, 5, 'the game still moves on');
select is(pg_temp.kc_save('A', 5, pg_temp.kc_kept() || '{"state":"not json"}'), 'not_kept', 'so is one whose world can''t be read');
select is(pg_temp.kc_save('A', 6, null), 'not_kept', 'and one handed nothing to keep');
select is((pg_temp.kc_row('A')).turn, 7, 'the game still moves on each time');
select is(pg_temp.kc_kept_count('A'), 1, 'and no half of a record is left');
select is(pg_temp.kc_list('A'), 1, 'nor a line in the list');
select is(public.save_turn(pg_temp.kc_game('A'), 7, to_jsonb('{"world":"after"}'::text), null, 'active', pg_temp.kc_kept()),
  'kept', 'a save with no summary');
select is((pg_temp.kc_row('A')).meta, '{"summary":"after"}'::jsonb, 'leaves the one there');

-- ── the Overlord saves any game's turn ───────────────────────────────────────────────────────

select pg_temp.kc_as('stranger');
select is(pg_temp.kc_save('B', 2), 'kept', 'the Overlord saves the turn of a game another GM runs');
select is(pg_temp.kc_list('A') + pg_temp.kc_list('B'), 3, 'and reads the list of every game');
select is(pg_temp.kc_contents(), 3, 'and opens them all');

-- ── who reads what is kept, while the game runs ──────────────────────────────────────────────

select pg_temp.kc_as('gm');
select is(pg_temp.kc_list('A'), 2, 'the game''s GM reads its list');
select is(pg_temp.kc_list('B'), 0, 'but no other game''s');
select is(pg_temp.kc_contents(), 2, 'a GM who doesn''t play opens their game''s contents, and only theirs');
select pg_temp.kc_as('p1');
select is(pg_temp.kc_list('A') + pg_temp.kc_contents(), 0, 'a player reads nothing kept');
select pg_temp.kc_as('p2');
select is(pg_temp.kc_list('A') + pg_temp.kc_contents(), 0, 'nor a rival');
select pg_temp.kc_as('invitee');
select is(pg_temp.kc_list('A') + pg_temp.kc_contents(), 0, 'nor an account in no game');
select pg_temp.kc_as('anon');
select is(pg_temp.kc_list('A') + pg_temp.kc_contents(), 0, 'nor a signed-out visitor');

-- gm2 now plays in Fenmoor, the game they run.
select pg_temp.kc_as('postgres');
insert into public.game_players (game_id, user_id, player_index, display_name)
  values (pg_temp.kc_game('B'), pg_temp.kc_uid('gm2'), 1, 'Pellgarth');
select pg_temp.kc_as('gm2');
select is(pg_temp.kc_list('B'), 1, 'a GM who plays in their game reads its list');
select is(pg_temp.kc_contents(), 0, 'but opens no contents while it runs');
select is(pg_temp.kc_save('B', 3), 'kept', 'and still saves its turns');

-- ── nobody writes them directly ──────────────────────────────────────────────────────────────

select pg_temp.kc_as('gm');
select is(pg_temp.kc_writes($$insert into public.kept_turns (game_id, turn, size_bytes) values (pg_temp.kc_game('A'), 9, 1)$$), 0,
  'the game''s GM adds no kept turn directly');
select is(pg_temp.kc_writes($$update public.kept_turns set turn = 9$$) + pg_temp.kc_writes($$update public.kept_turn_contents set seed = 1$$), 0,
  'changes none');
select is(pg_temp.kc_writes($$delete from public.kept_turns$$) + pg_temp.kc_writes($$delete from public.kept_turn_contents$$), 0,
  'and removes none');
select pg_temp.kc_as('stranger');
select is(pg_temp.kc_writes($$update public.kept_turn_contents set seed = 1$$) + pg_temp.kc_writes($$delete from public.kept_turns$$), 0,
  'nor does the Overlord');

-- ── once the game is over ────────────────────────────────────────────────────────────────────

select pg_temp.kc_as('postgres');
update public.games set status = 'complete' where id in (pg_temp.kc_game('A'), pg_temp.kc_game('B'));
select pg_temp.kc_as('gm2');
select is(pg_temp.kc_contents(), 2, 'a GM who played opens their game''s contents once it is over');
select pg_temp.kc_as('p1');
select is(pg_temp.kc_list('A') + pg_temp.kc_contents(), 0, 'a player still reads nothing kept');
select pg_temp.kc_as('p3');
select is(pg_temp.kc_list('B') + pg_temp.kc_contents(), 0, 'whichever game they played in');

-- ── a revoked GM ─────────────────────────────────────────────────────────────────────────────

select pg_temp.kc_as('postgres');
delete from public.game_masters where user_id = pg_temp.kc_uid('gm2');
select pg_temp.kc_as('gm2');
select throws_ok($$select pg_temp.kc_save('B', 4)$$, '42501', 'Only the game''s GM saves its turns.', 'a revoked GM saves no turn');
select is(pg_temp.kc_list('B'), 2, 'but still reads the list of the game they ran');

-- ── a deleted game takes them with it ────────────────────────────────────────────────────────

select pg_temp.kc_as('gm');
select lives_ok($$delete from public.games where id = pg_temp.kc_game('A')$$, 'the GM deletes the game');
select pg_temp.kc_as('postgres');
select is((select count(*)::int from public.kept_turns where game_id = pg_temp.kc_game('A')), 0, 'its kept turns go with it');
select is((select count(*)::int from public.kept_turn_contents), 2, 'with their contents, and only its own');

-- ── what each table says it holds ────────────────────────────────────────────────────────────

select isnt(obj_description('public.kept_turns'::regclass, 'pg_class'), null, 'kept_turns says what it holds');
select isnt(obj_description('public.kept_turn_contents'::regclass, 'pg_class'), null, 'so does kept_turn_contents');

select * from finish();
rollback;
