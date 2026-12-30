// The record the GM's page keeps of a turn (P2-01, src/ui/gm/the-record-of-a-turn-its-world-its-orders-and-its-seed.ts):
// the world the turn is played from, each realm's orders and the seed, from which the engine plays the turn again.
// - One turn of the balance matrix's scripted-05 (lib/matrix-game.ts), kept, sent as JSON and read back: played again on
//   fresh engine modules from the record alone, it makes the same world, reports and GM's log, and the world's hash is
//   the record's; from another seed, neither.
// - The world is kept word for word (the engine's play depends on the order of its fields), or, held as an object, as
//   JSON writes it; the realms are kept in the order loaded, with no account and no name.
// - Where the browser can't hash (no crypto.subtle: an unsafe address), the record says so with none.
// Level 1 (unit): the record's making and the engine, on plain values; that the shell sends it is the page's test
// (tests/page/turn-shell.test.ts), and that the database gives it back is the access layer's (tests/db/).
import { createHash } from 'node:crypto';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import '../lib/the-whole-engine.ts';
import { GAME, slotRowsJson } from '../lib/matrix-game.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';
import { newWorldOnFreshEngineModules } from '../lib/the-matrix-games-world-made-on-fresh-engine-modules.ts';
import type { ARealmAsTheTurnRunsIt, ATurnKept } from '../../src/db/the-db-interface-and-its-areas.ts';
import {
  theRecordOfThisTurn,
  whatThisTurnIsPlayedFrom,
} from '../../src/ui/gm/the-record-of-a-turn-its-world-its-orders-and-its-seed.ts';

const SEED = 0x5eed0001;
/** The engine's log is echoed on this process's console: quiet for the file. */
console.log = () => undefined;

interface ATurnPlayed {
  state: string;
  reports: string;
}
/** The turn played on fresh engine modules: the world after it, and the reports with the GM's log, as JSON. */
async function played(state: string, rows: unknown, seed: number): Promise<ATurnPlayed> {
  vi.resetModules();
  await import('../lib/the-whole-engine.ts');
  const { resolveTurn } = await import('../../src/engine/run-turn.ts');
  const { buildReports } = await import('../../src/views/every-realms-report-and-the-lines-each-realm-reads.ts');
  // `as`: a slot row holds the columns the turn reads, not every column of a realm
  const resolved = resolveTurn(state, rows as Parameters<typeof resolveTurn>[1], 1, seed);
  resolved.spyStealthAndInvisibilityStampedForTheReports();
  const { reports, gmLog } = buildReports(resolved.whatTheReportsRead());
  return { state: resolved.state, reports: JSON.stringify([reports.map((r) => r.report), gmLog]) };
}
/** The slot rows a replay hands the engine, from the record alone. */
const rowsOf = (kept: ATurnKept): unknown =>
  (JSON.parse(kept.slots) as { player_index: number; bot: boolean; orders: unknown }[]).map((slot) => ({
    player_index: slot.player_index,
    user_id: slot.bot ? null : 'a player',
    orders: slot.orders,
  }));
const sha256 = (text: string): string => createHash('sha256').update(text, 'utf8').digest('hex');

let world: string;
let rows: ARealmAsTheTurnRunsIt[];
let first: ATurnPlayed;
let kept: ATurnKept;
beforeAll(
  async () => {
    world = await newWorldOnFreshEngineModules(GAME.seed);
    rows = JSON.parse(slotRowsJson(world, 1)) as ARealmAsTheTurnRunsIt[];
    const from = whatThisTurnIsPlayedFrom(world, rows);
    first = await played(world, rows, SEED);
    // sent to the database and read back
    kept = JSON.parse(JSON.stringify(await theRecordOfThisTurn(from, SEED, 'made-up-build', first.state))) as ATurnKept;
  },
  timeLimitForTheWork({ stagedTurnsPlayed: 2 }).timeout,
);
afterEach(() => {
  vi.unstubAllGlobals();
});

test(
  'the turn played again from its record alone is the same turn',
  async () => {
    const again = await played(kept.state, rowsOf(kept), kept.seed);
    expect(again.state === first.state, 'the world after the turn').toBe(true);
    expect(again.reports === first.reports, "every report and the GM's log").toBe(true);
    expect(kept.resultHash).toBe(sha256(again.state));
  },
  timeLimitForTheWork({ stagedTurnsPlayed: 1 }).timeout,
);

test(
  "from another seed it is another turn, and the record's hash says so",
  async () => {
    const another = await played(kept.state, rowsOf(kept), kept.seed + 1);
    expect(sha256(another.state)).not.toBe(kept.resultHash);
  },
  timeLimitForTheWork({ stagedTurnsPlayed: 1 }).timeout,
);

test('the world is kept word for word, its fields in their order; one held as an object, as JSON writes it', () => {
  expect(kept.state === world).toBe(true);
  const words = '{"zeal": 1,"army":2}';
  expect(whatThisTurnIsPlayedFrom(words, []).state).toBe(words);
  expect(whatThisTurnIsPlayedFrom({ zeal: 1, army: 2 }, []).state).toBe('{"zeal":1,"army":2}');
});

test('the realms are kept in the order loaded, with their orders, and no account or name', () => {
  const shuffled = [...rows].reverse();
  const slots = JSON.parse(whatThisTurnIsPlayedFrom(world, shuffled).slots) as unknown[];
  expect(slots).toEqual(
    shuffled.map((row) => ({ player_index: row.player_index, bot: !row.user_id, orders: row.orders })),
  );
  expect(kept.build).toBe('made-up-build');
});

test('where the browser cannot hash, the record is made with no hash', async () => {
  vi.stubGlobal('crypto', {});
  const made = await theRecordOfThisTurn({ state: '{}', slots: '[]' }, 7, 'made-up-build', '{}');
  expect(made).toEqual({ state: '{}', slots: '[]', seed: 7, build: 'made-up-build', resultHash: null });
});
