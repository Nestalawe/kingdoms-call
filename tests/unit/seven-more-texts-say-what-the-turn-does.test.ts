// Seven more texts say what the turn does (R-168): each text's figure or list is read from the code the turn runs, so
// a text and its rule can't drift apart again.
// - The riders that take a flank in forest and jungle: each unit the battle's runner lets take it (Stag Riders and the
//   Unicorn Herd), so the Stag Riders' words never call them the one cavalry that does.
// - The Flyers row: flyers fight at full strength up to the enemy's front, flank riders and flyers counted together,
//   never fewer than the battle's least cap (two), half beyond it; as the battle-lines chapter says.
// - Every garrison stands in the line as infantry, so each anchors it: the Town Watch isn't what anchors it.
// - Woodland Skirmish acts only on the unit the Wardens meet: a Warden with nobody opposite gains nothing.
// - Wild Calling: each beast answers on the even chance the order rolls, up to the caller's Druid room; a hero's
//   beasts only from a realm at war with the caller's (or a hero of no realm).
// - A successful Grand Heist trains Thief, and a failed one is a small chance, as the order's resolver does.
// - A hired hero's wage after a skill rise keeps his hire's alignment part and adds the skill premium.
//
// Level 1 (unit): the battle's runners and the wage's formula on plain values, the content's rows, the rulebooks (their
// text as jsdom reads it), the player page's race blurbs and the Grand Heist resolver's source read as text. Not
// lower: the figures are the runners' and the formula's, not a table's. No dice.
import '../lib/the-whole-engine.ts';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import {
  KC_A_HEROS_WAGE_IN_SERVICE,
  KC_THE_BATTLE_LINES_FACTORS_AND_LIMITS,
  KC_UNIT_CLASS,
  MASTERY_UNLOCKS,
} from '../../src/content/kingdoms-call-data.ts';
import { THE_CHANCE_IN_A_HUNDRED_EACH_BEAST_ANSWERS_A_WILD_CALLING } from '../../src/content/mastery-orders-their-keys-names-skills-and-levels.ts';
import { UNIT_ABILITIES } from '../../src/content/unit-abilities-their-names-numbers-and-words.ts';
import { battleRole } from '../../src/engine/battle/lines.ts';
import {
  aRiderTakesTheFlankOnRoughGround,
  THE_REGISTRY_OF_UNIT_ABILITIES,
} from '../../src/engine/rules/the-registry-of-content-effects.ts';
import {
  heroHireWage,
  theWageOfAHeroInService,
} from '../../src/engine/rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';

const ROOT = path.resolve(import.meta.dirname, '../..');
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');
/** The part of jsdom this test uses (jsdom ships no types, and @types/jsdom isn't installed). */
interface TheJsdomPackageAsThisTestUsesIt {
  JSDOM: new (html: string) => { window: { document: Document } };
}
// `as`: require() gives no type, and jsdom ships none; the type is the part of jsdom used here.
const { JSDOM } = createRequire(import.meta.url)('jsdom') as TheJsdomPackageAsThisTestUsesIt;
/** A piece of a rulebook as a reader reads it: its text, as jsdom's document gives it, the white space run together. */
const words = (html: string) =>
  new JSDOM(`<!doctype html><body>${html}`).window.document.body.textContent.replace(/\s+/g, ' ');
const THE_RULEBOOK = read('src/kingdoms-call-rules.html');
const THE_INTRO = read('src/kingdoms-call-rules-intro.html');
const THE_RACE_BLURBS = read('src/ui/player/briefing-and-submit.ts');
/** A unit's roster row in the comprehensive rulebook, or the unit kinds' row (Flyers), as words. */
const theRow = (name: string) => {
  const line = THE_RULEBOOK.split('\n').find((l) => l.includes(`<tr><td><strong>${name}</strong>`));
  if (line === undefined) throw new Error(`no row for ${name} in the rulebook`);
  return words(line);
};
const theBlurb = (unit: string) => {
  const blurb = Object.entries(UNIT_ABILITIES).find(([name]) => name === unit)?.[1];
  if (blurb === undefined) throw new Error(`no blurb for ${unit}`);
  return blurb;
};
const IN_WORDS: Readonly<Record<number, string>> = { 1: 'one', 2: 'two', 3: 'three', 4: 'four' };
const IN_WORDS_A_SHARE: Readonly<Record<number, string>> = { 0.5: 'half', 0.25: 'a quarter' };

