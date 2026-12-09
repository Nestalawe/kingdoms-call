// The Victor's Choice (B-09b, item 5; R-265): a hero serving a Good realm (R-260) sets one of three, Mercy, Parole or
// Tend the Wounded, and it acts each time he wins a battle as his side's commander.
// - Mercy: he takes the best beaten company that survives and drops a quality step (the highest quality before the
//   drop, then the highest recruit price), for half its recruit price rounded up, at its new quality (a Green one,
//   which would have disbanded, joins as Green); one a battle. One his beast command has no room for, or his realm's
//   gold can't buy, stays with the beaten side and drops its step like the others.
// - Parole: each beaten company that survives and drops a step pays his realm 3g, and drops it all the same.
// - Tend the Wounded: the best of his side's companies the battle destroyed (the highest quality) lives, a step lower
//   (a Green one stays Green).
// - A hero with no setting takes Parole (R-265). A skeleton, and a company a Shield Fort or the Gilded Lances' Knightly
//   Example keeps from losing a step, is never handed to the choice.
// Level 1 (unit): the stage's runner on staged facts; rollUnitFates on its own dice, handing back the companies that
// drop a step; the battles' applier on a world the engine makes, its realms' alignments pinned (aWorld redraws them on
// each call, KD-691); and one battle between heroes called directly, its fates staged. Not lower: each is a function
// the code calls on values; a static test can't run it. Not higher: no matrix game stages these fates, and a whole
// turn adds nothing the battle called directly doesn't show.
import '../lib/the-whole-engine.ts';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { theVictorsChoiceARealmsAlignmentGivesAfterABattle } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import type { ACompanyTheVictorsChoiceWeighs } from '../../src/engine/rules/the-registry-of-content-effects.ts';
import * as fates from '../../src/engine/battle/fates.ts';
import { rollUnitFates, type UnitFateOptions } from '../../src/engine/battle/fates.ts';
import {
  theVictorsChoiceAfterABattleHeWon,
  type ABeatenCompanyThatDroppedAStep,
} from '../../src/engine/battle/the-victors-choice-after-a-battle-he-won.ts';
import { kcRng } from '../../src/engine/rng.ts';
import type { ArmyInABattle, HeroInABattle } from '../../src/engine/army-tables.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';
import {
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  aWorld,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
} from '../lib/a-battle-called-directly.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

afterEach(() => {
  vi.restoreAllMocks();
});

/** A company as the stage weighs it. */
const weighed = (
  itsQualityBefore: string,
  itsRecruitPrice: number,
  itNeedsRoomInHisBeastCommand = false,
): ACompanyTheVictorsChoiceWeighs => ({ itsQualityBefore, itsRecruitPrice, itNeedsRoomInHisBeastCommand });

/** A victory as the stage weighs it: no beaten company, none of his fallen, room and gold enough, unless given. */
const aVictory = (more: Partial<Parameters<typeof theVictorsChoiceARealmsAlignmentGivesAfterABattle>[1]> = {}) => ({
  theSetting: undefined,
  theBeatenThatDropAStep: [],
  hisFallen: [],
  theRoomInHisBeastCommand: 0,
  theGoldOfHisRealm: 100,
  ...more,
});

