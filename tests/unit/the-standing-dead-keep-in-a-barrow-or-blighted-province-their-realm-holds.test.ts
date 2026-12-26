// The standing dead (R-341): at the turn's end, every skeletal company in a barrow or blighted province
// its Undead realm holds keeps, with no necromancer: a garrison, and a host led by a hero with no Necromancy, alike.
// Everywhere else the dead still need a master. Grimholt (realm 0, Undead) holds Barrowmere (the middle); Captain
// Vesk, of no Necromancy, leads skeletons there; a garrison of 2 skeletons holds it.
// Level 1 (unit): after the phases, called as resolveTurn calls it, on the middle of a bot world made on the engine's
// modules (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts); and the rule on plain values.
// Not lower: the crumbling is the stage's, the rule the row's. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  type Board,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';
import { skeletal } from '../lib/item-and-army-order-cases.ts';
import { doTheDeadStandThere } from '../../src/engine/rules-on-plain-values/the-standing-dead-skeletal-companies-that-keep-in-a-barrow-or-blighted-province.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
const { afterThePhasesStandOffsTheDeadGravesCouriersMassHealingCowardsAndLocationNames: theStage } =
  await import('../../src/engine/turn/after-the-phases-stand-offs-the-dead-graves-couriers-mass-healing-cowards-and-location-names.ts');
const afterThePhases = theStage as unknown as Fn;

/** Barrowmere (the middle) held by the realm given (Grimholt, realm 0, of the creed given), a barrow or blighted as
 *  given, its garrison 2 skeletons, and Captain Vesk of Grimholt (no Necromancy) leading 1 skeleton there. */
const stage = (o: {
  holder?: number | null;
  creed?: string;
  barrow?: boolean;
  blighted?: boolean;
  /** The barrow is one Grimholt has not found (R-532). */
  unfound?: boolean;
}) => {
  const b = board(engine, world, 4);
  plainRealms(b);
  Object.assign(must(b.G.players[0], 'realm 0'), { name: 'Grimholt', alignment: o.creed ?? 'Undead' });
  b.own(b.X, o.holder === undefined ? 0 : o.holder);
  Object.assign(b.X, {
    name: 'Barrowmere',
    features: o.barrow
      ? [{ name: 'Barrow of the Old Kings', barrow: true, discovered: !o.unfound, discoveredBy: o.unfound ? [] : [0] }]
      : [],
    garrisonArmies: [skeletal('Bones a'), skeletal('Bones b')],
  });
  if (o.blighted) Object.assign(b.G.world, { blightedProvIds: [b.X.id] });
  const vesk = hero(b, { player: 0, at: b.X, skills: { melee: 2 } });
  vesk.armies = [skeletal('Bones c')];
  return { b, vesk };
};
const settle = (b: Board) => {
  b.tc._currentPhase = null;
  (b.tc as unknown as Record<string, unknown>)['_afterPhases'] = true;
  b.tc._logCtx = { charId: null, phase: null };
  afterThePhases(b.tc);
};
const whatKeeps = (o: Parameters<typeof stage>[0]) => {
  const { b, vesk } = stage(o);
  settle(b);
  return { garrison: b.X.garrisonArmies.length, host: vesk.armies.length };
};

describe('the standing dead keep in a barrow or blighted province their Undead realm holds (R-341)', () => {
  test("in Barrowmere, a barrow Grimholt holds: the garrison's 2 and Vesk's 1 keep", () => {
    expect(whatKeeps({ barrow: true })).toEqual({ garrison: 2, host: 1 });
  });
  test('in Barrowmere, a barrow Grimholt holds but has not found: they crumble (R-532)', () => {
    expect(whatKeeps({ barrow: true, unfound: true })).toEqual({ garrison: 0, host: 0 });
  });
  test('in blighted Barrowmere, with no barrow: they keep too', () => {
    expect(whatKeeps({ blighted: true })).toEqual({ garrison: 2, host: 1 });
  });
  test('in Barrowmere with neither: they crumble, as everywhere the dead have no master', () => {
    expect(whatKeeps({})).toEqual({ garrison: 0, host: 0 });
  });
  test('in a barrow another realm holds, or of a realm of another creed: they crumble', () => {
    expect([whatKeeps({ barrow: true, holder: 1 }).host, whatKeeps({ barrow: true, creed: 'Evil' })]).toEqual([
      0,
      { garrison: 0, host: 0 },
    ]);
  });
});

describe('the rule on plain values', () => {
  test('its creed, its realm holding the province, and a barrow or the blight, each needed', () => {
    const o = { theAlignmentOfItsRealm: 'Undead', itsRealmHoldsIt: true, itHoldsABarrow: true, itIsBlighted: false };
    expect([
      doTheDeadStandThere(o),
      doTheDeadStandThere({ ...o, itHoldsABarrow: false, itIsBlighted: true }),
      doTheDeadStandThere({ ...o, itHoldsABarrow: false }),
      doTheDeadStandThere({ ...o, itsRealmHoldsIt: false }),
      doTheDeadStandThere({ ...o, theAlignmentOfItsRealm: 'Divine' }),
    ]).toEqual([true, true, false, false, false]);
  });
});
