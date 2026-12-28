// The Terror's figure a player is shown: one function (theTerrorsFigureShown, on plain values) gives it, rounded
// down as every number shown is, and both the report's reading (terrorReadingOf, the map and the province list) and the
// battle's lines (spreadTerror's share a stack, the demoralised defenders' share) ask it. The report rounded to the
// nearest before; today's shares (a tenth a stack, a quarter with Reign of Terror) give the same figure either way, at
// one, two and three stacks, so nothing a player reads changes. A share with a fraction of a percent, which no row
// gives today, now reads the same on the map as in the battle (12%, where the map read 13%).
//
// Level 1 (unit): the function and terrorReadingOf called on plain values. A lower level can't run a function; the
// matrix never stages a share with a fraction of a percent, and its Terror is at a tenth or a quarter a stack, which
// both roundings agree on. Red with the function or the report's reading put back to rounding to the nearest.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import {
  TERROR_MAX_STACKS,
  TERROR_PCT_PER_STACK,
  theTerrorsFigureShown,
} from '../../src/engine/rules-on-plain-values/the-terror-an-evil-victory-leaves-its-share-a-stack-and-its-most-stacks.ts';
import { terrorReadingOf } from '../../src/views/turn-report.ts';
import { SAGE_DISCOVERIES_P } from '../../src/content/kingdoms-call-data.ts';

/** What Reign of Terror (ae03) adds to a stack's share: its row's. */
function whatReignOfTerrorAdds(): number {
  const row = SAGE_DISCOVERIES_P.find((d) => d.id === 'ae03');
  const effect: unknown = row?.effect;
  if (typeof effect !== 'object' || effect === null || !('pct' in effect) || typeof effect.pct !== 'number')
    throw new Error("Reign of Terror's row names no share");
  return effect.pct;
}

test("today's shares, at one to three stacks, read as the report's old rounding read them", () => {
  const shares = [TERROR_PCT_PER_STACK, TERROR_PCT_PER_STACK + whatReignOfTerrorAdds()];
  const figures = shares.flatMap((share) =>
    Array.from({ length: TERROR_MAX_STACKS }, (_, i) => ({
      shown: theTerrorsFigureShown(share * (i + 1)),
      rounded: Math.round(share * (i + 1) * 100),
    })),
  );
  expect(figures.map((f) => f.shown)).toEqual([10, 20, 30, 25, 50, 75]);
  expect(figures.map((f) => f.shown)).toEqual(figures.map((f) => f.rounded));
});

test('a share with a fraction of a percent is shown rounded down', () => {
  expect(theTerrorsFigureShown(0.125)).toBe(12);
  expect(theTerrorsFigureShown(0.129)).toBe(12);
});

test("the report's reading shows that figure: 12% for one stack of an eighth, the battle's figure", () => {
  const province = {
    _terrorStacks: 1,
    _terrorTurn: 3,
    _terrorPct: 0.125,
    _terrorisedBy: 0,
    _terrorLaidOnTurns: [3],
    itsRealmsName: 'Grimholt',
    itsRealmsColour: '#8a2be2',
  };
  expect(terrorReadingOf(province, 0)).toEqual({
    pct: 12,
    stacks: 1,
    byYou: true,
    itsRealmsName: 'Grimholt',
    itsRealmsColour: '#8a2be2',
    theTurnsAtWhoseStartItsStacksFade: [6],
  });
});