describe("the stage: a realm's alignment gives its victor his choice after a battle", () => {
  test('Mercy: the best beaten company (the highest quality, then the highest price) joins him at half its price, rounded up', () => {
    expect(
      theVictorsChoiceARealmsAlignmentGivesAfterABattle(
        'Good',
        aVictory({
          theSetting: 'mercy',
          theBeatenThatDropAStep: [weighed('Average', 4), weighed('Veteran', 2), weighed('Veteran', 3)],
        }),
      ),
    ).toEqual({ choice: 'mercy', theCompanies: [{ theCompany: 2, thePrice: 2, whatBecomesOfIt: 'it joins him' }] });
  });

  test('Mercy: one company a battle, however many drop', () => {
    const theChoice = theVictorsChoiceARealmsAlignmentGivesAfterABattle(
      'Good',
      aVictory({ theSetting: 'mercy', theBeatenThatDropAStep: [weighed('Green', 2), weighed('Green', 2)] }),
    );
    expect(theChoice).toEqual({
      choice: 'mercy',
      theCompanies: [{ theCompany: 0, thePrice: 1, whatBecomesOfIt: 'it joins him' }],
    });
  });

  test('Mercy: a beast he has no room to lead is not taken; a company of men needs no room', () => {
    expect(
      theVictorsChoiceARealmsAlignmentGivesAfterABattle(
        'Good',
        aVictory({ theSetting: 'mercy', theBeatenThatDropAStep: [weighed('Elite', 4, true)] }),
      ),
    ).toEqual({
      choice: 'mercy',
      theCompanies: [{ theCompany: 0, thePrice: 2, whatBecomesOfIt: 'he has no room to lead it' }],
    });
    expect(
      theVictorsChoiceARealmsAlignmentGivesAfterABattle(
        'Good',
        aVictory({
          theSetting: 'mercy',
          theBeatenThatDropAStep: [weighed('Elite', 4, true)],
          theRoomInHisBeastCommand: 1,
        }),
      ),
    ).toEqual({ choice: 'mercy', theCompanies: [{ theCompany: 0, thePrice: 2, whatBecomesOfIt: 'it joins him' }] });
  });

  test('Mercy: a realm that cannot pay takes none', () => {
    expect(
      theVictorsChoiceARealmsAlignmentGivesAfterABattle(
        'Good',
        aVictory({ theSetting: 'mercy', theBeatenThatDropAStep: [weighed('Veteran', 3)], theGoldOfHisRealm: 1 }),
      ),
    ).toEqual({
      choice: 'mercy',
      theCompanies: [{ theCompany: 0, thePrice: 2, whatBecomesOfIt: 'his realm cannot pay' }],
    });
  });

  test('Parole: 3g for each beaten company that drops a step', () => {
    expect(
      theVictorsChoiceARealmsAlignmentGivesAfterABattle(
        'Good',
        aVictory({
          theSetting: 'parole',
          theBeatenThatDropAStep: [weighed('Green', 2), weighed('Average', 3), weighed('Elite', 4, true)],
        }),
      ),
    ).toEqual({ choice: 'parole', theCompanies: 3, theGold: 9 });
  });

  test('Tend the Wounded: his best fallen company lives a step lower, and a Green one stays Green', () => {
    expect(
      theVictorsChoiceARealmsAlignmentGivesAfterABattle(
        'Good',
        aVictory({ theSetting: 'tend-the-wounded', hisFallen: [weighed('Average', 4), weighed('Veteran', 2)] }),
      ),
    ).toEqual({ choice: 'tend the wounded', theCompany: 1, itsQualityAfter: 'Average' });
    expect(
      theVictorsChoiceARealmsAlignmentGivesAfterABattle(
        'Good',
        aVictory({ theSetting: 'tend-the-wounded', hisFallen: [weighed('Green', 2)] }),
      ),
    ).toEqual({ choice: 'tend the wounded', theCompany: 0, itsQualityAfter: 'Green' });
  });

  test.for([undefined, null, '', 'surrender'])('a hero with no setting (%s) takes Parole (R-265)', (theSetting) => {
    expect(
      theVictorsChoiceARealmsAlignmentGivesAfterABattle(
        'Good',
        aVictory({ theSetting, theBeatenThatDropAStep: [weighed('Average', 3), weighed('Green', 2)] }),
      ),
    ).toEqual({ choice: 'parole', theCompanies: 2, theGold: 6 });
  });

  test('nothing to act on gives no choice', () => {
    for (const theSetting of ['mercy', 'parole', 'tend-the-wounded'])
      expect(theVictorsChoiceARealmsAlignmentGivesAfterABattle('Good', aVictory({ theSetting }))).toBeNull();
  });

  test.for(['Divine', 'Druidic', 'Neutral', 'Pagan', 'Evil', 'Undead', null, undefined])(
    'a realm of %s makes no choice',
    (theAlignment) => {
      expect(
        theVictorsChoiceARealmsAlignmentGivesAfterABattle(
          theAlignment,
          aVictory({
            theSetting: 'mercy',
            theBeatenThatDropAStep: [weighed('Average', 3)],
            hisFallen: [weighed('Average', 3)],
          }),
        ),
      ).toBeNull();
    },
  );
});

