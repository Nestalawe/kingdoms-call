// The turn's shell: its one failure path, its database writes and its dice.
// runTurn always returns {ok, committed, conflict, error}, and a failed run puts the players' orders back only when the
// turn was not saved.
// Each test stages a small game with two human realms (one has sent its orders, one has only saved a draft) and one
// failure on the fake database (tests/lib/fake-db.ts, the GM's world):
// - the orders can't be cleared: the run stops, nothing changes, the orders stay in;
// - the save fails: the turn stays where it was and the orders go back exactly as they were loaded;
// - a realm's orders can't be read (malformed JSON): the same, and runTurn returns instead of throwing;
// - the save answers with an error but went through: the turn counts as saved, and the orders stay spent;
// - the save answers with an error and the game can't be read again: nothing is put back;
// - a turn report fails after the save (the post-save guard): the turn stands, the orders stay spent, and the GM is
//   told the turn was saved;
// - and none: the turn's writes, in order (the clear, the save, each realm's report and its snapshot, the GM's log,
//   the telemetry), each payload agreeing with the others.
// And the turn's dice: each turn plays from a seed of its own, drawn from the page's dice and returned, and the page
// gets its own dice back; the shell hands resolveTurn that seed; the turn the page plays is the one the engine plays
// alone, on its modules, from that seed.
// And the check of a saved game at load and the stop: the GM page plays a turn from the made-up save of version 0
// (tests/fixtures/saves/version-0.json, the shape of a live game's save at version 0): the turn is saved at this
// build's version (5) and the message says nothing of the check; with a battle's mark left on a company, the stop
// refuses the turn before anything is written, the orders stay in, and the message names the place, never its value;
// with a known leak (a march's tag on a garrison company), the turn runs and is saved, and the message names the
// place, and still does once the page has refreshed the game; and a new game's Turn 0, then two turns, on the fake
// database, each message with nothing of the check. The staged games are whole saves (Turn 0's settings: the bots'
// strength and diplomacy), as the stop needs.
// And the GM's log: each line the turn stores keeps its kind, and the GM page draws a force's rows by it alone (a line
// of an older turn, with none, as its words), in its colour of six hex digits or the default grey.
// And a turn run elsewhere meanwhile, on the fake databases: the save matches no row, so the run is discarded and
// nothing is put back.
// And the turn kept (P2-01): the record handed the save is the world as loaded, each realm's orders and the turn's seed,
// with the page's build and the hash of the result; a record that can't be kept, or a database without the function
// (the save goes the way it went before), leaves the turn run and saved, and the GM is told it was not kept.
// And the seats: with each bot realm's seat handed the page by the league's set-up, the page plays the turn the engine
// alone plays with the same seats, not the one it plays with none.
// Level 4 (page): these are the GM portal's database calls, made by the turn's shell (runTurn, src/ui/gm/turn-shell.ts)
// around the engine's resolveTurn; the shell runs only in the booted page, against its database.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The turn's one failure path: with one failure staged on the fake database (its world's `failing`, or a save
// that lands but answers with an error), `runTurn` returns `{ok, committed, conflict, error}` every time and never
// throws. The GM says no: nothing runs. The orders can't be cleared: the turn doesn't run and the orders stay in. The
// save fails, or a realm's orders are malformed JSON: the game stays on its turn and every realm's orders go back as
// loaded (a draft stays a draft). The save errs but landed: the turn counts as saved and the orders stay spent; and if
// the game then can't be read again, nothing is put back. The post-save guard (passes on its base too): a turn
// report that throws leaves the turn saved and advanced, the orders spent, and the GM told so. The turn's
// writes (passes on its base too): every write a turn makes, recorded in order at the page's `Db` (the function
// and its arguments; the access-layer tests, `tests/db/`, prove each function's query), is the clear, the conditional
// save, then each realm's report with its `turn_logs` snapshot, the GM's log and the telemetry; the save carries the
// world, its summary (`meta`, of the world saved) and the new turn; each report is its snapshot, stamped with the
// page's build (planted on copies of the site: no stamp, no summary, the GM's log on the wrong turn and a snapshot
// before its report each turn it red). Each turn's seed (fails on its base, which returns none):
// with the page's dice pinned to a stream the test follows, each turn's seed is the page's next number as a 32-bit
// integer in [1, 2^32), two turns get two seeds, the same page dice give the same seeds, a draw the page makes while
// the save is out comes from its own dice, and after the turns the page carries on with them (planted on copies of the
// site: the raw float, a reseed never given back, the dice lent across the save, and the reports off the turn's dice
// each turn it red). The seed handed (fails on its base, where the shell lent the dice itself): `resolveTurn`
// is handed, after the state, the slot rows and the turn, exactly the seed `runTurn` returns, each turn its own. The
// same result (fails on its base): one turn of `scripted-05` (`lib/matrix-game.ts`) on the page, then
// `resolveTurn`, the Spy-stealth step and `buildReports()` on the engine's modules (fresh)
// from the seed the page returned, on the same world and rows: the world after the turn, the GM's log and each report
// are the same byte for byte, once the shell's stamps (the turn mode's `turnRanAt` and `nextDeadlineAt`, each report's
// `engineStamp`) are taken out of both by one function. The check of a saved game at load (fails on its
// base, whose turn says nothing of it): the
// page plays a turn from the version-0 fixture (`fixtures/saves/version-0.json`, an all-bot game), saved at version 5
// with nothing of the check in the message; the stop (red on its base, which plays the turn): with a battle's
// mark left on a company, the turn is refused, nothing is written, the orders stay in, and the message names the place
// and not its value; with a known leak (`_fromGarrison` on a garrison company), the turn runs and is saved, and the
// message names the place, and does again once the page has refreshed the game; a new game's Turn 0 (`runTurn0`,
// `commitTurn0`) then two turns, each saved at version 5, no message saying anything of the check (planted on copies:
// the message without the check, its words not shown again after the refresh, the stop taken out, the known list
// emptied, the stop after the clear, each red). The GM's log
// (both red on its base): every line the turn stores keeps its kind, and the GM page's log (`loadTurnLog`)
// draws a force's rows by a line's kind, a line of another kind opening with the force marker as its words, and an
// older turn's line, with no kind, by its words. Level 4: these are the database calls of the turn's shell
// (`runTurn`, `src/ui/gm/turn-shell.ts`), around the engine's `resolveTurn`; the shell runs only in the booted page.
// TypeScript, in `page/`
import '../lib/the-whole-engine.ts';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import '../lib/jsdom-loaded-with-the-file.ts';
import { webcrypto } from 'node:crypto';
import { bootJsdom, DB_VERSION, readPage, type PageWindow } from '../lib/boot.ts';
import {
  aGameMastersWorld,
  makeAFakeDbHoldingTheGameMastersTurn,
  makeAFakeDbHoldingTheGameMastersWorld,
  type AChangeTheGameMastersTurnSent,
  type AGameWithItsRealms,
  type ARowTheGameMastersWorldHolds,
  type TheGameMastersWorld,
} from '../lib/fake-db.ts';
import type { ARealm, Db } from '../../src/db/the-db-interface-and-its-areas.ts';
import { GAME, slotRowsJson } from '../lib/matrix-game.ts';
import { newWorldOnFreshEngineModules } from '../lib/the-matrix-games-world-made-on-fresh-engine-modules.ts';
import { plantAtStart, plantedSite } from '../lib/source.ts';
import { THE_NAME_THE_LEAGUE_HANDS_THE_PAGE_THE_SEATS_UNDER } from '../../src/ui/gm/the-name-the-league-hands-the-page-the-seats-under.ts';

const NOW = '2026-10-01T12:00:00Z';
const ERROR = { message: 'the database is unreachable' };

