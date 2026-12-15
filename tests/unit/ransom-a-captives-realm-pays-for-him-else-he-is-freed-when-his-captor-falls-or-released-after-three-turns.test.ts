// Ransom: paid or released (B-09l item 5, R-405, R-407, R-408). A captive's realm may pay his ransom in the three turns
// after the turn he was taken (R-407): the Pay the Ransom order it sends settles at the turn's start; its price, 1g for
// each trained skill level he holds, goes from his realm's treasury to his captor's; he stands in his realm's home
// province, or its province nearest it over land when it lost it (R-408), with no orders left this turn. Too early, too
// late, short of gold, or sent by another realm, nothing is paid. Unpaid at the end of the third turn, he is released
// where he stands as a wanderer anyone may hire. If his captor dies, is taken himself or his realm falls, he is freed
// home unpaid; if his own realm falls, he is released where he stands (R-405). A computer realm pays when its treasury
// keeps its last wage bill after the price. The review of B-09l: a realm falls when it is out of the game, not when it
// holds no land; a captor charmed for the turn keeps his captive, one released frees him; a captive released at sea is
// set ashore on the nearest land; a computer realm's ransom is its plan's choice from its view, which the door carries.
// Level 1 (unit): the settling steps called directly on a world the engine makes from a fixed seed. Not lower: each step
// writes the world (the treasuries, the hero, his realm's list), which a static test can't run; the price, the turns and
// the bots' choice are checked on plain values too. Not higher: the order's way from the form through the merge, and the
// wage a captive draws, are the scenario test's
// (tests/scenario/ransom-a-captive-paid-for-goes-home-and-one-left-unpaid-is-released-after-three-turns.test.ts).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { homeProvinceIdFor } from '../../src/engine/grand-design.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import type { TurnContext as TheEnginesTurnContext } from '../../src/engine/turn/context.ts';
import { aComputerRealmsPlannedTurnAsThePortalsPayload } from '../../src/engine/bots/the-computer-realms-orders-through-the-player-portals-door.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import * as theBotsEconomy from '../../src/engine/bots/economy.ts';
import { aWorld, own, place, theTurnsContext, type World } from '../lib/a-battle-called-directly.ts';

const SEED = 1;
// the steps and the rules on plain values, or null before they are written (so each case fails on its own)
const theSteps = await import('../../src/engine/heroes/ransom-a-captive-paid-for-freed-or-released.ts').catch(
  () => null,
);
const thePlainRules =
  await import('../../src/engine/rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts').catch(
    () => null,
  );
const steps = () => {
  if (!theSteps) throw new Error('the ransom is not written');
  return theSteps;
};

/** Hollowmere (realm 0, Druidic, 20g) whose hero Sir Aldric (Melee 2, Tactical 2, March 1: a ransom of 5g) was taken in
 *  turn 4 by Brackmoor's (realm 1, Neutral, 10g) hero Envoy Hale, and stands with him in a province of no realm's; the
 *  turn is `turn`. */
function aCaptive(turn = 5) {
  const G: World = aWorld(SEED);
  G.turn = turn;
  G.players.forEach((realm, i) => (realm.alignment = i === 0 ? 'Druidic' : 'Neutral'));
  Object.assign(G.players[0] ?? {}, { name: 'Hollowmere', gold: 20 });
  Object.assign(G.players[1] ?? {}, { name: 'Brackmoor', gold: 10 });
  const aldric = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const hale = G.characters.find((c) => c.alive && c.player === 1 && !c.isKing);
  if (!aldric || !hale) throw new Error('the world has no hero of realm 0 or 1');
  const ashvale = G.world.provinces.find((p) => p.terrain !== 'sea' && p.owner === null);
  if (!ashvale) throw new Error('no land of no realm');
  place(G, hale, ashvale);
  place(G, aldric, ashvale);
  Object.assign(aldric, {
    name: 'Sir Aldric',
    hp: 1,
    skills: { melee: 2, tactical: 2, march: 1 },
    armies: [],
    captive: { realm: 1, captor: hale.id, turn: 4 },
  });
  Object.assign(hale, { name: 'Envoy Hale' });
  // (the engine's own context, as the steps read it)
  const tc = theTurnsContext(G) as unknown as TheEnginesTurnContext;
  Object.assign(tc.G, {
    turnOrders: {
      [String(aldric.id)]: [{ action: 'rest', target: '', extra: '', desc: '' }, null, null, null, null],
    },
  });
  const home = homeProvinceIdFor(G as never, 0);
  if (home == null) throw new Error('Hollowmere has no home');
  return { G, aldric, hale, ashvale, home, tc };
}
type ACaptive = ReturnType<typeof aCaptive>;
const told = (S: ACaptive) => S.tc.turnLog.map((l) => (l.fact as { kind: string } | undefined)?.kind);
const pays = (S: ACaptive, realm = 0) => {
  S.tc.ransomsToPay.set(realm, [S.aldric.id]);
  steps().theRansomsArePaidAtTheTurnsStart(S.tc);
};
const golds = (S: ACaptive) => S.G.players.map((p) => p['gold']);

