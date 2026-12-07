// R-248: no single hit, anywhere, takes more than half a fighter's most HP, and the fight says so. The rule on plain
// values (aHitAfterTheHalfCap), and the hits of a personal fight that ask it: a blow taken (pcTakeHit), a round's
// lingering harm (pcRoundStart), a shield that lashes back (pcMeleeStrike). When the cap holds a hit back the fight
// writes one line, in words with no figures, so a rival never learns the target's most HP; a tighter cap the target
// carries (a Legendary guardian's 20%) applies first, and then no such line. The orders' hits outside a fight
// (Challenge, Rampage, Sniper's Mark, Divine Judgment, a lair retreat) are pinned in their orders' own unit files.
//
// Level 1 (unit): the rule called on plain numbers, and the engine's personal-combat functions called directly on
// staged fighters (tests/lib/personal-combat.ts), the dice pinned. Not lower: the line and its words are written inside
// the fight's functions.
import { describe, expect, test } from 'vitest';
import { personalCombatEngine } from '../lib/personal-combat.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import type { AFighterInAPersonalCombat } from '../../src/engine/personal-combat/helpers.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';

const pc = await personalCombatEngine();
const tc = pc.turnContext as unknown as TurnContext;
const { pcRoundStart, pcTakeHit } = await import('../../src/engine/personal-combat/to-hit-wounds-stuns-and-courage.ts');
const { pcMeleeStrike } = await import('../../src/engine/personal-combat/melee-flight-and-archery.ts');
const { pcMonsterCombatant, pcNewStatus } =
  await import('../../src/engine/personal-combat/speed-encounter-plans-and-combatants.ts');
const { aHitAfterTheHalfCap } =
  await import('../../src/engine/rules-on-plain-values/no-single-hit-takes-more-than-half-a-fighters-most-hp.ts');

const HELD_BACK = "a hit is held back: no single hit takes more than half a fighter's most HP";

type Staged = Record<string, unknown>;
/** A plain guardian of no perks and no wards, of `hp` (his most HP too), with the fields given. */
function fighter(hp: number, over: Staged = {}): AFighterInAPersonalCombat {
  const f: Staged = { ...pcMonsterCombatant({ name: 'Made-up Mole', hp, melee: 2 }), hp, maxHp: hp, ...over };
  return f as unknown as AFighterInAPersonalCombat;
}
const kinds = (narrative: readonly NarrativeLine[]) =>
  narrative.map((l) => (typeof l === 'string' ? l : String((l as { kind?: unknown }).kind)));
const heldBack = (narrative: readonly NarrativeLine[]) => kinds(narrative).filter((k) => k === HELD_BACK).length;
/** The words of the held-back lines alone, as a report reads them. */
const heldBackWords = (narrative: readonly NarrativeLine[]) =>
  pc.wordsOf(narrative.filter((l) => typeof l !== 'string' && (l as { kind?: unknown }).kind === HELD_BACK));

describe('the rule on plain values', () => {
  test('a hit over half the most HP is held to half, rounded down, and says so; one at or under it is untouched', () => {
    expect(aHitAfterTheHalfCap(40, 30)).toEqual({ theHarm: 15, theCapHeldItBack: true });
    expect(aHitAfterTheHalfCap(40, 31)).toEqual({ theHarm: 15, theCapHeldItBack: true });
    expect(aHitAfterTheHalfCap(15, 30)).toEqual({ theHarm: 15, theCapHeldItBack: false });
    expect(aHitAfterTheHalfCap(5, 1)).toEqual({ theHarm: 1, theCapHeldItBack: true });
  });
});

describe('a blow taken in a personal fight', () => {
  test('a blow of 40 on a 30 HP fighter takes 15, and the fight says it was held back, with no figure', () => {
    const narrative: NarrativeLine[] = [];
    const target = fighter(30);
    const dealt = pc.pinned(0.99, () => pcTakeHit(tc, target, 40, narrative, 'a foe', 'blow'));
    expect({ dealt, hp: target.hp, lines: heldBack(narrative) }).toEqual({ dealt: 15, hp: 15, lines: 1 });
    const [words] = heldBackWords(narrative);
    expect(words).toContain('held back');
    expect(words).not.toMatch(/\d/);
  });
  test('a blow under the cap writes no such line', () => {
    const narrative: NarrativeLine[] = [];
    pc.pinned(0.99, () => pcTakeHit(tc, fighter(30), 9, narrative, 'a foe', 'blow'));
    expect(heldBack(narrative)).toBe(0);
  });
  test("a Legendary guardian's own tighter cap holds the blow first, and the half cap writes no second line", () => {
    const leg = pc.MON.find((m) => m.power === 'Legendary');
    if (!leg) throw new Error('no Legendary guardian');
    const L = pcMonsterCombatant({ ...leg, _hpFull: leg.hp } as never) as unknown as AFighterInAPersonalCombat;
    L.hp = L.maxHp = 60;
    const narrative: NarrativeLine[] = [];
    const dealt = pc.pinned(0.99, () => pcTakeHit(tc, L, 40, narrative, 'a foe', 'blow'));
    expect(dealt).toBeLessThanOrEqual(12);
    expect(heldBack(narrative)).toBe(0);
  });
});

describe('the hits of a personal fight outside a blow taken', () => {
  test("a round's lingering harm of 15 on a 20 HP fighter takes 10, and the fight says it was held back", () => {
    const f = fighter(20, {
      status: {
        ...pcNewStatus(),
        dot: [{ dmg: 15, rounds: 2, source: { kind: 'a combat item', itemName: 'Made-up Flask' } }],
      },
    });
    const narrative: NarrativeLine[] = [];
    pc.pinned(0.99, () => {
      pcRoundStart(f, narrative);
    });
    expect({ hp: f.hp, lines: heldBack(narrative) }).toEqual({ hp: 10, lines: 1 });
  });
  test('a shield that lashes back for 30 at a 20 HP striker takes 10, and the fight says it was held back', () => {
    const striker = fighter(20);
    const foe = fighter(200, { status: { ...pcNewStatus(), reflect: 30 } });
    const narrative: NarrativeLine[] = [];
    pc.pinned(0, () => {
      pcMeleeStrike(tc, striker, foe, narrative);
    });
    expect({ hp: striker.hp, lines: heldBack(narrative) }).toEqual({ hp: 10, lines: 1 });
  });
});