interface Outcome {
  ok?: boolean;
  committed?: boolean;
  conflict?: boolean;
  error?: string;
  seed?: number;
}

/** A row of the fake database's GM world, as the test stages it. */
type Row = ARowTheGameMastersWorldHolds;

// The staged rows take their dates from the test process's clock; hold it still, as deterministic-boot does.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(NOW) });
});
afterEach(() => {
  vi.useRealTimers();
});

const SENT = JSON.stringify({ orders: {}, encounterPlans: {}, kingSkills: {}, forTurn: 1 });
const DRAFT = JSON.stringify({ orders: {}, encounterPlans: {}, kingSkills: {}, forTurn: 1, draft: true });

interface Staged {
  /** What the fake database holds (tests/lib/fake-db.ts, the GM's world). */
  world: TheGameMastersWorld;
  /** The hooks every Db call of the page passes through, in order (hookedDb). */
  hooks: AHookOnTheDbCalls[];
  W: PageWindow;
  /** What the page logged with console.error. */
  logged: string[];
  /** Runs one turn of the staged game, as the Resolve Turn button does (the GM says yes). */
  run(): Promise<Outcome>;
  game(): Row;
  players(): Row[];
  /** What the GM sees under the game. */
  message(): string;
}

// Boots the GM portal (or `page`, a GM portal built from a planted copy of src/) and stages Turn 1 of a two-realm
// game: realm 0 has sent its orders, realm 1 has saved a draft (any other payload counts as sent).
async function stage(orders: [string, string] = [SENT, DRAFT], page?: string): Promise<Staged> {
  return seat(await boot(4321, page), twoRealmsOnTurnOne(orders));
}

// The world of a two-realm game on Turn 1, made in the booted page, and its slot rows with `orders`.
function twoRealmsOnTurnOne(orders: [string, string]): (W: PageWindow) => { world: string; rows: Row[] } {
  return (W) => {
    W['__sp'] = [0, 1].map((i) => ({
      id: i,
      gamePlayerId: 'gp' + String(i),
      isBot: false,
      name: 'Realm' + String(i),
      kingName: 'King' + String(i),
      kingdomName: 'Realm' + String(i),
      race: ['Human', 'Elven'][i],
      alignment: ['Good', 'Neutral'][i],
      temper: 'Brave',
      skills: { melee: 1, tactical: 1, march: 1, white: 1, naval: 0, sage: 1, explorer: 1 },
    }));
    W.eval(`(function(){ const g=generateNewGame(__sp,{cols:8,rows:7},0,{seaPct:20});
      g.turnMode={mode:'manual',time:'20:00',everyDays:1,nextDeadlineAt:null,turnRanAt:new Date().toISOString()};
      g.botDifficulty='hard'; g.botDiplomacy='normal'; window.__G=g; })()`);
    return {
      world: String(W.eval('JSON.stringify(__G)')),
      rows: orders.map((o, i) => ({
        id: 'G1gp' + String(i),
        game_id: 'G1',
        user_id: 'u' + String(i),
        player_index: i,
        display_name: 'Realm' + String(i),
        orders_submitted: o !== DRAFT,
        orders: o,
        turn_report: JSON.stringify({}),
      })),
    };
  };
}

interface Booted {
  world: TheGameMastersWorld;
  hooks: AHookOnTheDbCalls[];
  W: PageWindow;
  logged: string[];
}

/** One call the page made to its Db: its area and function (e.g. "theTurnAsTheGameMasterRunsIt.writeThisLog"), its
 *  arguments, and the query the fake's world ran for it ("table.op", e.g. "games.update"; none for a call that runs
 *  no query of the world). */
interface ADbCall {
  readonly name: string;
  readonly args: readonly unknown[];
  readonly ran: string | undefined;
}
/** A hook on the page's Db calls: handed each call and its answer, it gives back the answer the page gets. */
type AHookOnTheDbCalls = (call: ADbCall, answer: unknown) => unknown;

// The fake's `db`, each function of each area passing its call and its answer through `hooks`, in order. The fake runs
// a query when the function is called (tests/lib/fake-db.ts), so the query noted last in `world.calls` is the call's.
function hookedDb(db: Db, world: TheGameMastersWorld, hooks: readonly AHookOnTheDbCalls[]): Db {
  const areas = Object.entries(db).map(([areaName, area]) => [
    areaName,
    Object.fromEntries(
      Object.entries(area as Record<string, unknown>).map(([name, fn]) => [
        name,
        typeof fn !== 'function'
          ? fn
          : (...args: unknown[]) => {
              const before = world.calls.length;
              const answer: unknown = (fn as (...a: unknown[]) => unknown)(...args);
              const ran = world.calls.length > before ? world.calls[world.calls.length - 1] : undefined;
              const call = { name: `${areaName}.${name}`, args, ran };
              return hooks.reduce((a, hook) => hook(call, a), answer);
            },
      ]),
    ),
  ]);
  return Object.fromEntries(areas) as Db;
}

// Boots the GM portal (or `page`) on the fake database's GM world, with the page's dice seeded from `seed`.
async function boot(seed = 4321, page = 'kingdoms-call-gm-portal.html'): Promise<Booted> {
  const world = aGameMastersWorld();
  const hooks: AHookOnTheDbCalls[] = [];
  const logged: string[] = [];
  const dom = bootJsdom(readPage(page), {
    supabase: { createClient: () => ({}) },
    db: hookedDb(makeAFakeDbHoldingTheGameMastersWorld(DB_VERSION, world).db, world, hooks),
    seed,
    now: NOW,
    setup(w) {
      w.console.error = (...a) => logged.push(a.map(String).join(' '));
      w.console.warn = () => undefined;
      w.console.log = () => undefined;
    },
  });
  const W = dom.window;
  await new Promise((r) => setTimeout(r, 900));
  expect(logged, 'the GM portal boots without errors').toEqual([]);
  W['currentUser'] = { id: 'gm1' };
  return { world, hooks, W, logged };
}

// Puts a game on Turn 1 into the booted page's database: the world `game` makes (JSON) and its slot rows.
function seat({ world, hooks, W, logged }: Booted, game: (W: PageWindow) => { world: string; rows: Row[] }): Staged {
  const { world: state, rows } = game(W);
  world.tables.games.push(theGameRow(W, state, rows));
  world.tables.game_players.push(...rows);
  return {
    world,
    hooks,
    W,
    logged,
    async run() {
      W['__game'] = structuredClone(world.tables.games[0]);
      W.eval('window.confirm=()=>true;');
      const result = (await W.eval('runTurn({game:__game})')) as Outcome | undefined;
      await new Promise((r) => setTimeout(r, 30));
      return result ?? { error: 'runTurn returned ' + String(result) };
    },
    game: () => world.tables.games[0] ?? {},
    players: () => world.tables.game_players,
    message: () => String(W.eval("document.getElementById('detail-msg').textContent")),
  };
}

// The game's row on Turn 1, holding `world` (JSON) and its summary, for `rows`' realms.
function theGameRow(W: PageWindow, world: string, rows: readonly Row[]): Row {
  W['__world'] = world;
  return {
    id: 'G1',
    name: 'Failure path',
    gm_user_id: 'gm1',
    status: 'active',
    turn: 1,
    max_players: rows.length,
    max_turns: 0,
    created_at: new Date().toISOString(),
    game_state: world,
    meta: W.eval('JSON.parse(JSON.stringify(buildGameMeta(JSON.parse(__world))))'),
  };
}

// Each realm's orders as the database holds them.
const ordersOf = (t: Staged) => t.players().map((p) => ({ orders: p['orders'], submitted: p['orders_submitted'] }));
const asLoaded = [
  { orders: SENT, submitted: true },
  { orders: DRAFT, submitted: false },
];
const spent = [
  { orders: null, submitted: false },
  { orders: null, submitted: false },
];

