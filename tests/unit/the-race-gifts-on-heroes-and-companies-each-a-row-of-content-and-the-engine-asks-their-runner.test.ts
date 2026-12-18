// The race gifts on heroes and companies (B-06af): each gift is a row of content (src/content/the-race-gifts-their-
// keys-races-and-numbers.ts) and the engine asks the race gifts' runners (src/engine/rules/the-registry-of-the-race-
// gifts.ts):
// - the runners give, for every pair of a realm's race and a hero's or a company's race (the four peoples, the wild's,
//   none) and every ground, what the engine's own tests gave before B-06af: every gift of these stages is set aside
//   (R-431), so each runner gives what a realm with no gift is given, and each effect, called directly, its old answer;
// - Mithril Armour is set aside (R-431): its effect still names a Dwarven hero, but the runner and mithrilQualifies
//   suit no hero; the gift set aside is named for a Dwarven hero of a Dwarven realm alone (the cause the turn's start
//   tells when it withdraws a suit);
// - Iron constitution is set aside (R-431): its effect still gives an Orcish hero 18 at the start and bands 5 higher,
//   but the runner gives no hero either, so every hero starts at 15 on any hero's bands; the gift set aside is named
//   for an Orcish hero of an Orcish realm alone (the cause the save's upgrade notes);
// - Drillmasters are set aside (R-431): their effect still gives a Human company ×2, but the runner and humanXPMult
//   give every company ×1;
// - Quick learners are set aside (R-431): their effect still gives a Human hero ×1.5, but the runner gives every hero
//   ×1 and calls none a quick learner;
// - Homeward Flight is set aside (R-431): its effect still gives an Elven company 30 in desert or mountain, 60 in forest
//   or jungle and 45 elsewhere, but the runner gives no realm's company a flight home;
// - the functions that ask them give the old figures: humanXPMult, maxHpIsOrc, hpStartOf, hpGainBand on each side of
//   each band, mithrilQualifies (a fallen hero, a wanderer, a realm missing), and the practice's quick learners' share;
// - recordBattleGraves: an Elven realm's fallen Elven company leaves its grave on every ground, and no die is drawn
//   for it, nor for another race's company, another realm's, a realm of none, a company raised for the turn or one
//   already fled (and a Wild Hunt's beast leaves no grave at all, R-254). The Homeward Song's own chance is in
//   the-discovery-effects-no-matrix-game-meets-keep-their-values.
// Level 1 (unit): pure functions called directly on the engine's modules, with no turn played; only recordBattleGraves
// draws a die, and it is fed. Each figure is the one the file gave before B-06af (the old tests, inline). The races are
// written out here, as the old code wrote them: the test holds the rows to them.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  doesAGiftOfHisRealmsRaceQuickenAHerosLearning,
  doesAGiftOfHisRealmsRaceSuitAHeroInMithril,
  theFactorTheGiftsOfHisRealmsRaceQuickenAHerosLearningBy,
  theFactorTheGiftsOfItsRealmsRaceQuickenACompanysDrillBy,
  theFlightHomeTheGiftsOfItsRealmsRaceGiveAFallenCompany,
  theHitPointsTheGiftsOfHisRealmsRaceGiveAHero,
  theNameOfTheGiftSetAsideThatWouldSetAHerosHitPoints,
  theNameOfTheGiftSetAsideThatWouldSuitAHeroInMithril,
} from '../../src/engine/rules/the-registry-of-the-race-gifts.ts';
import {
  A_RACES_GIFT_GIVES_A_FALLEN_COMPANY_ITS_CHANCE_TO_FLEE_HOME,
  A_RACES_GIFT_QUICKENS_A_COMPANYS_DRILL,
  A_RACES_GIFT_QUICKENS_A_HEROS_LEARNING,
  A_RACES_GIFT_SETS_A_HEROS_HIT_POINTS,
  A_RACES_GIFT_SUITS_A_HERO_OF_ITS_REALM_IN_MITHRIL,
} from '../../src/engine/rules/race-gifts/the-race-gifts-on-heroes-and-companies.ts';
import { humanXPMult } from '../../src/engine/units/drill-and-spoils.ts';
import { hpGainBand, hpStartOf, maxHpIsOrc } from '../../src/engine/heroes/skills-and-hp.ts';
import { mithrilQualifies } from '../../src/engine/personal-combat/helpers.ts';
import { recordBattleGraves } from '../../src/engine/graves.ts';
import { theShareAQuickLearnerPractisesAt } from '../../src/engine/rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
import type { ElvenEscape } from '../../src/engine/turn/context.ts';
import type { Army } from '../../src/schemas/saved-game-state.ts';
import { plannedDice, withTheDice } from '../lib/hand-made-battle-lines.ts';

