// Desecrate (B-09h item 9, R-349): a consecrated province an Undead realm takes loses its holiness and can never be
// consecrated again, by any route (the Consecrate order, a crusade's conquest); it may still be captured as any other.
// One living company of the host that took it, drawn by lot from those that can rise, rises a tier (none if all are
// skeletal).
// Captain Vesk of Grimholt (realm 0, Undead) takes Esterhold's holy Ashvale with two living companies and two skeletal
// ones; Sir Aldo of Esterhold (realm 1, Divine, crusading against Grimholt) takes it back; Brother Osric would
// consecrate it.
// Level 1 (unit): setProvinceOwner (src/engine/realms/relations-and-captures.ts) called on a context made in the test,
// the die fixed (kcRng.use), and the Consecrate order's shared check on its facts. Not lower: the capture reads the
// realms and the world and writes the mark. A whole turn would add only the battle before the capture.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { createTurnContext, type TurnContext } from '../../src/engine/turn/context.ts';
import { setProvinceOwner } from '../../src/engine/realms/relations-and-captures.ts';
import { whyAHeroMayNotConsecrateAProvince } from '../../src/engine/rules-on-plain-values/the-company-a-call-to-arms-musters-a-blood-offerings-companies-and-a-consecrations-checks.ts';
import { isDesecrated } from '../../src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';

const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

interface ACompany {
  type: string;
  quality: string;
  unitName: string;
  _isSkeletal?: boolean;
}
const aHost = (): ACompany[] => [
  { type: 'Spearmen', quality: 'Green', unitName: 'the Grey Watch' },
  { type: 'Bones', quality: 'Green', unitName: 'the Rattling Line', _isSkeletal: true },
  { type: 'Spearmen', quality: 'Average', unitName: 'the Mire Guard' },
  { type: 'Bones', quality: 'Average', unitName: 'the Hollow Ranks', _isSkeletal: true },
];

/** Ashvale (province 0, Esterhold's, holy unless `notHoly`), Highaltar (5, Esterhold's capital) and Gravenhold (6,
 *  Grimholt's); the two realms at war, Esterhold crusading against Grimholt. */
function aWorld(o: { notHoly?: boolean } = {}) {
  const G = {
    turn: 4,
    players: [
      { name: 'Grimholt', alignment: 'Undead', consecratedProvIds: [] as number[] },
      {
        name: 'Esterhold',
        alignment: 'Divine',
        gold: 50,
        consecratedProvIds: o.notHoly ? [] : [0],
        crusades: [{ against: 0, since: 2 }],
      },
    ],
    relations: { '0-1': 'enemy' },
    world: {
      desecratedProvIds: [] as number[],
      provinces: [
        { id: 0, name: 'Ashvale', owner: 1 as number | null },
        { id: 5, name: 'Highaltar', owner: 1 },
        { id: 6, name: 'Gravenhold', owner: 0 },
      ],
    },
    characters: [],
  };
  const tc = createTurnContext(G, [], 4) as unknown as TurnContext;
  tc._logCtx = { charId: 7, phase: 1 };
  tc._currentPhase = 1;
  tc._tel = { pre: {}, orders: {}, factsInTheTurnsOrder: [] };
  return { G, tc };
}
/** `host` takes Ashvale for `realm`, the die fixed at `die`: the dice drawn. */
function takes(w: ReturnType<typeof aWorld>, realm: number, host: ACompany[], die: number) {
  let draws = 0;
  const was = kcRng.use(() => {
    draws++;
    return die;
  });
  try {
    const hero = {
      id: realm === 0 ? 8 : 7,
      name: realm === 0 ? 'Captain Vesk' : 'Sir Aldo',
      player: realm,
      armies: host,
    };
    setProvinceOwner(w.tc, w.G.world.provinces[0], realm, hero, 1);
  } finally {
    kcRng.use(was);
  }
  return draws;
}
/** Whether Brother Osric of Esterhold may consecrate Ashvale, beside Highaltar, by the order's check. */
const osricMayConsecrate = (w: ReturnType<typeof aWorld>) =>
  whyAHeroMayNotConsecrateAProvince({
    theProvinceId: 0,
    itIsHisRealms: true,
    theCapital: () => 5,
    isItDesecrated: () => isDesecrated(w.G.world, 0),
    theConsecrated: () => w.G.players[1]?.consecratedProvIds ?? [],
    theProvincesBesideIt: () => [5],
    hisWhiteAsItCounts: () => 3,
    theTreasury: () => 50,
  }).refused;

describe('Grimholt takes holy Ashvale (R-349)', () => {
  test('one living company drawn by lot rises a tier, on one die; the skeletons do not', () => {
    const w = aWorld();
    const host = aHost();
    expect(takes(w, 0, host, 0.6)).toBe(1);
    expect(host.map((c) => c.quality)).toEqual(['Green', 'Green', 'Veteran', 'Average']);
    expect([w.G.players[1]?.consecratedProvIds, isDesecrated(w.G.world, 0)]).toEqual([[], true]);
  });
  test('a host all of skeletons draws no die and none rises', () => {
    const w = aWorld();
    const host = aHost().filter((c) => c._isSkeletal);
    expect([takes(w, 0, host, 0), host.map((c) => c.quality)]).toEqual([0, ['Green', 'Average']]);
  });
  test('Esterhold takes it back on crusade: it stays ordinary; Brother Osric may not consecrate it', () => {
    const w = aWorld();
    takes(w, 0, aHost(), 0.6);
    takes(w, 1, [], 0);
    expect([w.G.world.provinces[0]?.owner, w.G.players[1]?.consecratedProvIds]).toEqual([1, []]);
    expect(osricMayConsecrate(w)).toBe('it is desecrated');
  });
  test('an ordinary province Grimholt takes is not desecrated: won back, a crusade makes it holy', () => {
    const w = aWorld({ notHoly: true });
    takes(w, 0, aHost(), 0.6);
    takes(w, 1, [], 0);
    expect([isDesecrated(w.G.world, 0), w.G.players[1]?.consecratedProvIds]).toEqual([false, [0]]);
  });
});