describe('the riders that take a flank in forest and jungle', () => {
  const everyUnit = [...new Set(Object.values(KC_UNIT_CLASS).flat())];
  const theRiders = everyUnit.filter((unitType) =>
    ['forest', 'jungle'].every((ground) =>
      aRiderTakesTheFlankOnRoughGround({ theUnit: { unitType, role: 'cav' }, ground }),
    ),
  );
  test('the battle lets the Stag Riders and the Unicorn Herd take it', () => {
    expect([...theRiders].sort()).toEqual(['Stag Riders', 'Unicorn Herd']);
  });
  test.each([
    ["the Stag Riders' blurb", 'Stag Riders', () => theBlurb('Stag Riders')],
    ["the Stag Riders' roster row", 'Stag Riders', () => theRow('Stag Riders')],
    ["the Unicorn Herd's blurb", 'Unicorn Herd', () => theBlurb('Unicorn Herd')],
    ["the Unicorn Herd's roster row", 'Unicorn Herd', () => theRow('Unicorn Herd')],
  ])('%s names every other rider that takes it, and calls none the one cavalry', (_, unit, text) => {
    expect(text()).not.toMatch(/the one cavalry that takes a flank in forest/);
    expect(text()).not.toMatch(/the one cavalry, with/);
    const theOthers = theRiders.filter((rider) => rider !== unit);
    expect(theOthers.filter((rider) => !text().includes(rider))).toEqual([]);
  });
  test("the Elven race's blurb calls the Stag Riders no one cavalry", () => {
    const elven = THE_RACE_BLURBS.split('\n').find((l) => l.includes('**Elven:**')) ?? '';
    expect(elven).toContain('Stag Riders');
    expect(elven).not.toContain('the one cavalry');
  });
});

describe('the Flyers row', () => {
  const row = theRow('Flyers');
  const { theFewestFlyersTheCapAllows, aFlyerBeyondTheCap } = KC_THE_BATTLE_LINES_FACTORS_AND_LIMITS;
  test('flyers fight at full strength up to the enemy front, flank riders and flyers, never fewer than the cap', () => {
    expect(row).toContain(
      `full strength up to the number of the enemy's front, flank riders and flyers counted together (never fewer than ${IN_WORDS[theFewestFlyersTheCapAllows] ?? ''}), ${IN_WORDS_A_SHARE[aFlyerBeyondTheCap] ?? ''} beyond it`,
    );
    expect(row).not.toContain("the size of the enemy's line");
  });
});

describe('every garrison anchors the line', () => {
  test.each(KC_UNIT_CLASS.garrison)('the %s stands in the line as infantry (the role an anchor needs)', (type) => {
    expect(battleRole({ a: { type } }, 'plains')).toBe('foot');
  });
  test.each([
    ["the Human Garrison's blurb", () => theBlurb('Human Garrison')],
    ["the Human Garrison's roster row", () => theRow('Human Garrison')],
  ])('%s says every garrison anchors the line, not the Town Watch', (_, text) => {
    expect(text()).not.toContain('for anchoring the line');
    expect(text()).toContain('like every garrison, it anchors the line');
  });
});

describe('Woodland Skirmish', () => {
  test('acts only on the unit the Wardens meet', () => {
    expect(Object.keys(THE_REGISTRY_OF_UNIT_ABILITIES['woodland-skirmish'].strength)).toEqual([
      'what a unit does to the unit it meets',
    ]);
  });
  test.each([
    ["the Forest Wardens' blurb", () => theBlurb('Forest Wardens')],
    ["the Forest Wardens' roster row", () => theRow('Forest Wardens')],
  ])('%s gives nothing to a Warden with nobody opposite', (_, text) => {
    expect(text()).not.toContain('whatever they face');
    expect(text()).toContain('a Warden with nobody opposite gains nothing');
  });
});