describe("a captive's realm pays his ransom (R-407, R-408)", () => {
  test('paid in the turn after his capture: 5g to his captor’s realm; he stands at home, free, with no orders left', () => {
    const S = aCaptive(5);
    pays(S);
    expect(golds(S)).toEqual([15, 15]);
    expect(S.aldric['captive']).toBeUndefined();
    expect(S.aldric.location).toBe(S.home);
    expect(S.tc.G.turnOrders[String(S.aldric.id)]).toEqual([null, null, null, null, null]);
    expect(told(S)).toContain("a captive's ransom is paid");
  });
  test('paid in the third turn after it too; not in the turn he was taken', () => {
    const third = aCaptive(7);
    pays(third);
    expect(golds(third)).toEqual([15, 15]);
    const same = aCaptive(4);
    pays(same);
    expect([golds(same), same.aldric['captive']]).toEqual([[20, 10], { realm: 1, captor: same.hale.id, turn: 4 }]);
  });
  test('short of gold, nothing is paid, and his realm is told', () => {
    const S = aCaptive(5);
    Object.assign(S.G.players[0] ?? {}, { gold: 4 });
    pays(S);
    expect(golds(S)).toEqual([4, 10]);
    expect(S.aldric['captive']).toBeDefined();
    expect(told(S)).toContain("a realm cannot pay a captive's ransom");
  });
  test('sent by another realm, nothing is paid', () => {
    const S = aCaptive(5);
    pays(S, 1);
    expect([golds(S), S.aldric['captive'] != null]).toEqual([[20, 10], true]);
  });
  test('his realm lost its home: he stands in its province nearest it over land (R-408)', () => {
    const S = aCaptive(5);
    const home = S.G.world.provinces[S.home];
    if (!home) throw new Error('no home');
    // a land province beside the home is Hollowmere's; the home is Brackmoor's now
    const besideTheHome: readonly { id: number; terrain: string }[] = getNeighborsP(
      home as never,
      S.G.world.cols,
      S.G.world.rows,
      S.G.world.provinces as never,
    );
    const beside = besideTheHome.find((n) => n.terrain !== 'sea' && n.id !== S.ashvale.id);
    if (!beside) throw new Error('no land beside the home');
    const besideIt = S.G.world.provinces[beside.id];
    if (!besideIt) throw new Error('no land beside the home');
    own(S.G, besideIt, 0);
    own(S.G, home, 1);
    pays(S);
    expect(S.aldric.location).not.toBe(S.home);
    expect(S.G.world.provinces[S.aldric.location]?.owner).toBe(0);
    expect(S.aldric.location).toBe(besideIt.id);
  });
});

describe('a captive freed when his captor falls, released when his realm falls (R-405)', () => {
  const frees = (S: ACaptive) => {
    steps().theCaptivesWhoseCaptorOrRealmFellAreFreed(S.tc);
  };
  test.each([
    ['his captor dies', (S: ACaptive) => (S.hale.alive = false)],
    ['his captor is taken himself', (S: ACaptive) => (S.hale['captive'] = { realm: 0, captor: 1, turn: 5 })],
    ["his captor's realm falls", (S: ACaptive) => Object.assign(S.G.players[1] ?? {}, { _eliminated: true })],
  ])('%s: he goes home, unpaid', (_, fall) => {
    const S = aCaptive(5);
    fall(S);
    frees(S);
    expect([S.aldric['captive'], S.aldric.location, S.aldric.player, golds(S)]).toEqual([
      undefined,
      S.home,
      0,
      [20, 10],
    ]);
    expect(told(S)).toContain('a captive is freed when his captor falls');
  });
  test('his own realm falls: he is released where he stands, a wanderer', () => {
    const S = aCaptive(5);
    Object.assign(S.G.players[0] ?? {}, { _eliminated: true });
    frees(S);
    expect([S.aldric['captive'], S.aldric.location, S.aldric.player]).toEqual([undefined, S.ashvale.id, null]);
    expect(S.G.players[0]?.['heroes']).not.toContain(S.aldric.id);
  });
  test('neither falls: he stays held', () => {
    const S = aCaptive(5);
    frees(S);
    expect(S.aldric['captive']).toBeDefined();
  });
});

describe('unpaid, he is released at the end of the third turn after his capture (R-407)', () => {
  test('at the end of turns 5 and 6 he stays; at the end of turn 7 he is a wanderer where he stands', () => {
    for (const turn of [5, 6]) {
      const S = aCaptive(turn);
      steps().theUnpaidCaptivesAreReleasedAtTheTurnsEnd(S.tc);
      expect(S.aldric['captive'], `turn ${String(turn)}`).toBeDefined();
    }
    const S = aCaptive(7);
    steps().theUnpaidCaptivesAreReleasedAtTheTurnsEnd(S.tc);
    expect([S.aldric['captive'], S.aldric.location, S.aldric.player, S.aldric['_releasedBy']]).toEqual([
      undefined,
      S.ashvale.id,
      null,
      0,
    ]);
    expect(S.G.players[0]?.['heroes']).not.toContain(S.aldric.id);
    expect(told(S)).toContain('an unransomed captive is released');
  });
});