// Makes every save of the game (a query that updates games) answer with an error after it has been applied (a save
// that timed out but landed), and, with `rereadFails`, every read of games after that save answer with an error too.
function saveLandsButErrs(t: Staged, rereadFails = false): void {
  let saved = false;
  const anError = (answer: unknown) => Promise.resolve(answer).then(() => ({ data: null, error: ERROR }));
  t.hooks.push((call, answer) => {
    if (call.ran === 'games.update') {
      saved = true;
      return anError(answer);
    }
    if (saved && rereadFails && call.ran === 'games.select') return anError(answer);
    return answer;
  });
}

/** One write the page made: the Db function it called, and its arguments, copied as JSON at the call (the page may
 *  change what it sent afterwards). */
interface Write {
  /** e.g. "theTurnAsTheGameMasterRunsIt.writeThisLog" */
  call: string;
  args: unknown[];
}

// Records every write the page makes from now on, in order: each Db call whose query changes a table (an update,
// insert, upsert or delete); reads and the database's functions are left out. The access-layer tests prove each
// function's query (tests/db/).
function recordWrites(t: Staged): Write[] {
  const writes: Write[] = [];
  t.hooks.push((call, answer) => {
    const [table, op] = (call.ran ?? '').split('.');
    if (table && table !== 'rpc' && op !== 'select')
      writes.push({ call: call.name, args: JSON.parse(JSON.stringify(call.args)) as unknown[] });
    return answer;
  });
  return writes;
}

test('the GM says no: the run stops and says so', async () => {
  const t = await stage();
  try {
    t.W.eval('window.confirm=()=>false;');
    t.W['__game'] = structuredClone(t.game());
    const result = (await t.W.eval('runTurn({game:__game})')) as Outcome | undefined;
    expect(result).toMatchObject({ ok: false, committed: false });
    expect(t.game()['turn']).toBe(1);
    expect(ordersOf(t)).toEqual(asLoaded);
  } finally {
    t.W.close();
  }
}, 30_000);

test('the orders cannot be cleared: the turn does not run, and the orders stay in', async () => {
  const t = await stage();
  try {
    t.world.failing['game_players.update'] = ERROR;
    const result = await t.run();
    expect(result, 'the run reports its failure').toMatchObject({ ok: false, committed: false });
    expect(t.game()['turn'], 'the game is still on Turn 1').toBe(1);
    expect(ordersOf(t), 'the orders are still in, as sent').toEqual(asLoaded);
    expect(t.message()).toMatch(/could not be cleared/);
  } finally {
    t.W.close();
  }
}, 30_000);

test('the save fails: the turn stays, and the orders go back exactly as they were', async () => {
  const t = await stage();
  try {
    t.world.failing['games.update'] = ERROR;
    const result = await t.run();
    expect(result, 'the run reports its failure').toMatchObject({ ok: false, committed: false, conflict: false });
    expect(t.game()['turn'], 'the game is still on Turn 1').toBe(1);
    expect(ordersOf(t), 'the sent orders are back, and the draft is still a draft').toEqual(asLoaded);
    expect(t.message()).toMatch(/Error saving: the database is unreachable/);
    expect(t.message()).toMatch(/orders have been restored/);
    expect(t.logged.join('\n')).toMatch(/runTurn error/);
  } finally {
    t.W.close();
  }
}, 30_000);

test("a realm's orders can't be read: runTurn returns, the turn stays, and the orders go back", async () => {
  const malformed = '{"orders":{';
  const t = await stage([malformed, DRAFT]);
  try {
    let thrown: unknown = null;
    const result = await t.run().catch((e: unknown) => {
      thrown = e;
      return {};
    });
    expect(thrown, 'runTurn returns rather than throwing').toBe(null);
    expect(result, 'the run reports its failure').toMatchObject({ ok: false, committed: false });
    expect(t.game()['turn'], 'the game is still on Turn 1').toBe(1);
    expect(ordersOf(t), 'every realm has its orders back, as loaded').toEqual([
      { orders: malformed, submitted: true },
      { orders: DRAFT, submitted: false },
    ]);
  } finally {
    t.W.close();
  }
}, 30_000);

test('the save answers with an error but went through: the turn counts as saved, and the orders stay spent', async () => {
  const t = await stage();
  try {
    saveLandsButErrs(t);
    const result = await t.run();
    expect(result, 'the run failed, but the turn was saved').toMatchObject({ ok: false, committed: true });
    expect(t.game()['turn'], 'the game is on Turn 2').toBe(2);
    expect(ordersOf(t), 'the orders were not put back').toEqual(spent);
    expect(t.message()).toMatch(/Turn 1 WAS saved/);
  } finally {
    t.W.close();
  }
}, 30_000);

test('the save answers with an error and the game cannot be read again: nothing is put back', async () => {
  const t = await stage();
  try {
    saveLandsButErrs(t, true);
    const result = await t.run();
    expect(result, 'the run reports its failure').toMatchObject({ ok: false, committed: false });
    expect(ordersOf(t), 'the orders were not put back onto a turn that may be saved').toEqual(spent);
    expect(t.message()).toMatch(/may or may not have gone through/);
  } finally {
    t.W.close();
  }
}, 30_000);

// Passes on its base too: it holds the guard for any change to keep.
// The page's report builder fails: it is built from a copy of src/ whose buildTurnReport throws (tests/lib/source.ts).
test('a turn report fails after the save: the turn stands, and the orders stay spent', async () => {
  const site = plantedSite({
    'views/turn-report.ts': (code, file) =>
      plantAtStart(code, file, 'buildTurnReport', "throw new Error('a report could not be built');"),
  });
  const t = await stage(undefined, path.join(site.dir, 'kingdoms-call-gm-portal.html'));
  try {
    const result = await t.run();
    expect(result, 'the run failed after the save').toMatchObject({ ok: false, committed: true, conflict: false });
    expect(result.error).toBe('a report could not be built');
    expect(t.game()['turn'], 'the game is on Turn 2').toBe(2);
    expect(ordersOf(t), 'the orders were not put back').toEqual(spent);
    expect(t.message()).toMatch(/Turn 1 WAS resolved and saved/);
  } finally {
    t.W.close();
    site.remove();
  }
}, 30_000);

test('a realm that gave no orders has a snapshot that says so: its orders are none (R-514)', async () => {
  const t = await stage([SENT, '']);
  try {
    const writes = recordWrites(t);
    expect(await t.run()).toMatchObject({ ok: true, committed: true, turn: 2 });
    const snapshots = writes
      .filter((w) => w.call.endsWith('.writeThisLog'))
      .map((w) => w.args[0] as Row)
      .filter((row) => row['player_index'] !== -1)
      .map((row) => [row['player_index'], (row['entries'] as Row)['ordersGiven']]);
    expect(snapshots).toEqual([
      [0, SENT],
      [1, null],
    ]);
  } finally {
    t.W.close();
  }
}, 30_000);

