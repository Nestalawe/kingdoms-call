// R-069: in personal combat, a fighter who advances strikes in the same action if the new range allows it: a blow when
// the step ends in melee, a snap shot (an arrow loosed) when it ends at bow range and he carries a bow. Guardians gain
// it as heroes do, a fast guardian closing from spell range to melee in one step. Each case calls pcAdvanceOrStrike
// (src/engine/personal-combat/melee-flight-and-archery.ts) on staged fighters, the dice pinned, and reads the lines
// the step wrote: the strike's own line follows the step's.
//
// Level 1 (unit): plain functions on staged fighters, called on the engine's modules (tests/lib/personal-combat.ts,
// for the turn's context), the dice pinned with kcRng.use (pc.pinned). Not on whole fights: a strike after an advance
// fails only when a crippling wound stops it, about one advance in 14,000, so a check over random fights holds by luck.
import { describe, expect, test } from 'vitest';
import { personalCombatEngine } from '../lib/personal-combat.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import type { AFighterInAPersonalCombat } from '../../src/engine/personal-combat/helpers.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';

const pc = await personalCombatEngine();
/** The turn's context the engine made for this world (the test library's type names only the fields it reads). */
const tc = pc.turnContext as unknown as TurnContext;
const { pcAdvanceOrStrike } = await import('../../src/engine/personal-combat/melee-flight-and-archery.ts');
const { pcMonsterCombatant } = await import('../../src/engine/personal-combat/speed-encounter-plans-and-combatants.ts');

type Staged = Record<string, unknown>;
/** A guardian of no perks and no wards, 20 HP, Melee 2, of the pace given (medium unless told). */
const guardian = (over: Staged = {}): AFighterInAPersonalCombat =>
  pcMonsterCombatant({ name: 'Made-up Mole', hp: 20, melee: 2, ...over });
/** A hero: the same fighter, a character. */
const hero = (over: Staged = {}): AFighterInAPersonalCombat => ({
  ...guardian(),
  kind: 'character',
  name: 'Made-up Wren',
  ...over,
});

const closes = 'a fighter advances and the combatants close';
const aBlow = 'a fighter attacks with a roll to hit';
const aSnapShot = 'a fighter draws as they come and looses a snap shot';
const anArrow = 'a fighter shoots with a roll to hit';

/** `actor` advances on `foe` from `range`, every die pinned at `r`: the range it ends at and each line's kind. */
function advance(actor: AFighterInAPersonalCombat, foe: AFighterInAPersonalCombat, range: string, r = 0.01) {
  const narrative: NarrativeLine[] = [];
  const state = { range };
  pc.pinned(r, () => {
    pcAdvanceOrStrike(tc, actor, foe, narrative, state);
  });
  return { range: state.range, lines: narrative.map((l) => (typeof l === 'string' ? l : l.kind)) };
}
/** The lines after the step's own. */
const afterTheStep = ({ lines }: { lines: readonly string[] }) => lines.slice(lines.indexOf(closes) + 1);

describe('a hero who steps into range strikes in the same action', () => {
  test('from bow range into melee: a blow', () => {
    const step = advance(hero(), guardian(), 'bow');
    expect(step.range).toBe('melee');
    expect(afterTheStep(step)[0]).toBe(aBlow);
  });
  test('from spell range to bow range, with a bow: a snap shot, its arrow loosed', () => {
    const step = advance(hero({ archery: 2 }), guardian(), 'spell');
    expect(step.range).toBe('bow');
    expect(afterTheStep(step).slice(0, 2)).toEqual([aSnapShot, anArrow]);
  });
  test('from spell range to bow range, with no bow: nothing to strike with', () => {
    const step = advance(hero(), guardian(), 'spell');
    expect([step.range, afterTheStep(step)]).toEqual(['bow', []]);
  });
});

describe('a guardian who steps into range strikes as a hero does', () => {
  test('a guardian of medium pace, from bow range into melee: a blow', () => {
    const step = advance(guardian(), hero(), 'bow');
    expect(step.range).toBe('melee');
    expect(afterTheStep(step)[0]).toBe(aBlow);
  });
  test('a fast guardian closes from spell range to melee in one step, and strikes', () => {
    const step = advance(guardian({ speed: 'fast' }), hero(), 'spell');
    expect(step.range).toBe('melee');
    expect(afterTheStep(step)[0]).toBe(aBlow);
  });
  test('a guardian that shoots, from spell range to bow range: a snap shot, its arrow loosed', () => {
    const step = advance(guardian({ ranged: true }), hero(), 'spell');
    expect(step.range).toBe('bow');
    expect(afterTheStep(step).slice(0, 2)).toEqual([aSnapShot, anArrow]);
  });
});
