// R-250: a hero leading companies is turned back from a province where a host of a realm his own is merely neutral
// with stands, unless it is his realm's ground or an ally's. A computer realm's host plans no march on such a province
// when its realm sees the host there (R-043: only what its seat could see), and still marches on it when the host there
// is an ally's, or one it can't see.
//
// Level 1 (unit): botScanTargets (src/engine/bots/specialists.ts), the scan of the six provinces round a bot's host for
// the one to march on, called on the input a computer realm plans from, on the middle of a bot world. A lower level
// can't run the scan; a whole turn would add the dice of the other plans to what is asked here.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botScanTargets } from '../../src/engine/bots/specialists.ts';
import { botBattleForce, botTuning } from '../../src/engine/bots/intel.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0's host of six companies in the middle province (realm 0's), beside a rich province nobody holds; the rest
 *  of the ring is poor unowned land. With `aHostOf`, a host of two companies of that realm stands in the rich province
 *  (realm 0 neutral with realm 2, allied with realm 1 here); with `seen`, a lone scout of realm 0's beside it, so realm 0
 *  sees it. Returns the province the bot marches on. */
function stage(aHostOf: number | null, seen: boolean) {
  const b = aBotBoard(SEED);
  b.G.turn = 10;
  b.G.relations['0-1'] = 'allied';
  b.G.relations['0-2'] = 'neutral';
  b.own(b.X, 0);
  b.ring1.forEach((p) => {
    p.tax = 1;
  });
  const target = b.must(b.ring1[0], 'neighbour');
  target.tax = 9;
  if (aHostOf != null) b.hero({ player: aHostOf, at: target, troops: 2 });
  if (seen) b.hero({ player: 0, at: target, troops: 0 });
  const staged = b.hero({ player: 0, at: b.X, troops: 6 });
  const G = b.state();
  const c = b.must(
    G.characters.find((x) => x.id === staged.id),
    'host',
  );
  const P = b.must(G.world.provinces[b.X.id], 'middle province');
  const input = theInputAComputerRealmPlansFrom(G, 0);
  const r = botScanTargets(
    input,
    c,
    P,
    botBattleForce(input, c, null, 'plain', undefined),
    botTuning(input, 0),
    new Set([P.id]),
  );
  return { marchesOnIt: r.best?.N.id === target.id };
}

describe("a computer realm's host beside a rich province nobody holds", () => {
  test('marches on it when no other host stands there', () => {
    expect(stage(null, true).marchesOnIt).toBe(true);
  });
  test("plans no march on it while it sees a neutral realm's host there (R-250)", () => {
    expect(stage(2, true).marchesOnIt).toBe(false);
  });
  test("still marches on it when the host there is an ally's", () => {
    expect(stage(1, true).marchesOnIt).toBe(true);
  });
});