// Passes on its base too: it holds the shell's writes for any later change to keep.
test("a turn's writes: the clear, the save, then each realm's report, the GM's log and the telemetry", async () => {
  const t = await stage();
  try {
    const writes = recordWrites(t);
    const result = await t.run();
    expect(result).toMatchObject({ ok: true, committed: true, turn: 2 });
    const turn = 'theTurnAsTheGameMasterRunsIt.';
    expect(
      writes.map((w) => w.call),
      'the writes, in order: the save comes before any report',
    ).toEqual([
      turn + 'clearTheOrdersOfEveryRealmOfThisGame',
      turn + 'saveThisTurnAndKeepIt',
      turn + 'giveThisRealmItsTurnReport',
      turn + 'writeThisLog',
      turn + 'giveThisRealmItsTurnReport',
      turn + 'writeThisLog',
      turn + 'writeThisLog',
      'theStatistics.writeTheseTurnRecords',
    ]);
    const [clear, save, report0, snapshot0, report1, snapshot1, gmLog, telemetry] = writes.map((w) => w.args);
    expect(clear, 'every realm of the game has its orders cleared').toEqual(['G1']);

    // The save: the world after the turn, its summary for the game list, and the turn it now stands on.
    expect(save?.slice(0, 2), 'the game is saved only while it is on Turn 1').toEqual(['G1', 1]);
    const saved = save?.[2] as Row;
    expect(Object.keys(saved)).toEqual(['game_state', 'meta', 'status']);
    expect(saved).toMatchObject({ status: 'active' });
    const world = JSON.parse(String(saved['game_state'])) as { turn: number; turnMode: Record<string, unknown> };
    expect(world.turn).toBe(2);
    expect(world.turnMode, 'the shell stamps the run').toMatchObject({ mode: 'manual', nextDeadlineAt: null });
    expect(Date.parse(String(world.turnMode['turnRanAt']))).toBeGreaterThanOrEqual(Date.parse(NOW));
    const metaOf = t.W.eval('(gs)=>JSON.stringify(buildGameMeta(gs))') as (gs: unknown) => string;
    expect(saved['meta'], 'the summary is of the world saved').toEqual(JSON.parse(metaOf(world)));

    // Each realm's report: on its own row, stamped with the page's build; its turn_logs snapshot is the report with the
    // orders the realm gave for the turn just run, as its row held them, sent or a draft (R-514). The report on the
    // realm's own row carries no orders.
    const stamp = t.W.eval('KC_BUILD_STAMP') as string;
    for (const [realm, [report, snapshot]] of [
      [report0, snapshot0?.[0]],
      [report1, snapshot1?.[0]],
    ].entries()) {
      expect(report, `realm ${String(realm)}'s report goes on its own row, as its words`).toEqual([
        'G1gp' + String(realm),
        expect.any(String),
      ]);
      const sent = JSON.parse(String((report as unknown[])[1])) as Row;
      expect(sent).toMatchObject({ playerIndex: realm, turnNumber: 2, engineStamp: stamp });
      expect(sent).not.toHaveProperty('ordersGiven');
      expect(Object.keys(snapshot as Row)).toEqual(['game_id', 'player_index', 'turn', 'entries']);
      expect(snapshot, `realm ${String(realm)}'s snapshot is its report and the orders it gave`).toEqual({
        game_id: 'G1',
        player_index: realm,
        turn: 1,
        entries: { ...sent, ordersGiven: [SENT, DRAFT][realm] },
      });
    }

    // The GM's whole log of the turn, then one statistics row per realm.
    expect(Object.keys(gmLog?.[0] as Row)).toEqual(['game_id', 'player_index', 'turn', 'entries']);
    expect(gmLog?.[0]).toMatchObject({ game_id: 'G1', player_index: -1, turn: 1 });
    const lines = (gmLog?.[0] as Row)['entries'] as Row[];
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.every((e) => typeof e['type'] === 'string' && typeof e['text'] === 'string')).toBe(true);
    expect((telemetry?.[0] as Row[]).map((r) => [r['game_id'], r['turn'], r['player_index'], r['build']])).toEqual([
      ['G1', 1, 0, `GM ${stamp} tel1`],
      ['G1', 1, 1, `GM ${stamp} tel1`],
    ]);
  } finally {
    t.W.close();
  }
}, 30_000);

// Fails on its base, where runTurn returns no seed and the turn draws from the page's own dice.
test('each turn plays from its own seed, and the page gets its dice back', async () => {
  // The page's dice pinned to a stream the test can follow (as the screenshot tour pins them, tests/lib/screens.ts); the
  // test also draws the page's next number while each save is out, as other page code could.
  const followed = async () => {
    const t = await stage();
    try {
      t.W.eval('kcRng.use(kcRngStream(77));');
      const duringSave: number[] = [];
      t.hooks.push((call, answer) => {
        if (call.ran === 'games.update') duringSave.push(t.W.eval('kcRng()') as number);
        return answer;
      });
      const first = await t.run();
      const second = await t.run();
      expect(first, 'turn 1 was saved').toMatchObject({ ok: true, committed: true, turn: 2 });
      expect(second, 'turn 2 was saved').toMatchObject({ ok: true, committed: true, turn: 3 });
      return { seeds: [first.seed, second.seed], duringSave, after: t.W.eval('kcRng()') as number };
    } finally {
      t.W.close();
    }
  };
  const run = await followed();
  // The page's stream: each turn takes one number for its seed, and the page draws the rest.
  const { kcRngStream } = await import('../../src/engine/rng.ts');
  const page = kcRngStream(77);
  const [seed1, draw1, seed2, draw2, after] = Array.from({ length: 5 }, () => page());
  const seedOf = (x = 0) => Math.floor(x * 2 ** 32) || 1;
  for (const seed of run.seeds) {
    expect(Number.isInteger(seed), `the seed ${String(seed)} is an integer`).toBe(true);
    expect(seed).toBeGreaterThanOrEqual(1);
    expect(seed).toBeLessThan(2 ** 32);
  }
  expect(run.duringSave, "while the save is out, the page draws from its own dice, not the turn's").toEqual([
    draw1,
    draw2,
  ]);
  expect(run.seeds, "each turn's seed is the page's next number, as a 32-bit integer").toEqual([
    seedOf(seed1),
    seedOf(seed2),
  ]);
  expect(run.seeds[0], 'two turns, two seeds').not.toBe(run.seeds[1]);
  expect(run.after, 'after the turns, the page carries on with its own dice').toBe(after);
  expect((await followed()).seeds, 'the same page dice give the same seeds').toEqual(run.seeds);
}, 60_000);

// Fails on its base, where the shell lent the turn its dice itself and handed resolveTurn three arguments.
// resolveTurn takes the seed and lends itself the dice (tests/unit/the-turns-own-dice-from-its-seed).
// What resolveTurn is handed is recorded by a page built from a copy of src/ whose resolveTurn records it first thing
// (tests/lib/source.ts).
test('the shell hands resolveTurn the seed it returns, each turn its own', async () => {
  const site = plantedSite({
    'engine/run-turn.ts': (code, file) =>
      plantAtStart(
        code,
        file,
        'resolveTurn',
        '(globalThis.__handed||(globalThis.__handed=[])).push([...arguments].slice(3));',
      ),
  });
  const t = await stage(undefined, path.join(site.dir, 'kingdoms-call-gm-portal.html'));
  try {
    const first = await t.run();
    const second = await t.run();
    expect(first, 'turn 1 was saved').toMatchObject({ ok: true, committed: true, turn: 2 });
    expect(second, 'turn 2 was saved').toMatchObject({ ok: true, committed: true, turn: 3 });
    expect(first.seed, 'two turns, two seeds').not.toBe(second.seed);
    expect(
      JSON.parse(String(t.W.eval('JSON.stringify(__handed)'))),
      'what resolveTurn was handed after the state, the slot rows and the turn',
    ).toEqual([[first.seed], [second.seed]]);
  } finally {
    t.W.close();
    site.remove();
  }
}, 60_000);

