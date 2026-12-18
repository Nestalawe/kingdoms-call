// P0-25 (R-075): the turn report tells a realm that it is out. Each realm's own report says whether its dynasty is
// extinguished (`kingdom.eliminated`), as it says whether the realm has conceded (`kingdom.conceded`). The player
// portal reads both to decide what the realm may send in Dispatches; it never reads the world itself.
//
// Level 1 (unit): buildTurnReport (src/views/turn-report.ts) called on what each realm may see (playerView) of a world
// the engine makes on its modules (tests/lib/a-staged-turn-on-the-engines-modules.ts) from KC_SEED: realm 1's dynasty
// extinguished on an earlier turn, realm 2 conceded then, realm 0 playing on. Not lower: the flags are computed from
// the realm. A turn need not run: the turn's end builds each report by these two calls
// (src/views/every-realms-report-and-the-lines-each-realm-reads.ts' buildReports).
//
// Until plan P1-14g this was tests/eliminated-report.test.js, which played one real turn on the booted GM page and read
// each realm's report. Its checks are kept as they were; "no page errors" is "throws nothing": a console.error fails
// the test (tests/setup/each.ts).
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface World {
  turn: number;
  players: Record<string, unknown>[];
}

test("each realm's report says whether it is extinguished, has conceded, or neither", async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const { S } = sc.world({ realms: 3 });
  const G = S as unknown as World;
  const [, out, conceded] = G.players;
  if (!out || !conceded) throw new Error('could not stage: three realms');
  // realm 1's dynasty was extinguished on an earlier turn; realm 2 has conceded; realm 0 plays on
  Object.assign(out, { _eliminated: true, _eliminatedTurn: G.turn - 1 });
  Object.assign(conceded, { conceded: true, concededTurn: G.turn - 1 });
  const k = (pi: number) => {
    const { kingdom } = buildTurnReport(playerView(S as never, pi)) as { kingdom: Record<string, unknown> };
    return { eliminated: kingdom['eliminated'], conceded: kingdom['conceded'] };
  };
  expect(k(0), 'a realm still in the game: neither').toEqual({ eliminated: false, conceded: false });
  expect(k(1).eliminated, "an extinguished realm's own report says so").toBe(true);
  expect(k(2), "a conceded realm's report says it conceded, not that it is extinguished").toEqual({
    eliminated: false,
    conceded: true,
  });
});

// KD-439 (with KD-446): a realm's report says a standing claim to the throne is its own when it is the claimant, or
// when it is in the bloc recorded with the claim and still the claimant's ally: the bloc the turn counts. The turn's
// check strikes a recorded ally who has left from the record; a record not yet struck (a game saved in the grace
// before that check was built) must not read as the realm's claim either.
test("a realm's report calls a standing claim its own only when it is the claimant, or recorded in its bloc and still his ally", async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const mine = (bloc: number[], relations: Record<string, string>) => {
    const { S } = sc.world({ realms: 3 });
    const G = S as unknown as World & { reckoning?: unknown; relations: Record<string, string> };
    G.relations = relations;
    // every realm has met the others (a realm reads its relation with a realm it has met; an ally is always met)
    G.players.forEach((realm, pi) => {
      realm['_encountered'] = [0, 1, 2].filter((other) => other !== pi);
    });
    G.reckoning = { by: 0, bloc, calledTurn: G.turn, resolveAtTurn: G.turn + 2, thrPct: 50 };
    return [0, 1, 2].map((pi) => {
      const { titles } = buildTurnReport(playerView(S as never, pi)) as {
        titles: { reckoning: { mine: boolean } | null };
      };
      return titles.reckoning?.mine;
    });
  };
  expect(mine([0, 2], { '0-2': 'allied' }), 'the claimant, and the ally recorded with the claim').toEqual([
    true,
    false,
    true,
  ]);
  expect(mine([0, 2], {}), 'a recorded ally who is no longer his ally').toEqual([true, false, false]);
  expect(mine([0], { '0-1': 'allied' }), 'a realm allied with him since the claim').toEqual([true, false, false]);
});