describe('Wild Calling', () => {
  const resolver = read('src/engine/orders/realm-works-orders-consecration-muster-broker-the-wild-and-grand-design.ts')
    .split('export function resolveWildCallingOrder')[1]
    ?.split('\nexport function ')[0];
  test("the order rolls the named chance, and takes a hero's beasts only from a realm at war with the caller", () => {
    expect(THE_CHANCE_IN_A_HUNDRED_EACH_BEAST_ANSWERS_A_WILD_CALLING).toBe(50);
    expect(resolver).toContain('d100() <= THE_CHANCE_IN_A_HUNDRED_EACH_BEAST_ANSWERS_A_WILD_CALLING');
    expect(resolver).toContain('_wcSift(prov.neutralDefenders, null)');
    expect(resolver).toContain('if (o.player === c.player) return;');
    expect(resolver).toContain('if (o.player != null && !areEnemies(turnContext, c.player, o.player)) return;');
  });
  test("the Druid 9 line says whose beasts answer, on the order's chance, up to the caller's Druid room", () => {
    const line = MASTERY_UNLOCKS.druid[9];
    expect(line).toContain("each wild (Creature or Monster) unit in the province you stand in that doesn't serve you");
    expect(line).toContain("a hero's host only if he serves no realm or his realm is at war with yours");
    expect(line).toContain('an even chance');
    expect(line).toContain('as many as your Druid has room to lead');
    expect(line).not.toContain('a whole wild');
  });
});

describe('the Grand Heist trains Thief', () => {
  const resolver = read('src/engine/orders/espionage-orders-spy-steal-sabotage-grand-heist-assassinate-and-vanish.ts')
    .split('export function resolveGrandHeistOrder')[1]
    ?.split('\nexport function ')[0];
  test('its resolver trains Thief on a success and is a small chance on a failure', () => {
    expect(resolver).toContain("trySkillGain(turnContext, c, 'thief', SKILLGAIN_STD)");
    expect(resolver).toContain("trySkillGain(turnContext, c, 'thief', SKILLGAIN_COMMON)");
  });
  test("the rulebook's Thief experience names the greater raid (the Grand Heist, a perk it never names), won or failed", () => {
    const thief = words(THE_RULEBOOK.split('\n').find((l) => l.includes('<li><strong>Thief</strong> —')) ?? '');
    expect(thief).toContain("Thief — a Steal or a master thief's greater raid,");
    expect(thief).toContain('a Steal or a greater raid that fails (small)');
  });
});

describe("a hired hero's wage after a skill rise", () => {
  const aHeroOf = (levels: number) => ({ skills: { melee: levels } });
  const hired = heroHireWage('Good', 'Good', false, aHeroOf(16)) ?? 0;
  const theAlignmentPart = heroHireWage('Good', 'Good', false, aHeroOf(0)) ?? 0;
  const atSixteen = theWageOfAHeroInService(theAlignmentPart, aHeroOf(16));
  const atSeventeen = theWageOfAHeroInService(theAlignmentPart, aHeroOf(17));
  const theTables = Math.ceil(16 / 4);
  test('keeps his alignment part and adds the skill premium', () => {
    expect([hired, atSixteen, atSeventeen, theTables]).toEqual([5, 5, 6, 4]);
  });
  test('the rulebook says so, with the figures the formula gives', () => {
    const text = words(THE_RULEBOOK);
    expect(text).not.toContain('their wage follows the skill formula above');
    expect(text).toContain(
      `a hero hired at ${String(hired)}g with 16 skill levels still pays ${String(atSixteen)}g at 16 levels, not the table's ${String(theTables)}g, and ${String(atSeventeen)}g at 17`,
    );
    expect(text).toContain("a hired hero's keeps the alignment part of his hire price and adds the skill premium");
  });
  test('the introduction gives the sum the turn gives: the alignment part, plus the table less its first gold', () => {
    const { theGoldTheSkillPremiumTakesOff } = KC_A_HEROS_WAGE_IN_SERVICE;
    expect(words(THE_INTRO)).toContain(
      `a hired hero pays the alignment part of his hire price plus the table's figure less ${IN_WORDS[theGoldTheSkillPremiumTakesOff] ?? ''} gold (hired at ${String(hired)}g with 16 levels, he pays ${String(theAlignmentPart)} + ${String(theTables)} − ${String(theGoldTheSkillPremiumTakesOff)} = ${String(atSixteen)}g)`,
    );
  });
});