// The turn's output with the shell's stamps taken out, as JSON: the time of the run and the next deadline in the
// world's turn mode, and each report's engineStamp (null from the engine, the page's build on the page). The page's
// and the engine's output both go through it.
function engineOutput(state: string, log: unknown, reports: Map<unknown, string>) {
  const world = JSON.parse(state) as { turnMode?: Record<string, unknown> };
  if (world.turnMode) {
    delete world.turnMode['turnRanAt'];
    delete world.turnMode['nextDeadlineAt'];
  }
  const unstamped = (report: string) => {
    const r = JSON.parse(report) as Record<string, unknown>;
    delete r['engineStamp'];
    return JSON.stringify(r);
  };
  return {
    state: JSON.stringify(world),
    log: JSON.stringify(log),
    reports: [...reports].map(([realm, report]) => [realm, unstamped(report)]),
  };
}

// '' when the two are the same, byte for byte; else where they first differ, with a little of each.
function firstDifference(a: string, b: string): string {
  if (a === b) return '';
  let i = 0;
  while (a[i] === b[i]) i++;
  return `at ${String(i)} of ${String(a.length)}/${String(b.length)}: ${a.slice(i - 40, i + 80)} | ${b.slice(i - 40, i + 80)}`;
}

// Fails on its base, where runTurn returns no seed. Level 4 (page): the page's turn, through its shell and database, is
// half of what is compared; the other half is the engine alone, on its modules (fresh: vi.resetModules).
/** The turn of scripted-05's world `world` the page plays from its seed (on `GAME.seed`'s page dice), with the seats
 *  the league hands the page, if any (or the value `madeOnThePage` makes on the page, in their place):
 *  its output (engineOutput) and its seed. */
async function thePagesTurn(world: string, seats?: unknown, madeOnThePage?: (W: PageWindow) => unknown) {
  const t = seat(await boot(GAME.seed), () => ({ world, rows: JSON.parse(slotRowsJson(world, 1)) as Row[] }));
  try {
    if (seats !== undefined)
      t.W[THE_NAME_THE_LEAGUE_HANDS_THE_PAGE_THE_SEATS_UNDER] = (
        t.W.eval('(j)=>JSON.parse(j)') as (j: string) => unknown
      )(JSON.stringify(seats));
    if (madeOnThePage) t.W[THE_NAME_THE_LEAGUE_HANDS_THE_PAGE_THE_SEATS_UNDER] = madeOnThePage(t.W);
    const result = await t.run();
    expect(result, 'the page saved the turn').toMatchObject({ ok: true, committed: true, turn: 2 });
    const logs = t.world.tables.turn_logs;
    const page = engineOutput(
      String(t.game()['game_state']),
      logs.find((l) => l['player_index'] === -1)?.['entries'],
      new Map(
        logs
          .filter((l) => Number(l['player_index']) >= 0)
          .map((l) => {
            const row = t.players().find((p) => p['player_index'] === l['player_index']);
            return [l['player_index'], String(row?.['turn_report'])];
          }),
      ),
    );
    return { page, seed: Number(result.seed) };
  } finally {
    t.W.close();
  }
}

/** The same turn played by the engine alone, on fresh modules, its dice started from the page's turn seed `seed`, on
 *  the same world and slot rows, with the same seats, if any: its output (engineOutput), and the warnings and errors
 *  its console was given (`said`), which each test checks are none. Its console is quiet. */
async function theEngineAlonesTurn(world: string, seed: number, seats?: unknown) {
  vi.resetModules();
  await import('../lib/the-whole-engine.ts');
  const { kcRng, kcRngStream: theStreamOfASeed } = await import('../../src/engine/rng.ts');
  const theTurn = await import('../../src/engine/run-turn.ts');
  const theReports = await import('../../src/views/every-realms-report-and-the-lines-each-realm-reads.ts');
  kcRng.seed(GAME.seed);
  const said: string[] = [];
  const tell =
    (how: string) =>
    (...a: unknown[]) => {
      said.push(how + ': ' + a.map(String).join(' '));
    };
  const theConsoleQuiet = [
    vi.spyOn(console, 'log').mockImplementation(() => undefined),
    vi.spyOn(console, 'info').mockImplementation(() => undefined),
    vi.spyOn(console, 'debug').mockImplementation(() => undefined),
    vi.spyOn(console, 'warn').mockImplementation(tell('warn')),
    vi.spyOn(console, 'error').mockImplementation(tell('error')),
  ];
  kcRng.use(theStreamOfASeed(seed));
  const resolveTurn = theTurn.resolveTurn as unknown as (
    state: string,
    rows: unknown,
    turn: number,
    seed?: number,
    seats?: unknown,
  ) => {
    state: string;
    log: unknown;
    spyStealthAndInvisibilityStampedForTheReports(): void;
    whatTheReportsRead(): unknown;
  };
  const buildReports = theReports.buildReports as unknown as (whatTheReportsRead: unknown) => {
    reports: { gp: Row; report: unknown }[];
    gmLog: unknown;
  };
  const rows: unknown = JSON.parse(slotRowsJson(world, 1));
  const resolved = seats === undefined ? resolveTurn(world, rows, 1) : resolveTurn(world, rows, 1, undefined, seats);
  resolved.spyStealthAndInvisibilityStampedForTheReports();
  // The GM's log in words, as the views write it for the shell to save.
  const { reports, gmLog } = buildReports(resolved.whatTheReportsRead());
  for (const spy of theConsoleQuiet) spy.mockRestore();
  return {
    ...engineOutput(
      resolved.state,
      gmLog,
      new Map(reports.map(({ gp, report }) => [gp['player_index'], JSON.stringify(report)])),
    ),
    said,
  };
}

test('the page plays the turn the engine plays from the seed the shell returns', async () => {
  const world = await newWorldOnFreshEngineModules(GAME.seed);
  const { page, seed } = await thePagesTurn(world);
  const alone = await theEngineAlonesTurn(world, seed);
  expect(alone.said, 'the engine alone warns and errs nowhere in the turn').toEqual([]);

  expect(
    page.reports.map(([realm]) => realm),
    "the scripted player's report, and no bot's",
  ).toEqual([0]);
  expect(firstDifference(page.state, alone.state), 'the world after the turn').toBe('');
  expect(firstDifference(page.log, alone.log), "the GM's log").toBe('');
  expect(page.reports, 'each report').toEqual(alone.reports);
}, 60_000);

/** The newest weights file with every number changed: a whole number one more, a share below one a tenth less, any
 *  other a tenth more (as simulation/every-seat-on-changed-weights-plays-as-the-newest-weights-edited-to-them-…). */
async function theNewestWeightsWithEveryNumberChanged() {
  const { THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION } =
    await import('../../src/engine/bots/the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts');
  const changed = (n: number): number => (Number.isInteger(n) ? n + 1 : n < 1 ? n * 0.9 : n * 1.1);
  return Object.fromEntries(
    Object.entries(THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION).map(([kind, names]) => [
      kind,
      Object.fromEntries(Object.entries(names).map(([name, n]) => [name, changed(n)])),
    ]),
  );
}

// Red on its base, whose shell hands resolveTurn no seats: the league's set-up hands the page each bot
// realm's seat (realms 1 to 3 of scripted-05 on changed weights), and the page plays the turn the engine alone plays
// with the same seats, which is not the turn it plays with none. Level 4 (page): that the shell hands the seats the
// page holds to resolveTurn shows only in the booted page; the seats' own checks are unit and simulation tests.
test('with seats handed the page, the page plays the turn the engine plays with the same seats', async () => {
  const world = await newWorldOnFreshEngineModules(GAME.seed);
  const weights = await theNewestWeightsWithEveryNumberChanged();
  const seats = { 1: { weights }, 2: { weights }, 3: { weights } };
  const { page, seed } = await thePagesTurn(world, seats);
  const seated = await theEngineAlonesTurn(world, seed, seats);
  const unseated = await theEngineAlonesTurn(world, seed);
  expect([...seated.said, ...unseated.said], 'the engine alone warns and errs nowhere in either turn').toEqual([]);

  expect(firstDifference(page.state, seated.state), 'the world after the turn').toBe('');
  expect(firstDifference(page.log, seated.log), "the GM's log").toBe('');
  expect(page.reports, 'each report').toEqual(seated.reports);
  expect(seated.state, 'the seated turn is not the turn with no seats').not.toBe(unseated.state);
}, 60_000);

