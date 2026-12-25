// Three beast abilities' numbers, each at its edge, asked of the engine's own functions (R-106):
//   the Manticores' pursuit  when at least half the winning force are Manticore Prides, every beaten unit's death roll
//                            rises by 15%, on any ground (Relentless Hunt's);
//   Feeding Frenzy           the same when at least half the winning force are Shark Shoals, at sea only;
//   Colossal Bulk            a Titan Warbeasts company in the second line fights at full strength, where any other
//                            unit there fights at the second line's own factor.
// Why: one fault planted at a time (the pursuit off, Feeding Frenzy off, Colossal Bulk at ×0.5) changes none or two of
// the balance matrix's 60 games, so the matrix can't be what catches one. A maintainer chose unit tests alone to hold
// these numbers. The battles that show each ability's line are
// tests/unit/the-manticores-and-the-sharks-run-a-beaten-host-down-in-the-rout.test.ts and
// tests/unit/the-beasts-battle-line-abilities-from-the-air-on-the-grid-in-the-volley-and-at-their-fate.test.ts; here
// the number itself and its edge are checked, with no battle fought and no dice: exactly half hunts and one under half
// doesn't, a hole in the force counts as a place, the sharks hunt on no ground but the sea, and only the Titans'
// second line is at full strength.
// Level 1 (unit): the engine's functions called directly on plain values (pursuitsOfTheBeaten and
// theFractionThePursuitsAdd, which both battles' rout calls; theMultiplierOfAUnitsPlaceInTheLine, which the battle
// grid calls). Not lower: each number is a value the code works out, which a syntax tree can't evaluate.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { BATTLE_LINE_MULTS } from '../../src/engine/battle/lines.ts';
import { theMultiplierOfAUnitsPlaceInTheLine } from '../../src/engine/rules/the-registry-of-content-effects.ts';
import { pursuitsOfTheBeaten, theFractionThePursuitsAdd } from '../../src/engine/units/movement.ts';

/** The numbers as both books write them: +15% rout losses, when at least half the winning force are the beasts. */
const THE_ROUT_LOSSES_ADDED = 0.15;

type AForce = ({ type: string } | null | undefined)[];
/** A winning force of `beasts` companies of the beast given and `others` companies of Cave Trolls. */
const aForce = (beast: string, beasts: number, others: number): AForce => [
  ...Array.from({ length: beasts }, () => ({ type: beast })),
  ...Array.from({ length: others }, () => ({ type: 'Cave Trolls' })),
];
/** What the winning force's pursuits add to each beaten unit's death roll on the ground given, and their lines. */
const thePursuit = (force: AForce, ground: string) => {
  const pursuits = pursuitsOfTheBeaten(force, ground, null, 'between heroes');
  return { added: theFractionThePursuitsAdd(pursuits), lines: pursuits.map((p) => p.line) };
};
const THE_GROUNDS = ['plain', 'desert', 'forest', 'jungle', 'mountain', 'sea'];

describe("the Manticores' pursuit: +15% to each beaten unit's death roll when at least half the winners are theirs", () => {
  test.for([
    [1, 0],
    [1, 1],
    [2, 2],
    [3, 3],
    [3, 0],
  ] as const)('%i Manticore Prides beside %i other companies hunt the beaten, on any ground', ([prides, others]) => {
    for (const ground of THE_GROUNDS)
      expect(thePursuit(aForce('Manticore Pride', prides, others), ground), ground).toEqual({
        added: THE_ROUT_LOSSES_ADDED,
        lines: ['the manticore pride hunts the beaten'],
      });
  });

  test.for([
    [1, 2],
    [2, 3],
    [0, 2],
  ] as const)('%i Manticore Prides beside %i other companies, under half, hunt nobody', ([prides, others]) => {
    for (const ground of THE_GROUNDS)
      expect(thePursuit(aForce('Manticore Pride', prides, others), ground), ground).toEqual({ added: 0, lines: [] });
  });

  test('a hole in the force counts as a place: one Pride of three places hunts nobody; no force, nobody', () => {
    expect(thePursuit([{ type: 'Manticore Pride' }, null, undefined], 'plain')).toEqual({ added: 0, lines: [] });
    expect(thePursuit([{ type: 'Manticore Pride' }, null], 'plain').added).toBe(THE_ROUT_LOSSES_ADDED);
    expect(thePursuit([], 'plain')).toEqual({ added: 0, lines: [] });
  });
});

describe("Feeding Frenzy: +15% to each beaten unit's death roll at sea when at least half the winners are shoals", () => {
  test.for([
    [1, 0],
    [1, 1],
    [3, 3],
    [6, 0],
  ] as const)('%i Shark Shoals beside %i other companies tear into the beaten at sea', ([shoals, others]) => {
    expect(thePursuit(aForce('Shark Shoals', shoals, others), 'sea')).toEqual({
      added: THE_ROUT_LOSSES_ADDED,
      lines: ['the shark shoals tear into the beaten crews'],
    });
  });

  test('under half at sea, they hunt nobody; a hole in the force counts as a place', () => {
    expect(thePursuit(aForce('Shark Shoals', 1, 2), 'sea')).toEqual({ added: 0, lines: [] });
    expect(thePursuit(aForce('Shark Shoals', 2, 3), 'sea')).toEqual({ added: 0, lines: [] });
    expect(thePursuit([{ type: 'Shark Shoals' }, null, undefined], 'sea')).toEqual({ added: 0, lines: [] });
  });

  test.for(THE_GROUNDS.filter((g) => g !== 'sea'))('on no ground but the sea: on %s, nobody', (ground) => {
    expect(thePursuit(aForce('Shark Shoals', 6, 0), ground)).toEqual({ added: 0, lines: [] });
  });

  test('Manticores and shoals, each half the winners at sea: both hunt, and their shares add up', () => {
    const both = [...aForce('Manticore Pride', 2, 0), ...aForce('Shark Shoals', 2, 0)];
    expect(thePursuit(both, 'sea')).toEqual({
      added: 2 * THE_ROUT_LOSSES_ADDED,
      lines: ['the manticore pride hunts the beaten', 'the shark shoals tear into the beaten crews'],
    });
    expect(thePursuit(both, 'plain').lines).toEqual(['the manticore pride hunts the beaten']);
  });
});

describe('Colossal Bulk: a Titan Warbeasts company in the second line fights at full strength', () => {
  const itsPlace = (unitType: string, itsLine: 'front' | 'second', ground = 'plain') =>
    theMultiplierOfAUnitsPlaceInTheLine({ theUnit: { unitType, role: 'foot' }, ground, itsLine });

  test("in the second line: ×1, the ability named, on any ground; twice the second line's own factor", () => {
    for (const ground of THE_GROUNDS)
      expect(itsPlace('Titan Warbeasts', 'second', ground), ground).toEqual({
        multiplier: 1,
        ability: { slug: 'colossal-bulk' },
      });
    // what any other unit fights at from the second line: half
    expect(BATTLE_LINE_MULTS[1]).toBe(0.5);
  });

  test("in the front line the Titans take the line's own place, as every unit does", () => {
    expect(itsPlace('Titan Warbeasts', 'front')).toBeNull();
  });

  test.for(['Stone Giants', 'Cave Trolls', 'Shieldwall Levies'])(
    "%s in the second line take the line's own factor: the ability is the Titans' alone",
    (unitType) => {
      expect(itsPlace(unitType, 'second')).toBeNull();
    },
  );
});
