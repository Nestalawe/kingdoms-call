// Open ranks (B-09k item 4, R-387, R-388): every humanoid company of a Neutral realm, led by its king or a hero or in a
// garrison with no hero, fights at ×1.2 whatever its race and the king's, in place of the kin rule's two ×1.2 and the
// rival kin's ×0.8; and a Neutral realm's commanders lead any humanoid race with no Druid, so no Druid shortfall weakens
// such a company. Creatures and Monsters still need their Druid, and another creed's companies keep the kin rule.
// Called directly: the kin rule (the battle's armStr and the army card both ask it), armStr through ladderRow (the row
// both battles build for each company, led and in a garrison), the Druid shortfall (druIdPenaltyMult, which both battles
// and the bots ask), the battle report's kinship line, and the army card's strength.
// Level 1 (unit): functions of a staged unit, hero and realm. Not lower: the factor is asked by the battle's functions
// of the realm's alignment, which no static check can run. Not higher: a whole battle adds nothing these rows don't
// read (both battles build each company's row with ladderRow).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { theStrengthAUnitsKinAndARivalKinsLeaderLeaveIt as kin } from '../../src/engine/rules-on-plain-values/the-strength-a-units-kin-and-a-rival-kins-leader-leave-it.ts';
import { kinNarrative, ladderRow } from '../../src/engine/battle/terrain-and-unit-strength.ts';
import { druIdPenaltyMult } from '../../src/engine/world/tables.ts';
import { theStrengthAUnitHasBeforeTheGroundAndTheFoe } from '../../src/engine/rules-on-plain-values/the-strength-a-unit-has-before-the-ground-and-the-foe.ts';
import { theWordsOfAUnitsModifier } from '../../src/views/prose/the-words-of-a-battles-lines.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';
import { UNIT_BASE_STR, UNIT_Q_MULT } from '../../src/engine/rules-on-plain-values/unit-types-and-base-strength.ts';
import type { ArmyInABattle, HeroInABattle } from '../../src/engine/army-tables.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';

const noKin = { itsKingIsOfItsKin: false, itsLeaderIsOfItsKin: false, aLeaderOfItsRivalKinLeadsIt: false };

describe('the kin rule, handed the realm’s alignment', () => {
  test('a Neutral realm: every humanoid company ×1.2, whatever its race, its king’s and its leader’s', () => {
    for (const [unit, king, leader] of [
      ['Elven', 'Human', 'Dwarven'], // a rival kin's leader: ×1.2, not ×0.8
      ['Elven', 'Elven', 'Elven'], // its king's and its leader's kin: ×1.2, not ×1.44
      ['Orcish', 'Human', null], // a garrison with no hero
      ['Human', 'Orcish', 'Orcish'],
    ] as const)
      expect(kin(12, unit, king, leader, { alignment: 'Neutral' }), `${unit} under ${String(leader)}`).toEqual({
        strength: 14,
        ...noKin,
        itsRanksAreOpen: true,
      });
  });
  test('a Neutral realm’s company of no humanoid race (a Creature, a Monster, no race) is no one’s kin and in no ranks', () => {
    for (const race of ['Primal', null, undefined, ''])
      expect(kin(12, race, 'Human', 'Human', { alignment: 'Neutral' })).toEqual({
        strength: 12,
        ...noKin,
        itsRanksAreOpen: false,
      });
  });
  test('a realm of none reads as Neutral, and has Open ranks; no realm at all (a province of no realm’s guards) has none', () => {
    for (const alignment of [null, undefined, ''])
      expect(kin(12, 'Elven', 'Human', 'Dwarven', { alignment }).itsRanksAreOpen, String(alignment)).toBe(true);
    expect(kin(12, 'Elven', 'Human', 'Dwarven', null).itsRanksAreOpen).toBe(false);
  });
  test('another creed, or none handed: the kin rule as before', () => {
    expect(kin(12, 'Elven', 'Human', 'Dwarven', { alignment: 'Good' })).toEqual({
      strength: 10,
      ...noKin,
      aLeaderOfItsRivalKinLeadsIt: true,
      itsRanksAreOpen: false,
    });
    expect(kin(12, 'Elven', 'Elven', 'Elven')).toEqual({
      strength: 17,
      ...noKin,
      itsKingIsOfItsKin: true,
      itsLeaderIsOfItsKin: true,
      itsRanksAreOpen: false,
    });
  });
});

/** Realm 0 Neutral (Human king), realm 1 Good (Human king). */
const G = {
  players: [
    { alignment: 'Neutral', race: 'Human', discoveries: [] },
    { alignment: 'Good', race: 'Human', discoveries: [] },
  ],
  characters: [],
};
const turn = { G } as unknown as TurnContext;
/** A company of Elven Bowmen, Average. */
const bowmen = (): ArmyInABattle => ({
  type: 'Elven Bowmen',
  quality: 'Average',
  race: 'Elven',
  unitName: 'the Greenleaf Bows',
});
/** A Dwarf hero of realm `player`, with no Druid. */
const aDwarf = (player: number): HeroInABattle =>
  ({
    id: 4,
    name: 'Thrain Hollowhelm',
    player,
    race: 'Dwarven',
    alignment: G.players[player]?.alignment,
    skills: {},
    items: [],
  }) as unknown as HeroInABattle;