// The shell takes the seats only as plain data. Seats held in an object made by a class (its
// own fields would be refused as seats: a weights file with nothing in it) are no seats: the turn plays as with none.
test('the shell takes the seats only as plain data: anything else is no seats', async () => {
  const world = await newWorldOnFreshEngineModules(GAME.seed);
  const { page: madeByAClass } = await thePagesTurn(world, undefined, (W) =>
    W.eval('(() => { class Seats { constructor() { this[1] = { weights: {} }; } } return new Seats(); })()'),
  );
  const { page: none } = await thePagesTurn(world);
  expect(firstDifference(madeByAClass.state, none.state), 'the world after the turn').toBe('');
}, 60_000);

// ── Every turn kept (P2-01) ────
describe('each turn is kept: the world before it, its orders and its seed', () => {
  /** What the database keeps of the game's turns: the list, and what each holds. */
  const keptOf = (t: Staged) => ({ list: t.world.tables.kept_turns, contents: t.world.tables.kept_turn_contents });
  const NOT_KEPT = /Turn 1 ran, but was not kept/;

  test('a turn that runs is kept as it was played, and the GM is told', async () => {
    const t = await stage();
    try {
      // jsdom has no crypto.subtle and no TextEncoder, which every browser has
      Object.defineProperty(t.W['crypto'], 'subtle', { value: webcrypto.subtle });
      t.W['TextEncoder'] = TextEncoder;
      const before = String(t.game()['game_state']);
      const result = await t.run();
      expect(result).toMatchObject({ ok: true, committed: true, turn: 2 });
      const { list, contents } = keptOf(t);
      expect(list).toEqual([
        {
          id: expect.any(String) as unknown,
          game_id: 'G1',
          turn: 1,
          build: t.W.eval('KC_BUILD_STAMP'),
          result_hash: expect.stringMatching(/^[0-9a-f]{64}$/) as unknown,
        },
      ]);
      expect(contents).toEqual([
        {
          kept_turn_id: list[0]?.['id'],
          state: before,
          slots: JSON.stringify([
            { player_index: 0, bot: false, orders: SENT },
            { player_index: 1, bot: false, orders: DRAFT },
          ]),
          seed: result.seed,
        },
      ]);
      expect(t.message()).toContain('Turn 1 was kept.');
      expect(t.message()).not.toMatch(NOT_KEPT);
    } finally {
      t.W.close();
    }
  }, 30_000);

  test('a turn that cannot be kept still runs, and the GM is told, also once the page has refreshed the game', async () => {
    const t = await stage();
    try {
      t.world.failing['kept_turns.insert'] = ERROR;
      t.W['currentGame'] = structuredClone(t.game());
      expect(await t.run()).toMatchObject({ ok: true, committed: true, turn: 2 });
      expect(t.game()['turn']).toBe(2);
      expect(ordersOf(t), 'the orders are spent').toEqual(spent);
      expect(keptOf(t)).toEqual({ list: [], contents: [] });
      expect(t.message()).toMatch(/Turn 1 resolved!/);
      expect(t.message()).toMatch(NOT_KEPT);
      await new Promise((r) => setTimeout(r, 2600));
      expect(t.message()).toMatch(NOT_KEPT);
    } finally {
      t.W.close();
    }
  }, 30_000);

  test('a database without the function: the turn is saved the way it was before, and the GM is told it was not kept', async () => {
    const t = await stage();
    try {
      t.world.missingFunctions.add('save_turn');
      const writes = recordWrites(t);
      expect(await t.run()).toMatchObject({ ok: true, committed: true, turn: 2 });
      expect(writes.slice(0, 2).map((w) => w.call)).toEqual([
        'theTurnAsTheGameMasterRunsIt.clearTheOrdersOfEveryRealmOfThisGame',
        'theTurnAsTheGameMasterRunsIt.saveThisGameWhileOnThisTurnAndAnswerItsId',
      ]);
      expect(Object.keys(writes[1]?.args[2] as Row)).toEqual(['game_state', 'meta', 'turn', 'status']);
      expect([t.game()['turn'], ordersOf(t)]).toEqual([2, spent]);
      expect(t.message()).toMatch(NOT_KEPT);
    } finally {
      t.W.close();
    }
  }, 30_000);
});

