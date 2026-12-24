// The bots' valuation of each alignment ability has one entry for each of the 107 (BOT-V5): the table in
// src/engine/bots/the-bots-valuation-of-each-alignment-ability-keyed-by-the-ability.ts holds every row of
// ALIGNMENT_ABILITIES and no other, in the rows' order. The compiler refuses a missing key too (`satisfies
// Record<AlignmentAbilitySlug, …>`); this test also turns red when a key is left out or added. Each entry asked of a
// rule's runner names the registry's own runner for that ability, and the table holds what today's bots do: 25 asked of
// a runner (each creed's zeal by its average, R-506, among them), 26 chosen by a pass of the plan, 49 with nothing to
// choose, 7 not valued yet.
//
// Level 1 (unit): the table and the registry read directly. Not lower: a static test reads the text, not which
// function an entry holds.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY } from '../../src/engine/bots/the-bots-valuation-of-each-alignment-ability-keyed-by-the-ability.ts';
import {
  doesARealmsAlignmentShieldItsHeroesFromCharm,
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsAllysGroundBy,
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy,
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsConsecratedGroundBy,
  theFactorARealmsAlignmentSmitesItsFoeBy,
  theFactorARealmsAlignmentStrengthensItsHostInAJustWarBy,
  theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy,
  theStrengthsARealmsAlignmentGivesASidesWholeForce,
  whatARealmsAlignmentClaimsForEachFoeDestroyed,
  theReturnARealmsAlignmentGivesItsFallen,
  theLevelsARealmsAlignmentRaisesAHerosSkillBy,
  theShareOfAMercenaryBandsPriceARealmsAlignmentPays,
  theChanceOfZealOfASide,
} from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';

const TABLE = THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY;

describe("the bots' valuation of each alignment ability", () => {
  test('one entry for each of the 107 rows, and no other, in the rows order', () => {
    const theRows = Object.keys(ALIGNMENT_ABILITIES);
    expect(theRows.length, 'the rows').toBe(107);
    expect(Object.keys(TABLE), `the table's keys: ${Object.keys(TABLE).join(', ')}`).toEqual(theRows);
  });

  test("each entry asked of a rule's runner names the registry's runner for its ability", () => {
    const theRunners: Record<string, unknown> = {
      'savage-fury': theStrengthsARealmsAlignmentGivesASidesWholeForce,
      'home-of-the-wild': theStrengthsARealmsAlignmentGivesASidesWholeForce,
      'the-beasts-are-yours': theStrengthsARealmsAlignmentGivesASidesWholeForce,
      'favour-of-the-old-gods': theStrengthsARealmsAlignmentGivesASidesWholeForce,
      'ground-of-the-old-gods': theStrengthsARealmsAlignmentGivesASidesWholeForce,
      'the-dead-fear-nothing': theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy,
      'shield-of-the-realm': theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy,
      'holy-defence': theFactorARealmsAlignmentStrengthensItsDefenceOfItsConsecratedGroundBy,
      'smite-the-unholy': theFactorARealmsAlignmentSmitesItsFoeBy,
      'a-divine-realms-hosts-on-crusade': theFactorARealmsAlignmentSmitesItsFoeBy,
      'neutral-alignment-skill': theLevelsARealmsAlignmentRaisesAHerosSkillBy,
      guilds: theLevelsARealmsAlignmentRaisesAHerosSkillBy,
      'the-league-hires-best': theShareOfAMercenaryBandsPriceARealmsAlignmentPays,
      'divine-grace': theReturnARealmsAlignmentGivesItsFallen,
      'a-pagan-victors-blood-harvest': whatARealmsAlignmentClaimsForEachFoeDestroyed,
      'loyal-hearts': doesARealmsAlignmentShieldItsHeroesFromCharm,
      'a-good-realm-and-its-ally-fight-harder-defending-each-others-land':
        theFactorARealmsAlignmentStrengthensItsDefenceOfItsAllysGroundBy,
      'a-good-realm-fights-a-just-war-against-the-realm-that-declared-it':
        theFactorARealmsAlignmentStrengthensItsHostInAJustWarBy,
      'zeal-of-a-divine-realm': theChanceOfZealOfASide,
      'zeal-of-a-good-realm': theChanceOfZealOfASide,
      'zeal-of-a-druidic-realm': theChanceOfZealOfASide,
      'zeal-of-a-neutral-realm': theChanceOfZealOfASide,
      'zeal-of-a-pagan-realm': theChanceOfZealOfASide,
      'zeal-of-an-evil-realm': theChanceOfZealOfASide,
      'zeal-of-an-undead-realm': theChanceOfZealOfASide,
    };
    const asked = Object.entries(TABLE).flatMap(([slug, entry]) =>
      'theRunner' in entry ? [{ slug, theRunner: entry.theRunner }] : [],
    );
    expect(asked.map(({ slug }) => slug).sort(), 'the abilities asked of a runner').toEqual(
      Object.keys(theRunners).sort(),
    );
    for (const { slug, theRunner } of asked) expect(theRunner, `${slug}'s runner`).toBe(theRunners[slug]);
  });

  test('the count of each kind, as the bots value them today', () => {
    const theCounts: Record<string, number> = {};
    for (const entry of Object.values(TABLE)) theCounts[entry.how] = (theCounts[entry.how] ?? 0) + 1;
    expect(theCounts).toEqual({
      "asked of the rule's runner, weighed by its kind": 25,
      'chosen by a pass of the plan': 26,
      'nothing to choose': 49,
      'not valued yet': 7,
    });
  });
});
