// March and Naval have one rate of advance (2026-10-13, item 14): the old "slow column" ladder, +0/+0/+1/+1/+2/+3 at
// levels 0–5, for every unit whatever its base move. The "fast column" ladder (+0/+1/+1/+2/+2/+2) is gone. Flyers
// (every winged unit, the riders and the flying beasts) gain nothing from March. Checked in the four places the rate is
// worked out: the engine's move pools (computeMovePoolMax), the Naval helper (navalSpeedBonus), the turn report's
// per-unit move rates (buildTurnReport, which the orders form shows) and the bots' reach (botLandReach, botSeaReach);
// and no page still quotes the fast-column ladder.
// Level 1 (unit): computeMovePoolMax (src/engine/units/movement-pools.ts, plan P1-08b) and the others are called
// directly on a world the engine makes on its modules (since P1-14m; the bare vm before); the words are read from the
// built pages.
// It was tests/march-one-rate.test.js, which ran one turn on the GM portal for the anchor hook to hand
// computeMovePoolMax back; the checks are the same.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// Item 14 (2026-10-13): March and Naval have one rate of advance, +0/+0/+1/+1/+2/+3 at levels 0–5 for every unit
// whatever its base move (the fast-column ladder is gone), and no flyer, rider or winged beast, gains from March.
// Checked in the engine's move pools (`computeMovePoolMax`), `navalSpeedBonus`, the turn report's per-unit move rates
// and the bots' reach; no page quotes the old ladder and the rulebook's Free Lances example says 7.
// `unit/march-one-rate.test.ts`: `computeMovePoolMax` called directly on the engine's modules (P1-14m; the bare `vm`
// from P1-08b; before, a code-anchor test)
import '../lib/the-whole-engine.ts';
import { afterAll, describe, expect, test } from 'vitest';
import { readPage } from '../lib/boot.ts';
import {
  aFreshTurnsContextOnTheWorld,
  botWorld,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { pageText } from '../lib/source.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const LADDER = [0, 0, 1, 1, 2, 3];
// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
const restoreLog = quietEngineLog(engine);
afterAll(restoreLog);
const world = botWorld(engine, 2, { cols: 10, rows: 6 }, { seaPct: 20 });
const tc = aFreshTurnsContextOnTheWorld(engine, world);
interface Pools {
  land: number;
  sea: number;
  seaActive: boolean;
  cap: string;
}
// (the engine's own modules, fresh with it)
const thePools = await import('../../src/engine/units/movement-pools.ts');
const computeMovePoolMax = thePools.computeMovePoolMax as unknown as (t: typeof tc, c: object) => Pools;
const theMovement = await import('../../src/engine/units/movement.ts');
const navalSpeedBonus = theMovement.navalSpeedBonus as unknown as (baseSpeed: number, level: number) => number;
const theBotsStrategy = await import('../../src/engine/bots/strategy.ts');
const botLandReach = theBotsStrategy.botLandReach as unknown as (input: object, c: object) => number;
const botSeaReach = theBotsStrategy.botSeaReach as unknown as (input: object, c: object) => number;
// `as`: the turns' context holds the engine's world untyped; the bots read it as a saved game, through realm 0's input
const theInputOfRealm0 = (G: object) =>
  theInputAComputerRealmPlansFrom(G as unknown as Parameters<typeof theInputAComputerRealmPlansFrom>[0], 0);
const { ARMY_SPEED_MASTER } = await import('../../src/engine/army-tables.ts');
const theTurnReport = await import('../../src/views/turn-report.ts');
const buildTurnReport = theTurnReport.buildTurnReport as unknown as (view: unknown) => {
  characters: { id: unknown; armies?: { type: string; moveRate?: unknown }[] }[];
};
const theRealmsView = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
const playerView = theRealmsView.playerView as unknown as (state: unknown, realm: number) => unknown;

// A hero with no items, titles or discoveries: his pools are his column's base move plus the ladder.
const hero = (types: string[], skills: Record<string, number>) => ({
  id: 'tst',
  name: 'Tester',
  player: null,
  alive: true,
  skills: { march: 0, naval: 0, ...skills },
  items: [],
  armies: types.map((t) => ({ type: t, quality: 'Average', unitName: 'the ' + t })),
});

test('the base moves this test relies on: Free Lances 4, Levies 2, Galleons 3, Thunderbirds 5', () => {
  const SPEED = ARMY_SPEED_MASTER;
  expect([SPEED['Free Lances'], SPEED['Shieldwall Levies'], SPEED['Galleon Fleet'], SPEED['Thunderbirds']]).toEqual([
    4, 2, 3, 5,
  ]);
});

describe.each([0, 1, 2, 3, 4, 5])('March or Naval %i', (lv) => {
  const step = LADDER[lv] ?? NaN;
  test(`Free Lances (base 4) march at ${String(4 + step)}`, () => {
    expect(computeMovePoolMax(tc, hero(['Free Lances'], { march: lv })).land).toBe(4 + step);
  });
  test(`Levies (base 2) march at ${String(2 + step)}`, () => {
    expect(computeMovePoolMax(tc, hero(['Shieldwall Levies'], { march: lv })).land).toBe(2 + step);
  });
  test(`a Galleon Fleet (base 3) sails at ${String(3 + step)}`, () => {
    expect(computeMovePoolMax(tc, hero(['Galleon Fleet'], { naval: lv })).sea).toBe(3 + step);
  });
  test(`navalSpeedBonus is +${String(step)} for fast and slow hulls alike`, () => {
    expect([navalSpeedBonus(4, lv), navalSpeedBonus(2, lv)]).toEqual([step, step]);
  });
});

test('March 5 speeds no flyer: Thunderbirds (a flying beast) and Eagle Riders stay at 5', () => {
  expect(computeMovePoolMax(tc, hero(['Thunderbirds'], { march: 5 })).land).toBe(5);
  expect(computeMovePoolMax(tc, hero(['Eagle Riders'], { march: 5 })).land).toBe(5);
});

test("the turn report (what the orders form shows): each unit's move rate at March 5", () => {
  const report = (w: string): [unknown, unknown] => {
    const S = JSON.parse(w) as {
      characters: { id: unknown; alive: boolean; player: number | null; isKing?: boolean; [k: string]: unknown }[];
    };
    const king = must(
      S.characters.find((c) => c.alive && c.player === 0 && c.isKing),
      'the king of realm 0',
    );
    (king['skills'] as Record<string, number>)['march'] = 5;
    king['items'] = [];
    king['armies'] = [
      { type: 'Free Lances', quality: 'Average', unitName: 'the Test Lances' },
      { type: 'Thunderbirds', quality: 'Average', unitName: 'the Test Wing' },
    ];
    const kr = buildTurnReport(playerView(S, 0)).characters.find((c) => c.id === king.id);
    const rate = (t: string) => (kr?.armies ?? []).find((x) => x.type === t)?.moveRate;
    return [rate('Free Lances'), rate('Thunderbirds')];
  };
  expect(report(world)).toEqual([4 + (LADDER[5] ?? NaN), 5]);
});

test('the bots plan with the same ladder', () => {
  expect(
    botLandReach(theInputOfRealm0(tc.G), { armies: [{ type: 'Free Lances' }], skills: { march: 1 } }),
    'Free Lances at March 1',
  ).toBe(4);
  expect(
    botLandReach(theInputOfRealm0(tc.G), {
      armies: [{ type: 'Shieldwall Levies' }],
      skills: { march: 5 },
    }),
    'Levies at March 5',
  ).toBe(5);
  expect(
    botSeaReach(theInputOfRealm0(tc.G), {
      armies: [{ type: 'Galleon Fleet' }],
      skills: { naval: 1 },
    }),
    'Galleons at Naval 1',
  ).toBe(3);
});

test("the bots' reaches are the move pools the turn works out, capped at the season's five orders (#950)", () => {
  // realm 0 holds Road Network; its hero of id 'tst' holds the Swift and the Sea-Wolf, once each. A computer realm
  // works out the pace of its own columns only, and reads the minor titles from its Titles card (R-043, B-17cg): so
  // each column is realm 0's, and for the titles a hero of id 'tst' out-marches and out-sails every other in a world
  // whose titles are public
  const G = tc.G as unknown as {
    turn: number;
    players: { discoveries?: unknown[] | undefined }[];
    characters: unknown[];
    _minorHolders?: Record<string, { charId: unknown } | undefined> | undefined;
  };
  const before = { discoveries: G.players[0]?.discoveries, holders: G._minorHolders, turn: G.turn };
  const ofRealm0 = (h: ReturnType<typeof hero>) => ({ ...h, player: 0 });
  const columns = [
    ofRealm0(hero(['Shieldwall Levies'], { march: 3 })),
    ofRealm0(hero(['Shieldwall Levies'], { march: 2 })),
    ofRealm0(hero(['Free Lances', 'Shieldwall Levies'], { march: 1 })),
    ofRealm0(hero(['Eagle Riders', 'Shieldwall Levies'], {})),
    ofRealm0(hero(['Galleon Fleet'], { naval: 2 })),
    ofRealm0(hero(['Galleon Fleet', 'Shieldwall Levies'], { naval: 4, march: 4 })),
    ofRealm0(hero([], {})),
  ];
  const theTester = ofRealm0(hero([], { march: 99, naval: 99 }));
  const both = () =>
    columns.map((c) => {
      const pools = computeMovePoolMax(tc, c);
      return {
        theTurns: [Math.min(5, pools.land), Math.min(5, pools.sea)],
        theBots: [botLandReach(theInputOfRealm0(tc.G), c), botSeaReach(theInputOfRealm0(tc.G), c)],
      };
    });
  try {
    const r0 = G.players[0];
    if (r0) r0.discoveries = [{ id: 'sd13' }];
    const withNoTitle = both();
    G.characters.push(theTester);
    G.turn = Math.max(G.turn, 5);
    G._minorHolders = { ...(G._minorHolders ?? {}), swift: { charId: 'tst' }, seawolf: { charId: 'tst' } };
    const withTheTitles = both();
    for (const { theTurns, theBots } of [...withNoTitle, ...withTheTitles]) expect(theBots).toEqual(theTurns);
    expect(withTheTitles.map((x) => x.theBots)).not.toEqual(withNoTitle.map((x) => x.theBots));
  } finally {
    if (G.characters.includes(theTester)) G.characters.splice(G.characters.indexOf(theTester), 1);
    G.turn = before.turn;
    const r0 = G.players[0];
    if (r0) r0.discoveries = before.discoveries;
    G._minorHolders = before.holders;
  }
});

test('no page still quotes the fast-column ladder, and the rulebook example uses the one rate', () => {
  const rules = readPage('kingdoms-call-rules.html'),
    pp = pageText('kingdoms-call-player-portal.html'); // its words, from src/ (tests/lib/source.ts, plan P1-09a)
  expect(rules + pp).not.toMatch(
    /Fast column|Fast \(base move 3\+\)|\+1\/\+1\/\+2\/\+2\/\+2|\+0\/\+1\/\+1\/\+2\/\+2\/\+2/,
  );
  const ex = /leading base-4 Free Lances, at <strong>(\d)<\/strong>/.exec(rules);
  expect(ex?.[1], "the rulebook's March-5 Free Lances example").toBe(String(4 + (LADDER[5] ?? NaN)));
});