// ── The check of a saved game at load ────
describe('the GM page plays a turn from a version-0 save', () => {
  const VERSION_0 = fs.readFileSync(path.join(import.meta.dirname, '../fixtures/saves/version-0.json'), 'utf8');
  type Save = Record<string, unknown> & { turn: number; players: unknown[] };
  /** The slot rows of the fixture's all-bot game, as the GM page's Turn 0 writes them. */
  const botRows = (save: Save): Row[] =>
    save.players.map((_, pi) => ({
      id: 'G1gp' + String(pi),
      game_id: 'G1',
      user_id: null,
      player_index: pi,
      display_name: 'Realm' + String(pi),
      orders_submitted: false,
      orders: null,
      turn_report: JSON.stringify({ isBot: true, playerSetup: {} }),
    }));
  const THE_CHECK = /this build of Kingdoms Call doesn't know|Save check/;
  const A_LEAKED_MARKS_VALUE = 'Captain Ostrel of the Ember Coast';
  const THE_LEAKED_MARK = "characters.0.armies.2: a field this build doesn't know, _flakTargeted";

  test('as it is: the turn is saved at version 5, and the message says nothing of the check', async () => {
    const save = JSON.parse(VERSION_0) as Save;
    expect(save['schemaVersion']).toBeUndefined();
    const t = seat(await boot(), () => ({ world: VERSION_0, rows: botRows(save) }));
    try {
      t.game()['turn'] = save.turn;
      expect(await t.run()).toMatchObject({ ok: true, committed: true, turn: save.turn + 1 });
      const saved = JSON.parse(String(t.game()['game_state'])) as Save;
      expect([saved.turn, saved['schemaVersion']]).toEqual([save.turn + 1, 5]);
      expect(t.message()).toMatch(/Turn 4 resolved!/);
      expect(t.message()).not.toMatch(THE_CHECK);
    } finally {
      t.W.close();
    }
  }, 60_000);

  test("with a field this build doesn't know (a battle's mark left on a company): the turn is refused before anything changes, the orders stay in, and the message names the place, not its value", async () => {
    const save = JSON.parse(VERSION_0) as Save & { characters: { armies: Record<string, unknown>[] }[] };
    const company = save.characters[0]?.armies[2];
    if (!company) throw new Error('the fixture’s first hero leads fewer than three companies');
    company['_flakTargeted'] = A_LEAKED_MARKS_VALUE;
    const world = JSON.stringify(save);
    const rows = botRows(save).map((r, i) =>
      i === 0 ? { ...r, user_id: 'u0', orders: SENT, orders_submitted: true } : r,
    );
    const t = seat(await boot(), () => ({ world, rows }));
    try {
      t.game()['turn'] = save.turn;
      const writes = recordWrites(t);
      const ordersBefore = ordersOf(t);
      expect(await t.run()).toMatchObject({ ok: false, committed: false, conflict: false });
      expect(writes, 'nothing was written').toEqual([]);
      expect([t.game()['turn'], t.game()['game_state']], 'the game as it was').toEqual([save.turn, world]);
      expect(ordersOf(t), 'the orders stay in').toEqual(ordersBefore);
      expect(ordersBefore[0]).toEqual({ orders: SENT, submitted: true });
      expect(t.world.tables.turn_logs, 'no log written').toEqual([]);
      const said = t.message();
      expect(said).toContain(
        `⚠ Turn 4: The saved game holds 1 thing this build of Kingdoms Call doesn't know, so the turn did not run. ` +
          `Please send this list to the Kingdoms Call team: ${THE_LEAKED_MARK}.`,
      );
      expect(said).toContain('Nothing was changed, and the orders are still in.');
      expect(said).not.toContain(A_LEAKED_MARKS_VALUE);
      expect(said).not.toMatch(/resolved!/);
    } finally {
      t.W.close();
    }
  }, 60_000);

  test("with a known leak (a march's rally tag left on a garrison company): the turn runs and is saved, and the message names the place, not its value, after the refresh too", async () => {
    const save = JSON.parse(VERSION_0) as Save & {
      world: { provinces: { garrisonArmies?: Record<string, unknown>[] }[] };
    };
    const garrison = save.world.provinces[12]?.garrisonArmies?.[0];
    if (!garrison) throw new Error('the fixture’s province 12 holds no garrison');
    garrison['_fromGarrison'] = true;
    const THE_KNOWN_LEAK = "world.provinces.12.garrisonArmies.0: a field this build doesn't know, _fromGarrison";
    const t = seat(await boot(), () => ({ world: JSON.stringify(save), rows: botRows(save) }));
    try {
      t.game()['turn'] = save.turn;
      t.W['currentGame'] = { id: 'G1', turn: save.turn, status: 'active' };
      expect(await t.run()).toMatchObject({ ok: true, committed: true, turn: save.turn + 1 });
      expect((JSON.parse(String(t.game()['game_state'])) as Save).turn, 'the turn was saved').toBe(save.turn + 1);
      const said = t.message();
      expect(said).toMatch(/Turn 4 resolved!/);
      expect(said).toContain(
        "⚠ The saved game holds 1 thing this build of Kingdoms Call doesn't know, and the turn ran on it as it was. " +
          `Please send this list to the Kingdoms Call team: ${THE_KNOWN_LEAK}.`,
      );
      // the page refreshes the game two seconds after the turn, which empties the message: the check's words come back
      await new Promise((r) => setTimeout(r, 2600));
      expect(t.message()).toContain(THE_KNOWN_LEAK);
      expect(t.message()).not.toMatch(/Turn 4 resolved!/);
    } finally {
      t.W.close();
    }
  }, 60_000);

  test("a new game's Turn 0, then two turns: each saved at version 5, no message says anything of the check", async () => {
    const { world, W } = await boot();
    try {
      const settings = {
        allBot: true,
        mapSize: 'p3',
        maxTurns: 12,
        turnMode: { mode: 'manual', time: '20:00', everyDays: 1, nextDeadlineAt: null, turnRanAt: null },
      };
      const games = world.tables.games;
      games.push({
        id: 'G1',
        name: 'Two turns from Turn 0',
        gm_user_id: 'gm1',
        status: 'setup',
        turn: 0,
        max_players: 3,
        max_turns: 0,
        created_at: new Date().toISOString(),
        game_state: JSON.stringify(settings),
        meta: null,
      });
      const message = () => String(W.eval("document.getElementById('detail-msg').textContent"));
      W.eval('window.confirm=()=>true;');
      await W.eval("openGame('G1')");
      await W.eval('runTurn0()');
      await W.eval('commitTurn0()');
      const game = () => games[0] ?? {};
      expect([game()['status'], game()['turn']], message()).toEqual(['active', 1]);
      expect((JSON.parse(String(game()['game_state'])) as Save)['schemaVersion'], 'Turn 0 writes version 5').toBe(5);
      for (const turn of [1, 2]) {
        W['__game'] = structuredClone(game());
        expect(await W.eval('runTurn({game:__game})'), `turn ${String(turn)}`).toMatchObject({
          ok: true,
          turn: turn + 1,
        });
        expect(message()).toMatch(new RegExp(`Turn ${String(turn)} resolved!`));
        expect(message()).not.toMatch(THE_CHECK);
        const saved = JSON.parse(String(game()['game_state'])) as Save;
        expect([saved.turn, saved['schemaVersion']]).toEqual([turn + 1, 5]);
      }
    } finally {
      W.close();
    }
  }, 60_000);
});

// ── The GM's log as the GM page draws it ────
describe("the GM's log keeps each line's kind, and the GM page draws a force's rows by it", () => {
  const A_FORCE = 'a force drawn up for battle';
  const marked = (force: Record<string, unknown>) => '⚑FORCE⚑' + JSON.stringify(force);
  const aForce = (name: string, type: string) =>
    marked({ name, color: '#a33', verb: 'attacks, leading', armies: [{ quality: 'Veteran', type }] });

  test("a turn's stored lines each keep their kind", async () => {
    const t = await stage();
    try {
      expect(await t.run()).toMatchObject({ ok: true, committed: true });
      const stored = t.world.tables.turn_logs
        .filter((r) => r['player_index'] === -1)
        .flatMap((r) => r['entries'] as Record<string, unknown>[]);
      expect(stored.length, "the turn's GM log").toBeGreaterThan(0);
      expect(
        stored.filter((e) => typeof e['kind'] !== 'string'),
        'every stored line keeps its kind',
      ).toEqual([]);
    } finally {
      t.W.close();
    }
  }, 60_000);

  test("a force's rows are drawn by the line's kind alone, and an older turn's line, with none, as its words", async () => {
    const t = await stage();
    try {
      const world = JSON.parse(String(t.game()['game_state'])) as { characters: { id: number; player: number }[] };
      const hero = world.characters.find((c) => c.player === 0);
      if (!hero) throw new Error('realm 0 has no hero');
      const line = (text: string, kind?: string) => ({
        type: 'combat',
        text,
        charId: hero.id,
        phase: 1,
        ...(kind === undefined ? {} : { kind }),
      });
      const drawn = async (entries: Record<string, unknown>[]) => {
        t.world.tables.turn_logs.push({ id: 'L9', game_id: 'G1', player_index: -1, turn: 9, entries });
        t.W['currentGame'] = t.game();
        await t.W.eval("loadTurnLog('G1',9)");
        const shown = String(t.W.eval("document.getElementById('detail-log').textContent"));
        t.world.tables.turn_logs = t.world.tables.turn_logs.filter((r) => r['id'] !== 'L9');
        return shown;
      };
      const byKind = await drawn([line(aForce('Aldric of Greyford', 'Footmen'), A_FORCE)]);
      expect(byKind, "a force's rows, by its kind").toContain('• Veteran Footmen');
      expect(byKind).not.toContain('⚑FORCE⚑');
      const ofAnotherKind = await drawn([
        line(aForce('Mara of the Fens', 'Dragons'), 'the battle for a province begins'),
      ]);
      expect(ofAnotherKind, 'a line of another kind opening with the marker: its words').toContain(
        aForce('Mara of the Fens', 'Dragons'),
      );
      expect(ofAnotherKind).not.toContain('• Veteran Dragons');
      const older = await drawn([line(aForce('Cass of Morrow', 'Archers'))]);
      expect(older, "an older turn's line, with no kind: its words").toContain(aForce('Cass of Morrow', 'Archers'));
      expect(older).not.toContain('• Veteran Archers');
    } finally {
      t.W.close();
    }
  }, 60_000);

  test("a force's colour of another form than #rrggbb is drawn in the default grey", async () => {
    const t = await stage();
    try {
      const world = JSON.parse(String(t.game()['game_state'])) as { characters: { id: number; player: number }[] };
      const hero = world.characters.find((c) => c.player === 0);
      if (!hero) throw new Error('realm 0 has no hero');
      const force = (name: string, color: unknown) => ({
        type: 'combat',
        text: marked({ name, color, verb: 'attacks', armies: [{ quality: 'Green', type: 'Footmen' }] }),
        charId: hero.id,
        phase: 1,
        kind: A_FORCE,
      });
      t.world.tables.turn_logs.push({
        id: 'L9',
        game_id: 'G1',
        player_index: -1,
        turn: 9,
        entries: [force('Aldric', '#aa3333'), force('Brenna', 'red'), force('Corin', '#a33'), force('Dara', 7)],
      });
      t.W['currentGame'] = t.game();
      await t.W.eval("loadTurnLog('G1',9)");
      const html = String(t.W.eval("document.getElementById('detail-log').innerHTML"));
      expect(html).toContain('<span style="color:#aa3333">Aldric</span>');
      for (const name of ['Brenna', 'Corin', 'Dara'])
        expect(html, name).toContain(`<span style="color:#555">${name}</span>`);
    } finally {
      t.W.close();
    }
  }, 60_000);
});