describe('the rules on plain values', () => {
  const rules = () => {
    if (!thePlainRules?.theRansomOfACaptive) throw new Error('the rules are not written');
    return thePlainRules;
  };
  test('the price: 1g a trained skill level', () => {
    expect(rules().theRansomOfACaptive({ melee: 2, tactical: 2, march: 1 })).toBe(5);
    expect(rules().theRansomOfACaptive({})).toBe(0);
  });
  test('the turns: the three after his capture', () => {
    expect([4, 5, 6, 7, 8].map((t) => rules().mayACaptivesRealmPayHisRansomInTheTurn(4, t))).toEqual([
      false,
      true,
      true,
      true,
      false,
    ]);
    expect([6, 7].map((t) => rules().wasACaptiveLeftUnpaidTooLong(4, t))).toEqual([false, true]);
  });
  test('a computer realm pays when its treasury keeps its last wage bill after the price', () => {
    expect(rules().doesAComputerRealmPayARansom(20, 5, 15)).toBe(true);
    expect(rules().doesAComputerRealmPayARansom(19, 5, 15)).toBe(false);
  });
});

describe('the review of B-09l: a realm falls when it is out of the game, a charmed captor keeps his captive, and the sea', () => {
  const frees = (S: ACaptive) => {
    steps().theCaptivesWhoseCaptorOrRealmFellAreFreed(S.tc);
  };
  test('his captor’s realm holding no land, but still in the game, has not fallen: he stays held', () => {
    const S = aCaptive(5);
    Object.assign(S.G.players[1] ?? {}, { provinces: [] });
    frees(S);
    expect(S.aldric['captive']).toBeDefined();
  });
  test('his own realm holding no land, but still in the game, has not fallen: he stays held', () => {
    const S = aCaptive(5);
    Object.assign(S.G.players[0] ?? {}, { provinces: [] });
    frees(S);
    expect([S.aldric['captive'] != null, S.aldric.player]).toEqual([true, 0]);
  });
  test('a captor charmed for the turn has not left his realm: he keeps his captive', () => {
    const S = aCaptive(5);
    Object.assign(S.hale, { player: 0, _charmTempControl: true, _charmOriginalPlayer: 1 });
    frees(S);
    expect(S.aldric['captive']).toBeDefined();
  });
  test('a captor who leaves his realm for good (released, a wanderer) frees his captive', () => {
    const S = aCaptive(5);
    Object.assign(S.hale, { player: null });
    frees(S);
    expect([S.aldric['captive'], S.aldric.location]).toEqual([undefined, S.home]);
  });
  test('released while his captor stands at sea, he is set ashore on the nearest land, the lowest id on a tie', () => {
    const S = aCaptive(7);
    const beside = (p: unknown): readonly { id: number; terrain: string }[] =>
      getNeighborsP(p as never, S.G.world.cols, S.G.world.rows, S.G.world.provinces as never);
    const theSea = S.G.world.provinces.find((p) => p.terrain === 'sea' && beside(p).some((n) => n.terrain !== 'sea'));
    if (!theSea) throw new Error('no sea beside land');
    const theShore = beside(theSea);
    place(S.G, S.hale, theSea);
    place(S.G, S.aldric, theSea);
    steps().theUnpaidCaptivesAreReleasedAtTheTurnsEnd(S.tc);
    expect([S.aldric['captive'], S.aldric.player]).toEqual([undefined, null]);
    expect(S.aldric.location).toBe(Math.min(...theShore.filter((n) => n.terrain !== 'sea').map((n) => n.id)));
  });
});

describe('a computer realm’s ransom is chosen in its plan, from its view; the door only carries it (BOT-V1)', () => {
  test('the door sends no ransom its plan did not choose', () => {
    const S = aCaptive(5);
    expect(aComputerRealmsPlannedTurnAsThePortalsPayload(S.tc, 0).payRansoms).toBeUndefined();
  });
  test('the door carries the ransom its plan chose', () => {
    const S = aCaptive(5);
    S.tc.ransomsToPay.set(0, [S.aldric.id]);
    expect(aComputerRealmsPlannedTurnAsThePortalsPayload(S.tc, 0).payRansoms).toEqual([String(S.aldric.id)]);
  });
  test('its plan pays for its captive, as its view shows him and its treasury', () => {
    const S = aCaptive(5);
    const theBots = theBotsEconomy as Record<string, unknown>;
    const thePlansChoice = theBots['theRansomsAComputerRealmPaysAsItsViewShows'];
    if (typeof thePlansChoice !== 'function') throw new Error('the plan chooses no ransom');
    const input = theInputAComputerRealmPlansFrom(S.G as never, 0);
    expect(Reflect.apply(thePlansChoice, undefined, [input])).toEqual([S.aldric.id]);
    Object.assign(S.G.players[0] ?? {}, { gold: 4 });
    expect(Reflect.apply(thePlansChoice, undefined, [theInputAComputerRealmPlansFrom(S.G as never, 0)])).toEqual([]);
  });
});
