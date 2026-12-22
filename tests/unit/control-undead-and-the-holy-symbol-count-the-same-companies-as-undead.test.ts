// Control Undead and the Holy Symbol count the same companies as undead (B-21, R-197, a maintainer's answer). A company
// is undead when it is risen dead (its skeletal mark), when its race is the risen dead's, or when its type names the
// dead; one test, in src/engine/rules-on-plain-values/, which both spells ask in every copy of battle magic, in the
// choice of a battle spell, and in the Control Undead order cast on a hero. Before B-21 each spell kept its own list:
// Control Undead read the race but not "Undead" in a type, the Holy Symbol the reverse, and the choice of a spell read
// the Holy Symbol's list for both. This stages a field of five companies (a living one, a skeletal one, one undead by
// its race, one whose type names the dead, one with "Undead" in its type) and asks each spell which it counts.
// Level 1 (unit): the spells' effects and their runners are plain functions, called directly on staged companies. Not
// lower: the answer is what the code computes, which a syntax tree can't evaluate. The order's own copy is a case of
// tests/unit/cast-spell-order-called-directly.test.ts, which stages the hero it is cast on.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  aBattleSpellHasSomethingToStrike,
  whatABattleSpellDoesBeforeTheBattle,
} from '../../src/engine/rules/the-registry-of-spell-effects.ts';
import type {
  ACopyOfBattleMagic,
  AnEnemyUnitAsABattleSpellReadsIt,
} from '../../src/engine/rules/the-registry-of-content-effects.ts';

const COPIES: readonly ACopyOfBattleMagic[] = ['between heroes', 'a hero against the guards', "the guards' commander"];

/** A company of the field: living Men-at-Arms of base strength 8, unless `more` says otherwise. */
const aCompany = (more: Partial<AnEnemyUnitAsABattleSpellReadsIt> = {}): AnEnemyUnitAsABattleSpellReadsIt => ({
  type: 'Men-at-Arms',
  race: 'Human',
  isSkeletal: false,
  baseStrength: 8,
  isAMissileUnit: false,
  ...more,
});

/** The field, by place: 0 living, 1 skeletal, 2 undead by its race, 3 a type naming the dead, 4 "Undead" in its type. */
const THE_FIELD = [
  aCompany(),
  aCompany({ isSkeletal: true, race: 'Undead' }),
  aCompany({ race: 'Undead' }),
  aCompany({ type: 'Wraith Riders' }),
  aCompany({ type: 'Undead Host' }),
];
const THE_UNDEAD = [1, 2, 3, 4];

/** The places of the companies each spell counts as undead, cast by the copy given on the field given. */
function theUndeadEachSpellCounts(
  theCopy: ACopyOfBattleMagic,
  theEnemysUnits: readonly AnEnemyUnitAsABattleSpellReadsIt[],
) {
  const cast = {
    theCopy,
    theCastersLevel: 3,
    theEnemysUnits,
    theEnemyCommander: null,
    atSea: false,
    theStrongestUnitsTheCastersItemsLetAFireballStrike: null,
  };
  const turned = whatABattleSpellDoesBeforeTheBattle('Control Undead', cast);
  const seared = whatABattleSpellDoesBeforeTheBattle('Holy Symbol', cast);
  return {
    controlUndead: turned?.kind === 'an undead unit drawn at random defects' ? turned.theUndead : [],
    holySymbol: seared?.kind === 'the undead lose strength' ? seared.theUnitsStruck.map((u) => u.theUnit) : [],
  };
}

describe('in battle, both spells count the same companies as undead', () => {
  test.for(COPIES)(
    '%s: the skeletal, the undead by race and the types that name the dead; never the living',
    (copy) => {
      expect(theUndeadEachSpellCounts(copy, THE_FIELD)).toEqual({ controlUndead: THE_UNDEAD, holySymbol: THE_UNDEAD });
    },
  );
  test.for(COPIES)('%s: each company alone, both spells agree', (copy) => {
    for (const [place, company] of THE_FIELD.entries()) {
      const counted = THE_UNDEAD.includes(place) ? [0] : [];
      expect(theUndeadEachSpellCounts(copy, [company]), `company ${String(place)}`).toEqual({
        controlUndead: counted,
        holySymbol: counted,
      });
    }
  });
});

test('the choice of a battle spell finds the same undead for both: each company alone', () => {
  for (const [place, company] of THE_FIELD.entries()) {
    const field = { theEnemyCommander: null, theEnemysUnits: [company], atSea: false };
    const counted = THE_UNDEAD.includes(place);
    expect(
      [
        aBattleSpellHasSomethingToStrike('Control Undead', field),
        aBattleSpellHasSomethingToStrike('Holy Symbol', field),
      ],
      `company ${String(place)}`,
    ).toEqual([counted, counted]);
  }
});