// A turn run elsewhere while this run resolved it: the conditional save matches no row, and the run is
// discarded with nothing put back, as the other run spent the orders. On the fake databases (tests/lib/fake-db.ts):
// the GM's world, which honours the save's turn, with the game moved on to Turn 2 between the fresh read and the
// save; and the GM's turn, with the game gone by the save. And the GM's log of a turn on the GM's world: the GM's
// whole log, never a realm's own log of that turn.
describe("on the fake databases: a turn run elsewhere meanwhile, and the GM's log of a turn", () => {
  // Boots the GM portal on the fake `db`; then `held` is given the game's row and its realms' rows on Turn 1.
  async function bootOnTheFake(
    db: Db,
    held: (game: Row, realms: Row[]) => void,
  ): Promise<{ W: PageWindow; message(): string }> {
    const logged: string[] = [];
    const { window: W } = bootJsdom(readPage('kingdoms-call-gm-portal.html'), {
      supabase: { createClient: () => ({}) },
      db,
      seed: 4321,
      now: NOW,
      setup(w) {
        w.console.error = (...a) => logged.push(a.map(String).join(' '));
        w.console.warn = () => undefined;
        w.console.log = () => undefined;
      },
    });
    await new Promise((r) => setTimeout(r, 900));
    expect(logged, 'the GM portal boots without errors').toEqual([]);
    W['currentUser'] = { id: 'gm1' };
    const { world, rows } = twoRealmsOnTurnOne([SENT, DRAFT])(W);
    held(theGameRow(W, world, rows), rows);
    return {
      W,
      message: () => String(W.eval("document.getElementById('detail-msg').textContent")),
    };
  }
  async function runTheTurn(W: PageWindow, game: Row): Promise<Outcome> {
    W['__game'] = structuredClone(game);
    W.eval('window.confirm=()=>true;');
    const result = (await W.eval('runTurn({game:__game})')) as Outcome | undefined;
    await new Promise((r) => setTimeout(r, 30));
    return result ?? { error: 'runTurn returned ' + String(result) };
  }
  const discarded = /Turn 1 was already run elsewhere \(another GM tab or device\) — this run was discarded\./;

  test("the game on Turn 2 by the save: the run is discarded, the orders stay spent, the other run's turn stands", async () => {
    const world = aGameMastersWorld();
    const fake = makeAFakeDbHoldingTheGameMastersWorld(DB_VERSION, world);
    const area = fake.db.theTurnAsTheGameMasterRunsIt;
    const db: Db = {
      ...fake.db,
      theTurnAsTheGameMasterRunsIt: {
        ...area,
        saveThisTurnAndKeepIt: (game, turn, save, kept) => {
          for (const g of world.tables.games) g['turn'] = 2;
          return area.saveThisTurnAndKeepIt(game, turn, save, kept);
        },
      },
    };
    const t = await bootOnTheFake(db, (game, realms) => {
      world.tables.games.push(game);
      world.tables.game_players.push(...realms);
    });
    try {
      const before = String(world.tables.games[0]?.['game_state']);
      const result = await runTheTurn(t.W, world.tables.games[0] ?? {});
      expect(result).toMatchObject({ ok: false, committed: false, conflict: true });
      expect(t.message()).toMatch(discarded);
      expect(t.message()).toContain('Nothing was changed by this run.');
      const orders = world.tables.game_players.map((p) => ({ orders: p['orders'], submitted: p['orders_submitted'] }));
      expect(orders, 'the orders were not put back').toEqual(spent);
      expect(world.tables.games[0]?.['turn']).toBe(2);
      expect(String(world.tables.games[0]?.['game_state']), "this run's world was not saved").toBe(before);
    } finally {
      t.W.close();
    }
  }, 30_000);

  test("the GM's log of a turn, on the GM's world: the GM's whole log only, never a realm's own log of that turn", async () => {
    const world = aGameMastersWorld();
    const t = await bootOnTheFake(makeAFakeDbHoldingTheGameMastersWorld(DB_VERSION, world).db, (game, realms) => {
      world.tables.games.push(game);
      world.tables.game_players.push(...realms);
    });
    try {
      const game = world.tables.games[0] ?? {};
      const state = JSON.parse(String(game['game_state'])) as { characters: { id: number; player: number }[] };
      const hero = state.characters.find((c) => c.player === 0);
      if (!hero) throw new Error('realm 0 has no hero');
      const line = (text: string) => ({ type: 'move', text, charId: hero.id, phase: 0 });
      world.tables.turn_logs.push(
        { id: 'L1', game_id: 'G1', player_index: -1, turn: 1, entries: [line('The GM sees the ford held.')] },
        { id: 'L2', game_id: 'G1', player_index: 0, turn: 1, entries: [line("Realm0's own report line.")] },
      );
      t.W['currentGame'] = game;
      await t.W.eval("loadTurnLog('G1',1)");
      const shown = String(t.W.eval("document.getElementById('detail-log').textContent"));
      expect(shown).toContain('The GM sees the ford held.');
      expect(shown).not.toContain("Realm0's own report line.");
    } finally {
      t.W.close();
    }
  }, 30_000);

  test('the game gone by the save: the run is discarded, and no orders are put back', async () => {
    const held: { game: Row | null; realms: Row[] } = { game: null, realms: [] };
    const changes: AChangeTheGameMastersTurnSent[] = [];
    const fake = makeAFakeDbHoldingTheGameMastersTurn(DB_VERSION, {
      // the rows as the page reads them: staged by this test
      theGame: () => held.game as AGameWithItsRealms | null,
      theRealms: () => held.realms as ARealm[],
      changes,
    });
    const area = fake.db.theTurnAsTheGameMasterRunsIt;
    let saves = 0;
    const db: Db = {
      ...fake.db,
      theTurnAsTheGameMasterRunsIt: {
        ...area,
        saveThisTurnAndKeepIt: (id, turn, save, kept) => {
          saves++;
          held.game = null;
          return area.saveThisTurnAndKeepIt(id, turn, save, kept);
        },
      },
    };
    const t = await bootOnTheFake(db, (row, rows) => {
      held.game = row;
      held.realms = rows;
    });
    try {
      const result = await runTheTurn(t.W, held.game ?? {});
      expect(saves).toBe(1);
      expect(result).toMatchObject({ ok: false, committed: false, conflict: true });
      expect(t.message()).toMatch(discarded);
      const after = changes.slice(changes.findIndex((c) => c.table === 'games') + 1);
      expect(after, 'nothing is written after the save: no report, no log, no orders put back').toEqual([]);
    } finally {
      t.W.close();
    }
  }, 30_000);
});