describe('rollUnitFates hands back each beaten company that drops a step', () => {
  /** A beaten force's fates on dice that kill none and fail every demotion roll: what it hands back. */
  function theDropsOf(force: ArmyInABattle[], more: Partial<UnitFateOptions> = {}) {
    const dropped: { unitName: string; itsQualityBefore: string; qualityNow: string }[] = [];
    rollUnitFates(force, {
      won: false,
      dieAt: () => 0,
      demoteAt: () => 1,
      promoteTo: () => 0,
      rng: () => 0.5,
      ...more,
      aBeatenCompanyDropsAStep: (theCompany: ArmyInABattle, itsQualityBefore: string) =>
        dropped.push({ unitName: theCompany.unitName, itsQualityBefore, qualityNow: theCompany.quality }),
    });
    return dropped;
  }

  test('a company that loses a tier, and a Green one that disbands', () => {
    expect(
      theDropsOf([
        { type: 'Men-at-Arms', quality: 'Veteran', race: 'Human', unitName: 'the Red Hand' },
        { type: 'Shieldwall Levies', quality: 'Green', race: 'Human', unitName: 'the Grey Levy' },
      ]),
    ).toEqual([
      { unitName: 'the Red Hand', itsQualityBefore: 'Veteran', qualityNow: 'Average' },
      { unitName: 'the Grey Levy', itsQualityBefore: 'Green', qualityNow: 'Green' },
    ]);
  });

  test("a company that can't drop a step isn't handed back: a skeleton, one behind a Shield Fort, one the knightly example holds", () => {
    expect(
      theDropsOf([
        { type: 'Men-at-Arms', quality: 'Veteran', race: 'Undead', unitName: 'the Bone Guard', _isSkeletal: true },
      ]),
    ).toEqual([]);
    expect(
      theDropsOf([{ type: 'Men-at-Arms', quality: 'Veteran', race: 'Dwarf', unitName: 'the Stone Wall' }], {
        shieldFort: true,
      }),
    ).toEqual([]);
    expect(
      theDropsOf([{ type: 'Men-at-Arms', quality: 'Veteran', race: 'Human', unitName: 'the Sworn Lances' }], {
        knightly: true,
      }),
    ).toEqual([]);
  });

  test('the winning side hands back none', () => {
    const dropped: unknown[] = [];
    rollUnitFates([{ type: 'Men-at-Arms', quality: 'Veteran', race: 'Human', unitName: 'the Red Hand' }], {
      won: true,
      dieAt: () => 0,
      promoteTo: () => 0,
      rng: () => 0.5,
      aBeatenCompanyDropsAStep: () => dropped.push(1),
    });
    expect(dropped).toEqual([]);
  });
});

describe("the battles' applier: the choice taken on the world", () => {
  /** A world whose realm 0 is Good and realm 1 Neutral (pinned: aWorld redraws them), realm 0's king the victor with
   *  two companies of his own and 20g in his realm, and realm 1's two beaten companies. */
  function aVictoryStaged(theSetting?: string, theVictorsRealm: 'Good' | 'Neutral' = 'Good') {
    const G = aWorld(SEED);
    const tc = theTurnsContext(G);
    const [r0, r1] = G.players;
    if (!r0 || !r1) throw new Error('the world has no realm 0 or 1');
    r0.alignment = theVictorsRealm;
    r1.alignment = 'Neutral';
    r0['gold'] = 20;
    const king = G.characters.find((c) => c.alive && c.isKing && c.player === 0);
    if (!king) throw new Error('the world has no king in realm 0');
    king.armies = [
      { type: 'Men-at-Arms', quality: 'Veteran', race: 'Human', unitName: 'the Red Hand' },
      { type: 'Shieldwall Levies', quality: 'Average', race: 'Human', unitName: 'the White Shields' },
    ];
    king.encounterPlan = { tactics: [], ...(theSetting === undefined ? {} : { victorsChoice: theSetting }) };
    const beaten: ArmyInABattle[] = [
      { type: 'Men-at-Arms', quality: 'Average', race: 'Human', unitName: 'the Iron Halberds' },
      { type: 'Shieldwall Levies', quality: 'Green', race: 'Human', unitName: 'the Mud Levy', _disbanded: true },
    ];
    const theDrops: ABeatenCompanyThatDroppedAStep[] = [
      { theCompany: beaten[0] as ArmyInABattle, itsQualityBefore: 'Veteran' },
      { theCompany: beaten[1] as ArmyInABattle, itsQualityBefore: 'Green' },
    ];
    const narrative: NarrativeLine[] = [];
    const theWords = () => narrative.map((l) => theWordsOf(l)).join('\n');
    const run = (hisSide = (king.armies ?? []) as ArmyInABattle[]) => {
      theVictorsChoiceAfterABattleHeWon(
        tc as unknown as Parameters<typeof theVictorsChoiceAfterABattleHeWon>[0],
        king as unknown as HeroInABattle,
        'the attacker',
        hisSide,
        theDrops,
        narrative,
      );
    };
    return { G, r0, king, beaten, narrative, theWords, run };
  }

  test('Mercy: the best beaten company joins the real hero at the step it dropped to, and his realm pays half its price', () => {
    const s = aVictoryStaged('mercy');
    s.run();
    expect(s.r0['gold'], 'Men-at-Arms cost 3g: half, rounded up, is 2g').toBe(18);
    expect(s.beaten[0]?._disbanded, 'it leaves the beaten host').toBe(true);
    expect(s.king.armies?.map((a) => [a.unitName, a.quality])).toEqual([
      ['the Red Hand', 'Veteran'],
      ['the White Shields', 'Average'],
      ['the Iron Halberds', 'Average'],
    ]);
    expect(s.king.armies?.[2], 'a fresh company, not the beaten one').not.toBe(s.beaten[0]);
    expect(s.narrative.map((l) => l.kind)).toEqual(["the victor's choice after the battle"]);
    expect(s.theWords()).toContain('the Iron Halberds');
  });

  test('Mercy: a realm that cannot pay takes none, and says so', () => {
    const s = aVictoryStaged('mercy');
    s.r0['gold'] = 1;
    s.run();
    expect(s.r0['gold']).toBe(1);
    expect(s.beaten[0]?._disbanded).toBeUndefined();
    expect(s.king.armies?.length).toBe(2);
    expect(s.narrative.map((l) => l.kind)).toEqual(["the victor's choice after the battle"]);
  });

  test('Parole: his realm earns 3g for each beaten company that dropped a step', () => {
    const s = aVictoryStaged('parole');
    s.run();
    expect(s.r0['gold']).toBe(26);
    expect(s.king.armies?.length).toBe(2);
    expect(s.theWords()).toContain('6g');
  });

  test('a hero with no setting takes Parole (R-265)', () => {
    const s = aVictoryStaged(undefined);
    s.run();
    expect(s.r0['gold']).toBe(26);
  });

  test('Tend the Wounded: his best fallen company lives, a step lower', () => {
    const s = aVictoryStaged('tend-the-wounded');
    const [redHand, whiteShields] = (s.king.armies ?? []) as ArmyInABattle[];
    if (!redHand || !whiteShields) throw new Error('staging');
    redHand._died = true;
    whiteShields._died = true;
    s.run();
    expect([redHand._died, redHand.quality], 'the Veteran company is the best: it lives, Average').toEqual([
      undefined,
      'Average',
    ]);
    expect(whiteShields._died, 'only one is saved').toBe(true);
    expect(s.r0['gold']).toBe(20);
    expect(s.theWords()).toContain('the Red Hand');
  });

  test('a victor of a Neutral realm makes no choice', () => {
    const s = aVictoryStaged('mercy', 'Neutral');
    s.run();
    expect([s.r0['gold'], s.king.armies?.length, s.narrative]).toEqual([20, 2, []]);
  });
});