const RACES = ['Human', 'Elven', 'Dwarven', 'Orcish', 'Primal:Wolf', '', null, undefined] as const;
const TERRAINS = ['desert', 'mountain', 'forest', 'jungle', 'plain', 'hills', 'sea', null, undefined] as const;
/** A race as the message names it. */
const named = (race: string | null | undefined) => (race === '' ? "''" : String(race));
/** The old chance an Elven company flees home from the ground it fell on (elvenEscapeChance, before B-06af). */
const theOldChanceToFleeHome = (terrain: string | null | undefined) =>
  terrain === 'desert' || terrain === 'mountain' ? 30 : terrain === 'forest' || terrain === 'jungle' ? 60 : 45;

describe("the runners give what the engine's own tests gave", () => {
  test("Quick learners' effect: a Human hero learns at ×1.5, and the practice's share is the row's", () => {
    for (const hero of RACES)
      expect(
        A_RACES_GIFT_QUICKENS_A_HEROS_LEARNING['quick-learners']({ theHerosRace: hero }),
        `a ${named(hero)} hero`,
      ).toBe(hero === 'Human' ? 1.5 : null);
    expect([theShareAQuickLearnerPractisesAt(true), theShareAQuickLearnerPractisesAt(false)]).toEqual([1.5, 1]);
  });

  test('Quick learners are set aside (R-431): the runner quickens no hero of any realm', () => {
    for (const realm of RACES)
      for (const hero of RACES) {
        const what = `a ${named(hero)} hero of a ${named(realm)} realm`;
        expect(theFactorTheGiftsOfHisRealmsRaceQuickenAHerosLearningBy(realm, { theHerosRace: hero }), what).toBe(1);
        expect(doesAGiftOfHisRealmsRaceQuickenAHerosLearning(realm, { theHerosRace: hero }), what).toBe(false);
      }
    expect([theShareAQuickLearnerPractisesAt(true), theShareAQuickLearnerPractisesAt(false)]).toEqual([1.5, 1]);
  });

  test("Drillmasters' effect: a Human company drills at ×2", () => {
    for (const company of RACES)
      expect(
        A_RACES_GIFT_QUICKENS_A_COMPANYS_DRILL.drillmasters({ theCompanysRace: company }),
        `a ${named(company)} company`,
      ).toBe(company === 'Human' ? 2 : null);
  });

  test('Drillmasters are set aside (R-431): every company drills at ×1, in the runner and in humanXPMult', () => {
    for (const realm of RACES)
      for (const company of RACES) {
        const was = 1;
        const what = `a ${named(company)} company of a ${named(realm)} realm`;
        expect(theFactorTheGiftsOfItsRealmsRaceQuickenACompanysDrillBy(realm, { theCompanysRace: company }), what).toBe(
          was,
        );
        const theRace = company ?? undefined;
        const players = [{ race: 'Elven' }, { race: realm }];
        expect(humanXPMult({ race: theRace }, 1, { players }), what).toBe(was);
        expect(humanXPMult({ race: theRace }, null, { players }), `${what}, with no owner`).toBe(1);
        expect(humanXPMult({ race: theRace }, 2, { players }), `${what}, his realm missing`).toBe(1);
      }
    expect(humanXPMult(null, 0, { players: [{ race: 'Human' }] }), 'no company').toBe(1);
  });

  test("Iron constitution's effect: an Orcish hero starts at 18, each band of his hardening 5 higher", () => {
    for (const hero of RACES)
      expect(
        A_RACES_GIFT_SETS_A_HEROS_HIT_POINTS['iron-constitution']({ theHerosRace: hero }),
        `a ${named(hero)} hero`,
      ).toEqual(hero === 'Orcish' ? { theHitPointsAtTheStart: 18, theShiftOfTheHardeningsBands: 5 } : null);
  });

  test('Iron constitution is set aside (R-431): every hero of every realm starts at 15, on any hero’s bands, and the gift set aside is named for an Orcish hero of an Orcish realm alone', () => {
    for (const realm of RACES)
      for (const hero of RACES) {
        const what = `a ${named(hero)} hero of a ${named(realm)} realm`;
        expect(theHitPointsTheGiftsOfHisRealmsRaceGiveAHero(realm, { theHerosRace: hero }), what).toBeNull();
        expect(theNameOfTheGiftSetAsideThatWouldSetAHerosHitPoints(realm, { theHerosRace: hero }), what).toBe(
          hero === 'Orcish' && realm === 'Orcish' ? 'Iron constitution' : null,
        );
        const players = [{ race: 'Human' }, { race: realm ?? undefined }];
        const him = { race: hero ?? undefined, player: 1 };
        expect(maxHpIsOrc(him, players), what).toBe(false);
        expect(hpStartOf(him, players), what).toBe(15);
        // any hero's curve: 1–3 under 40, 1–2 under 50, then 1, on the earned base
        for (const hpEarned of [0, 21, 22, 24, 25, 26, 27, 31, 32, 34, 35, 36, 37, 40]) {
          const base = 15 + hpEarned;
          const before = base < 40 ? { lo: 1, hi: 3 } : base < 50 ? { lo: 1, hi: 2 } : { lo: 1, hi: 1 };
          expect(hpGainBand({ ...him, hpEarned }, players), `${what}, ${String(hpEarned)} earned`).toEqual(before);
        }
      }
    expect(maxHpIsOrc({ race: 'Orcish', player: null }, [{ race: 'Orcish' }]), 'a wanderer').toBe(false);
    expect(hpStartOf({ race: 'Orcish', player: null }, [{ race: 'Orcish' }]), 'a wanderer').toBe(15);
    expect(hpStartOf(null, [{ race: 'Orcish' }]), 'no hero').toBe(15);
  });

  test("Mithril Armour's effect: a Dwarven hero", () => {
    for (const hero of RACES)
      expect(
        A_RACES_GIFT_SUITS_A_HERO_OF_ITS_REALM_IN_MITHRIL['mithril-armour']({ theHerosRace: hero }),
        `a ${named(hero)} hero`,
      ).toBe(hero === 'Dwarven');
  });

  test('Mithril Armour is set aside (R-431): no hero of any realm is suited, in the runner and in mithrilQualifies, and the gift set aside is named for a Dwarven hero of a Dwarven realm alone', () => {
    for (const realm of RACES)
      for (const hero of RACES) {
        const was = false;
        const what = `a ${named(hero)} hero of a ${named(realm)} realm`;
        expect(doesAGiftOfHisRealmsRaceSuitAHeroInMithril(realm, { theHerosRace: hero }), what).toBe(was);
        expect(theNameOfTheGiftSetAsideThatWouldSuitAHeroInMithril(realm, { theHerosRace: hero }), what).toBe(
          hero === 'Dwarven' && realm === 'Dwarven' ? 'Mithril Armour' : null,
        );
        const players = [{ race: 'Human' }, { race: realm ?? undefined }];
        const him = { race: hero ?? undefined, player: 1 };
        expect(mithrilQualifies(him, { players }), what).toBe(was);
        expect(mithrilQualifies({ ...him, alive: false }, { players }), `${what}, fallen`).toBe(false);
        expect(mithrilQualifies({ ...him, player: null }, { players }), `${what}, wandering`).toBe(false);
        expect(mithrilQualifies({ ...him, player: 2 }, { players }), `${what}, his realm missing`).toBe(false);
      }
  });

  test("Homeward Flight's effect: an Elven company, at its ground's chance", () => {
    for (const company of RACES)
      for (const terrain of TERRAINS)
        expect(
          A_RACES_GIFT_GIVES_A_FALLEN_COMPANY_ITS_CHANCE_TO_FLEE_HOME['homeward-flight']({
            theCompanysRace: company,
            theTerrain: terrain,
          }),
          `a ${named(company)} company, fallen on ${String(terrain)}`,
        ).toBe(company === 'Elven' ? theOldChanceToFleeHome(terrain) : null);
  });

  test('Homeward Flight is set aside (R-431): the runner gives no company of any realm a flight home', () => {
    for (const realm of RACES)
      for (const company of RACES)
        for (const terrain of TERRAINS)
          expect(
            theFlightHomeTheGiftsOfItsRealmsRaceGiveAFallenCompany(realm, {
              theCompanysRace: company,
              theTerrain: terrain,
            }),
            `a ${named(company)} company of a ${named(realm)} realm, fallen on ${String(terrain)}`,
          ).toBeNull();
  });
});