const theBase = Number(UNIT_BASE_STR['Elven Bowmen']) * Number(UNIT_Q_MULT['Average']);
/** The company's row as both battles build it, and the words of its modifiers. */
const aRow = (hero: HeroInABattle | null, alignment: string, ownerRace?: string) => {
  const row = ladderRow(
    turn,
    bowmen(),
    hero,
    alignment,
    null,
    { force: [], enemyForce: [], isAttacker: true, ...(ownerRace ? { ownerRace, ownerPi: 0 } : {}) },
    [],
  );
  return { strength: row._u, words: row._tr.map((t) => theWordsOfAUnitsModifier(t.reason)) };
};

describe('both battles’ rows (armStr, through ladderRow)', () => {
  test('a Neutral Dwarf hero leading Elven Bowmen: ×1.2, no Druid shortfall, no animosity', () => {
    expect(aRow(aDwarf(0), 'Neutral')).toEqual({
      strength: Math.round(theBase * 1.2),
      words: ['Open ranks ×1.2'],
    });
  });
  test('a Good Dwarf hero leading them: the Druid shortfall, then the rival kin’s ×0.8', () => {
    expect(aRow(aDwarf(1), 'Good')).toEqual({
      strength: Math.round(Math.floor(theBase * 0.8) * 0.8),
      words: ['Druid shortfall ×0.8', 'racial animosity ×0.8'],
    });
  });
  test('a province of no realm: its guards’ Elven Bowmen keep the kin rule (none of it here)', () => {
    const row = ladderRow(turn, bowmen(), null, null, null, { force: [], enemyForce: [], isAttacker: false }, []);
    expect([row._u, row._tr.map((t) => theWordsOfAUnitsModifier(t.reason))]).toEqual([theBase, []]);
  });
  test('a Neutral garrison with no hero: ×1.2 for its Elven Bowmen, though its king is a Man', () => {
    expect(aRow(null, 'Neutral', 'Human')).toEqual({ strength: Math.round(theBase * 1.2), words: ['Open ranks ×1.2'] });
  });
});

describe('the Druid shortfall', () => {
  test('a Neutral realm’s commander leads any humanoid race with no Druid; another realm’s needs Druid 1', () => {
    expect(druIdPenaltyMult(aDwarf(0), bowmen(), 'Neutral', false, [])).toBe(1);
    expect(druIdPenaltyMult(aDwarf(1), bowmen(), 'Good', false, [])).toBe(0.8);
  });
  test('a Creature still needs its Druid under a Neutral commander', () => {
    const ents = { type: 'Forest Ents', quality: 'Average', race: 'Primal' };
    expect(druIdPenaltyMult(aDwarf(0), ents, 'Neutral', false, [])).toBeLessThan(1);
    // nor one a muster tags with its province's humanoid race
    expect(druIdPenaltyMult(aDwarf(0), { ...ents, race: 'Elven' }, 'Neutral', false, [])).toBeLessThan(1);
  });
});

describe('the battle report and the army card', () => {
  test('the report’s line names Open ranks for a Neutral side, and no kinship', () => {
    const line = kinNarrative(
      [bowmen(), bowmen()],
      aDwarf(0),
      'Elven',
      { heroName: 'Thrain', leaderless: false },
      { alignment: 'Neutral' },
    );
    expect(line && theWordsOf(line)).toBe(
      '🤝 Open ranks — Thrain: 2 humanoid units fight at ×1.2, whatever their race.',
    );
  });
  test('the army card: a Neutral Dwarf hero’s Elven Bowmen ×1.2, in open ranks', () => {
    const card = theStrengthAUnitHasBeforeTheGroundAndTheFoe(
      { unitType: 'Elven Bowmen', quality: 'Average', isSkeletal: false, race: 'Elven' },
      {
        hisDruidMasteryTier: 0,
        hisNecromancyMasteryTier: 0,
        theShareHisDruidShortfallLeaves: 1,
        theKingsRace: 'Human',
        hisRace: 'Dwarven',
        theRealmsUnitStrengthEffects: [],
        heIsTheKing: false,
        theItemsHeUses: [],
        theRealmsAlignment: 'Neutral',
        hisDruidMasteryGain: 0,
        heHoldsTheMinorTitle: () => false,
      },
    );
    expect([card.strength, card.theKin.itsRanksAreOpen]).toEqual([Math.round(theBase * 1.2), true]);
  });
});