describe('a battle between heroes won by a Good commander', () => {
  test("Parole counts the beaten companies that drop a step, and a skeleton, which can't, is left out", () => {
    const G = aWorld(SEED);
    const tc = theTurnsContext(G);
    G.relations['0-1'] = 'enemy';
    const [r0, r1] = G.players;
    if (!r0 || !r1) throw new Error('the world has no realm 0 or 1');
    r0.alignment = 'Good';
    r1.alignment = 'Neutral';
    r0['gold'] = 20;
    const [A, B] = [0, 1].map((pi) => G.characters.find((c) => c.alive && c.isKing && c.player === pi));
    if (!A || !B) throw new Error('the world has no king in realm 0 or 1');
    const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
    own(G, field, 1);
    own(G, from, 0);
    A.items = [];
    B.items = [];
    A.armies = companies('Men-at-Arms', 6, 'Elite');
    B.armies = [
      ...companies('Shieldwall Levies', 2, 'Average'),
      { type: 'Shieldwall Levies', quality: 'Average', unitName: 'the Bone Levy', _isSkeletal: true },
    ];
    A.encounterPlan = Object.assign(MELEE_AND_NO_DUEL(), { victorsChoice: 'parole' });
    B.encounterPlan = MELEE_AND_NO_DUEL();
    place(G, B, field);
    attackFrom(G, A, from, field);
    // the fates staged: no company dies, and every beaten company that can drop a step does
    const theRealFates = fates.rollUnitFates;
    vi.spyOn(fates, 'rollUnitFates').mockImplementation((force, o) =>
      theRealFates(
        force,
        o.won
          ? { ...o, dieAt: () => 0, promoteTo: () => 0 }
          : { ...o, dieAt: () => 0, demoteAt: () => 1, promoteTo: () => 0 },
      ),
    );
    const was = kcRng.use(() => 0.5);
    let won: boolean;
    let text: string;
    try {
      ({ won, text } = aBattleBetweenHeroes(tc, A, B, field));
    } finally {
      kcRng.use(was);
    }
    expect(won, 'the Good king wins (staging check)').toBe(true);
    expect(r0['gold'], 'two companies dropped a step: 6g; the skeleton held').toBe(26);
    expect(text).toMatch(/Parole/);
  });
});