describe('recordBattleGraves: Homeward Flight set aside (R-431), no die is drawn', () => {
  /** The graves and the flights home a battle leaves for one fallen `company`, on `terrain`, of the realm at `owner`
   *  (the realms: a Human one, then one of `realm`), its dice `dice`. */
  const theFallOf = (
    company: Partial<Army> & { _temporary?: boolean; _elvenEscaped?: boolean },
    terrain: string,
    realm: string,
    owner: number | null,
    dice: readonly number[],
  ) => {
    const queue: ElvenEscape[] = [];
    const prov: { terrain: string; battleGraves?: Army[] } = { terrain };
    const fallen = { type: 'Wood Elf Archers', quality: 'Veteran', race: 'Elven', unitName: 'the Ashgrove Bows' };
    withTheDice(plannedDice(dice), () => {
      recordBattleGraves(
        { G: { players: [{ race: 'Human' }, { race: realm }] }, _elvenEscapeQueue: queue },
        prov,
        [{ ...fallen, ...company }],
        owner,
      );
    });
    return {
      graves: (prov.battleGraves ?? []).map((g) => `${g.race} ${g.type}`),
      home: queue.map((e) => `${String(e.player)}: ${e.unit.race} ${e.unit.type}`),
    };
  };
  const STAYED = { graves: ['Elven Wood Elf Archers'], home: [] };

  test.for(['desert', 'mountain', 'forest', 'jungle', 'plain', 'hills'] as const)(
    "an Elven realm's Elven company fallen on %s leaves its grave, with no die drawn",
    (terrain) => {
      expect(theFallOf({}, terrain, 'Elven', 1, [])).toEqual(STAYED);
    },
  );

  test("no die is drawn for another race's company, another realm's, a realm of none, a company raised for the turn or one already fled", () => {
    const stayed = (race: string) => ({ graves: [`${race} Wood Elf Archers`], home: [] });
    expect(theFallOf({ race: 'Human' }, 'forest', 'Elven', 1, []), 'a Human company of an Elven realm').toEqual(
      stayed('Human'),
    );
    expect(theFallOf({}, 'forest', 'Human', 1, []), 'an Elven company of a Human realm').toEqual(stayed('Elven'));
    expect(theFallOf({}, 'forest', 'Elven', null, []), 'an Elven company of no realm').toEqual(stayed('Elven'));
    expect(theFallOf({ _temporary: true }, 'forest', 'Elven', 1, []), 'raised for the turn').toEqual(stayed('Elven'));
    expect(theFallOf({ _elvenEscaped: true }, 'forest', 'Elven', 1, []), 'already fled').toEqual(stayed('Elven'));
    // a Wild Hunt's beast slips back into the wild: no grave either (R-254)
    expect(theFallOf({ _wildHuntUntilTurn: 9 }, 'forest', 'Elven', 1, []), 'of the Wild Hunt').toEqual({
      graves: [],
      home: [],
    });
  });
});
