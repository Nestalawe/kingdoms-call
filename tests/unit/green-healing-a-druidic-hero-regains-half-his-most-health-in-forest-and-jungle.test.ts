// Green healing (B-09i item 9, R-360): at the turn's end, each living hero of a Druidic realm who stands in a forest or
// jungle province regains half his most health, rounded up, never past full. Thornwood (realm 0, Druidic); Warden Fenn,
// 40 HP at most, ends the turn in Greywood (the middle).
// Level 1 (unit): after the phases, called as resolveTurn calls it, on the middle of a bot world made on the engine's
// modules (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts); and the rule on plain values.
// Not lower: the healing is the stage's, the share the row's. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  board,
  botWorld,
  hero,
  linesOf,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';
import { computeMaxHp } from '../../src/engine/heroes/skills-and-hp.ts';

type AHero = Parameters<typeof computeMaxHp>[0];
import { theHpGreenHealingGivesAHero } from '../../src/engine/rules-on-plain-values/green-healing-a-druidic-hero-regains-half-his-most-health-in-forest-and-jungle.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
const { afterThePhasesStandOffsTheDeadGravesCouriersMassHealingCowardsAndLocationNames: theStage } =
  await import('../../src/engine/turn/after-the-phases-stand-offs-the-dead-graves-couriers-mass-healing-cowards-and-location-names.ts');
const afterThePhases = theStage as unknown as Fn;

/** Warden Fenn of Thornwood (realm 0, of the creed given), at `hp` of 40, ends the turn in Greywood (of the ground
 *  given). Returns his HP after the phases, and the lines that name his healing. */
const theTurnsEnd = (o: { hp: number; terrain?: string; creed?: string }) => {
  const b = board(engine, world, 4);
  plainRealms(b);
  Object.assign(must(b.G.players[0], 'realm 0'), { name: 'Thornwood', alignment: o.creed ?? 'Druidic' });
  b.own(b.X, 0);
  Object.assign(b.X, { name: 'Greywood', terrain: o.terrain ?? 'forest' });
  const fenn = hero(b, { player: 0, at: b.X, hp: 40, skills: { melee: 2, druid: 3 } });
  // his most HP 40, as the turn's end resyncs it: the start every hero has, and the rest earned in battle
  Object.assign(fenn, { name: 'Warden Fenn', hpEarned: 40 - computeMaxHp(fenn as unknown as AHero, null), hp: o.hp });
  b.tc._currentPhase = null;
  (b.tc as unknown as Record<string, unknown>)['_afterPhases'] = true;
  b.tc._logCtx = { charId: null, phase: null };
  afterThePhases(b.tc);
  return {
    hp: fenn.hp,
    lines: linesOf(b, fenn)
      .map((l) => l.text)
      .filter((t) => t.includes('Green healing')),
  };
};

describe('Green healing heals a Druidic hero in forest and jungle at the turn’s end (R-360)', () => {
  test('Warden Fenn, 10 of 40, ends the turn in Greywood (forest): he has 30, and a line says so', () => {
    const { hp, lines } = theTurnsEnd({ hp: 10 });
    expect(hp).toBe(30);
    expect(lines).toEqual(['🌿 Green healing: the wood mends Warden Fenn (+20 HP → 30/40).']);
  });
  test('in jungle too; in Fernholm (plains) he stays at 10', () => {
    expect([theTurnsEnd({ hp: 10, terrain: 'jungle' }).hp, theTurnsEnd({ hp: 10, terrain: 'plains' }).hp]).toEqual([
      30, 10,
    ]);
  });
  test('at 35 of 40 he goes to 40, never past full; at full, no line', () => {
    expect(theTurnsEnd({ hp: 35 }).hp).toBe(40);
    expect(theTurnsEnd({ hp: 40 })).toEqual({ hp: 40, lines: [] });
  });
  test('a hero of another creed (Good) in Greywood stays at 10', () => {
    expect(theTurnsEnd({ hp: 10, creed: 'Good' }).hp).toBe(10);
  });
});

describe('the rule on plain values', () => {
  test('half his most health, rounded up, never past full; only Druidic, only forest or jungle', () => {
    expect([
      theHpGreenHealingGivesAHero('Druidic', 'forest', 10, 40),
      theHpGreenHealingGivesAHero('Druidic', 'jungle', 10, 41),
      theHpGreenHealingGivesAHero('Druidic', 'forest', 35, 40),
      theHpGreenHealingGivesAHero('Druidic', 'forest', 40, 40),
      theHpGreenHealingGivesAHero('Druidic', 'plains', 10, 40),
      theHpGreenHealingGivesAHero('Evil', 'forest', 10, 40),
    ]).toEqual([20, 21, 5, 0, 0, 0]);
  });
});
