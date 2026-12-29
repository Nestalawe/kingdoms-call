// The rulebook and the creed texts say what the engine does, by the maintainers' answers of 22 November (#711)
// and 24 November (#756).
// Each case is one answer: a figure the words give is read from the engine or the content, so a book or a creed text
// that differs from the game is red.
//
// The creed texts are the alignment's summary in the turn report (src/ui/player/report.ts) and its box on the join
// screen (src/ui/player/briefing-and-submit.ts); both are string literals, read from their source.
//
// Level 0 (static): the rulebook as built (site/), its tags stripped and its white space made single, the creed texts
// from their source files, and the engine's rules on plain values (they import only the content). Nothing runs. The
// claims are words, so no lower level holds them.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_ECONOMYS_RULES } from '../../src/content/the-economys-rules-their-keys-names-and-numbers.ts';
import { RACE_GIFTS, THE_RACE_GIFTS_IN_PLAY } from '../../src/content/the-race-gifts-their-keys-races-and-numbers.ts';
import {
  ALL_MAGIC_ITEMS_P,
  KC_A_BEATEN_GUARDS_SURVIVORS_CHANCES,
  KC_THE_SHARE_OF_HIS_TITLE_MERIT_A_FALLEN_HERO_KEEPS,
  KC_UNIT_BASE_STR,
  LEGENDARY_ITEMS_P,
  MASTERY_UNLOCKS,
} from '../../src/content/kingdoms-call-data.ts';
import { MINOR_TITLES } from '../../src/content/the-minor-titles-their-keys-names-perks-requirements-and-how-each-holder-is-found.ts';
import {
  EACH_HOMES_RING_AND_THE_SEAS_FILL,
  THE_CAPITALS,
  THE_SEA_SHARE_THE_GM_PICKS,
  THE_SEAS_BY_KIND,
} from '../../src/content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import {
  ALIGNMENTS_P,
  heroHireWage,
} from '../../src/engine/rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';
import { THE_FIGURES_OF_A_SPYS_SUCCESS } from '../../src/content/the-sight-rules-numbers-an-armys-size-band-spotting-an-enemy-in-an-owned-province-and-a-spys-success.ts';
import {
  doesACapitalOfTheAlignmentOpenBesideCreatures,
  doesACapitalOfTheAlignmentOpenBesideMonsters,
  doesACapitalOfTheAlignmentOpenBesideTheRitualStones,
} from '../../src/engine/rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';
import {
  A_RACES_GIFT_GIVES_A_COMPANY_THE_SPOILS_OF_A_BATTLE_WON_ATTACKING,
  A_RACES_GIFT_STRENGTHENS_A_COMPANY_OF_ITS_REALM,
} from '../../src/engine/rules/race-gifts/the-race-gifts-in-a-battle.ts';
import {
  A_RACES_GIFT_GIVES_A_FALLEN_COMPANY_ITS_CHANCE_TO_FLEE_HOME,
  A_RACES_GIFT_QUICKENS_A_COMPANYS_DRILL,
  A_RACES_GIFT_QUICKENS_A_HEROS_LEARNING,
  A_RACES_GIFT_SETS_A_HEROS_HIT_POINTS,
  A_RACES_GIFT_SUITS_A_HERO_OF_ITS_REALM_IN_MITHRIL,
} from '../../src/engine/rules/race-gifts/the-race-gifts-on-heroes-and-companies.ts';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { readPage } from '../lib/boot.ts';

const stripTags = (s: string) => {
  let t = s;
  for (;;) {
    const u = t.replace(/<[^>]*>/g, '');
    if (u === t) return u;
    t = u;
  }
};
const INTRO = stripTags(readPage('kingdoms-call-rules-intro.html')).replace(/\s+/g, ' ');
const FULL = stripTags(readPage('kingdoms-call-rules.html')).replace(/\s+/g, ' ');
const source = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');
/** One alignment's creed text, from the line of its source file that starts with the alignment's key. */
function theCreedText(file: string, alignment: string): string {
  const lines = source(file).split('\n');
  const at = lines.findIndex((line) => line.trimStart().startsWith(`${alignment}:`));
  if (at < 0) throw new Error(`no ${alignment} creed text in ${file}`);
  // a long literal sits on the line after its key
  const own = lines[at]?.trim() ?? '';
  return own.length > `${alignment}:`.length ? own : (lines[at + 1] ?? '');
}
/** The home band of lairs, from the grading's code: its Weak and Moderate shares, and Powerful the rest. */
function theHomeBand(): string {
  const grading = source('src/engine/chances-and-lair-grades.ts');
  const share = (grade: string) => {
    const found = new RegExp(
      `const k${grade} = Math\\.min\\(n${grade}, Math\\.round\\(near\\.length \\* (0\\.\\d+)\\)\\);`,
    ).exec(grading);
    if (!found) throw new Error(`no home band share for ${grade}`);
    return Math.round(Number(found[1]) * 100);
  };
  const weak = share('W');
  const moderate = share('M');
  return `${String(weak)}% Weak, ${String(moderate)}% Moderate and ${String(100 - weak - moderate)}% Powerful`;
}
const THE_REPORT = 'src/ui/player/report.ts';
const THE_JOIN_SCREEN = 'src/ui/player/briefing-and-submit.ts';

test('answer 88: the Neutral court asks 2g or 3g by alignment, plus the skill premium every realm pays', () => {
  const wages = ALIGNMENTS_P.map((alignment) => heroHireWage('Neutral', alignment)).filter(
    (wage): wage is number => wage !== null,
  );
  const least = String(Math.min(...wages));
  const most = String(Math.max(...wages));
  expect([least, most]).toEqual(['2', '3']);
  // the creeds within one step of Neutral ask the least
  expect(ALIGNMENTS_P.filter((alignment) => String(heroHireWage('Neutral', alignment)) === least)).toEqual([
    'Druidic',
    'Neutral',
    'Pagan',
  ]);
  expect(FULL).toContain(
    `Cheapest court: every wandering hero asks ${least}g or ${most}g a turn for his alignment (${least}g for a Druidic, Neutral or Pagan hero, ${most}g for the rest), plus the usual skill premium.`,
  );
  expect(FULL).not.toContain('costs at most 3g/turn');
  const report = theCreedText(THE_REPORT, 'Neutral');
  expect(report).toContain(
    `EVERY wandering hero asks you only ${least}g or ${most}g a turn for his alignment — the cheapest court in the world — plus the skill premium every realm pays for a hero who has grown`,
  );
  expect(report).not.toContain('at most 3g/turn');
  expect(theCreedText(THE_JOIN_SCREEN, 'Neutral')).toContain(
    `the cheapest heroes in the world (${least}–${most}g whatever their alignment, plus the premium any realm pays for a skilled hero)`,
  );
});

test("answer 89: the sea's share is the GM's, 35% by default, and a home borders more seas in a wetter world", () => {
  const { theLeast, theMost, theDefault } = THE_SEA_SHARE_THE_GM_PICKS;
  const { belowBoth, fromTheLowerCut, fromTheHigherCut } = EACH_HOMES_RING_AND_THE_SEAS_FILL.theMostSeaAHomeBorders;
  expect([theLeast, theMost, theDefault, belowBoth]).toEqual([20, 80, 35, 2]);
  expect(FULL).toContain(
    `The GM sets how much of the map is sea when the game is made, from ${String(theLeast)}% to ${String(theMost)}% (${String(theDefault)}% unless the GM chooses otherwise)`,
  );
  expect(FULL).not.toContain('Roughly 40% of it is sea');
  expect(FULL).toContain(
    `No home borders more than two sea provinces (three in a world of ${String(fromTheLowerCut.theSeaShareFrom)}% sea or more, four from ${String(fromTheHigherCut.theSeaShareFrom)}%)`,
  );
  expect([fromTheLowerCut.theSeas, fromTheHigherCut.theSeas]).toEqual([3, 4]);
});

test('answer 90: the Spymaster counts four acts, each only when it finds its mark', () => {
  // the functions that add to the Spymaster's merit, read from the espionage orders' source
  const orders = source('src/engine/orders/espionage-orders-spy-steal-sabotage-grand-heist-assassinate-and-vanish.ts');
  const counted = new Set<string>();
  let inside = '';
  const theMerit = 'TM(c).spyActions = (TM(c).spyActions || 0) + 1;';
  let found = 0;
  for (const line of orders.split('\n')) {
    const fn = /^export function (\w+)/.exec(line);
    if (fn?.[1]) inside = fn[1];
    if (line.includes(theMerit)) {
      counted.add(inside);
      found++;
    }
  }
  expect([...counted].sort()).toEqual(['resolveAssassinateOrder', 'resolveSabotageOrder', 'resolveSpyOrder']);
  expect(found).toBe(4);
  expect(FULL).toContain(
    'one point per successful act of espionage — a province spied out, a rival character read, a sabotage worked, or an assassination that finds its mark. A failed attempt earns nothing, and so does a theft or a heist.',
  );
  expect(FULL).not.toContain('or any other covert act that finds its mark');
});

test("answer 91: the Loremaster counts the character's own discoveries, a stolen one included", () => {
  // a Research adds one to the researcher's own merit, and a theft adds the content's figure to the thief's
  expect(source('src/engine/orders/research-and-practice-orders-discoveries-skill-drills-and-rest.ts')).toContain(
    'TM(c).discoveries += 1;',
  );
  expect(source('src/engine/espionage/what-a-spy-learns.ts')).toContain(
    'TM(c).discoveries += figures.theTitleMeritsDiscoveriesACopiedOneAdds;',
  );
  expect(THE_FIGURES_OF_A_SPYS_SUCCESS.theTitleMeritsDiscoveriesACopiedOneAdds).toBe(1);
  expect(FULL).toContain(
    'Highest Sage skill, plus one point per discovery the character makes himself, one he steals from a rival included.',
  );
  expect(FULL).not.toContain('per Sage discovery your realm has made');
});

test("answer 92, since B-09d: a Divine realm's Rest heals as any realm's, and neither the report's creed text nor the join screen's box says otherwise", () => {
  const report = theCreedText(THE_REPORT, 'Divine');
  expect(report).not.toContain('half as much again');
  expect(report).not.toContain('twice as much HP');
  const join = theCreedText(THE_JOIN_SCREEN, 'Divine');
  expect(join).not.toContain('half as much again');
  expect(join).not.toContain('twice as fast');
});

test('answer 94 (R-196): Garreth is sure of the skill of the creed he was first dealt, before he is made Neutral', () => {
  const making = source(
    'src/engine/world/the-worlds-making/s16-every-neutral-province-of-a-people-gets-its-guard-hero-and-garreth-his-province.ts',
  );
  const theSureSkill = making.indexOf('theSkillAWandererOfTheAlignmentIsSureOf(wAlign)');
  const hisCreed = making.indexOf('if (_isGarreth) wAlign = GARRETH_THE_INDEPENDENT.theCreedHeIsMadeOf;');
  expect(theSureSkill > 0 && hisCreed > 0, "both lines are in the neutral heroes' making").toBe(true);
  expect(theSureSkill < hisCreed, 'the sure skill is dealt by the creed drawn, before Garreth is made Neutral').toBe(
    true,
  );
});

test("answer 95: the Grand Marshal and the Sea Lord: the winner gains the loser's losses, the loser is docked his own", () => {
  const merit = source('src/engine/titles/title-holders-and-battle-merit.ts');
  expect(merit).toContain('TM(atkChar)[bucket] += defLost;\n    if (defCmdr) TM(defCmdr)[bucket] -= defLost;');
  expect(merit).toContain('if (defCmdr) TM(defCmdr)[bucket] += atkLost;\n    TM(atkChar)[bucket] -= atkLost;');
  expect(FULL).toContain(
    "Highest Tactical skill, plus land-battle merit — the winning commander gains +1 for every unit the loser lost, and the losing commander is docked −1 for each of them; the winner's own losses cost him nothing.",
  );
  expect(FULL).not.toContain('−1 for every one of their own lost');
});

test('answer 95, the Archmage: every item in use that raises a magic school counts, of any tier', () => {
  const measure = source(
    'src/engine/rules-on-plain-values/the-merit-a-hero-or-the-figure-a-realm-holds-an-imperial-title-by-as-its-row-measures-it.ts',
  );
  expect(measure).toContain("case 'his levels in the magic schools and the items he uses that raise one':");
  expect(measure).toContain('him.theItemsHeUsesThatRaiseAMagicSchool()');
  expect(FULL).toContain(
    'Most total magic-school levels, plus one point for every item in use that raises a magic school, of any tier.',
  );
  expect(FULL).not.toContain('plus legendary casting items');
});

test("answer 95, a fallen hero's title merit: he keeps three quarters of it, each count rounded", () => {
  const kept = String(Math.round(KC_THE_SHARE_OF_HIS_TITLE_MERIT_A_FALLEN_HERO_KEEPS * 100));
  expect(kept).toBe('75');
  expect(FULL).toContain(
    `A character who falls keeps only ${kept}% of his merit toward every Title (each count rounded), so felling a rival's champion can knock his realm out of a Title race.`,
  );
});

test("answer 95, the Loremaster's copy: one discovery a rival he has met made this turn, drawn at random", () => {
  const intel = source('src/engine/titles/title-intel-for-each-holder-and-the-titles-won-and-lost-this-turn.ts');
  expect(intel).toContain('heHasMet: met');
  expect(intel).toContain('learn[Math.floor(kcRng() * learn.length)]');
  expect(FULL).toContain(
    // the Loremaster's row of the table of what a Title shows its holder
    'The LoremasterEvery discovery each rival holds. His scholars also copy one, drawn at random, that a rival you have met made that turn.',
  );
  expect(FULL).not.toContain('lets you copy one made that turn');
});

test('answer 95, the Naturalist and the Beastmaster: one perk, so a hero who holds both lifts his beasts once', () => {
  const theTwo = MINOR_TITLES.filter((t) => t.key === 'naturalist' || t.key === 'beastmaster').map((t) =>
    'theCompaniesItsHolderLeadsFightStronger' in t ? t.theCompaniesItsHolderLeadsFightStronger : undefined,
  );
  expect(theTwo.map((perk) => [perk?.thePerk, perk?.by])).toEqual([
    ['naturalist or beastmaster', 1.05],
    ['naturalist or beastmaster', 1.05],
  ]);
  expect(FULL).toContain(
    'The Naturalist and The Beastmaster give one perk between them: a character who holds both leads his Creature and Monster units at +5%, not +10%.',
  );
});

test("answer 95, the book's line on a wanderer's opening wage: 2g to 4g by alignment, before his skill premium", () => {
  const wages = ALIGNMENTS_P.flatMap((theRealms) =>
    ALIGNMENTS_P.map((theHeros) => heroHireWage(theRealms, theHeros)),
  ).filter((wage): wage is number => wage !== null);
  const least = String(Math.min(...wages));
  const most = String(Math.max(...wages));
  expect([least, most]).toEqual(['2', '4']);
  expect(FULL).toMatch(
    new RegExp(
      `Before any premium for skill, a wandering hero costs ${least}g/turn [^()]*\\(so ${least}g [^()]*, ${most}g at 4–5\\)`,
    ),
  );
});

test('answer 95, desertion: a 60% roll a hero, the best paid first, and a shortfall left after the last is forgiven', () => {
  const holds =
    THE_ECONOMYS_RULES['an-unpaid-hero-deserts-unless-his-loyalty-holds'].theNumbers.theDieHisLoyaltyHoldsAtOrBelow;
  const deserts = String(Math.round((1 - holds) * 100));
  expect(deserts).toBe('60');
  const wages = source('src/engine/turn/early-winter-charms-fade-taxes-wages-raiders-muster-and-garrison-drill.ts');
  expect(wages).toContain('.sort((a, b) => (b.pay || 0) - (a.pay || 0))');
  expect(wages).toContain('if (deficit <= 0) return;');
  expect(FULL).toContain(
    `If disbanding every unit is still not enough, heroes then desert: while the shortfall lasts, each hero, the best paid first, deserts on a ${deserts}% roll, and his wage comes off the shortfall. Whatever is still owed after the last hero has rolled is forgiven.`,
  );
});

// The spell is a mastery's, which the rulebooks hint at but never name (R-114).
test("answer 95, the tax floor: no land province is worth less than 2, but Cataclysm's leaves it 0 for good", () => {
  expect(source('src/engine/orders/spells/elemental-spells-the-cast-spell-order-works.ts')).toContain(
    'targetProv._taxDestroyed = true;',
  );
  expect(FULL).toContain(
    'no land province is worth less than 2, but one laid waste by the deepest Elemental mastery pays 0 from then on',
  );
  expect(FULL).not.toContain('no land province is ever worth less than 2)');
});

// Batch E's answers to questions 439 to 443 (21 December 2026, R-500 to R-503).
test('ritual sites: only where a Pagan realm plays, a fifth of the land spread out, none in a capital or beside another, the Pagan neighbour first', () => {
  const making = (stage: string) => source(`src/engine/world/the-worlds-making/${stage}`);
  // the province pass and the wild country pass place none; the homes' pass places the Pagan's neighbour; S17 the rest
  expect(making('s03-every-province-made-its-terrain-tax-armies-and-lairs.ts')).not.toContain('ritualSite: true');
  expect(making('s09-each-home-tailored-and-its-king-and-heroes-made.ts')).toContain('ritualSite: true');
  const pass = fs
    .readdirSync(path.join(ROOT, 'src/engine/world/the-worlds-making'))
    .filter((file) => file.startsWith('s10-'));
  expect(pass).toHaveLength(1);
  expect(making(pass[0] ?? '')).not.toMatch(/ritual/i);
  expect(making('s17-the-world-named-its-realms-states-lairs-and-hit-points-set-and-handed-on.ts')).toContain(
    'theRitualSitesPlaced({ cols, rows, provinces }, players, kcRng);',
  );
  expect(FULL).toContain(
    "There, about one land province in five holds one (fewer where the map has no room), spread across the map as evenly as it allows: no two ritual sites are ever side by side, and no capital holds one, any realm's.",
  );
  expect(FULL).not.toContain('most wild (Creature or Monster) land provinces hold one');
  expect(FULL).not.toContain('Every wild (Creature or Monster) land province holds a ritual site');
});

// The maintainers' answers of 24 November (Run 3's scoping, #756), each a case below.
test("a neutral guard hero stands in every unclaimed land province of a people; a sea's and the wild's defenders have none (R-521)", () => {
  expect(
    source(
      'src/engine/world/the-worlds-making/s16-every-neutral-province-of-a-people-gets-its-guard-hero-and-garreth-his-province.ts',
    ),
  ).toContain("p.owner === null && p.terrain !== 'sea' && !isTheRaceTheWildsOrOneOfItsSubRaces(p.race);");
  expect(FULL).toContain(
    'In a land province of a people (Human, Elven, Dwarven or Orcish) a guardian hero leads it, the local chieftain: when the world is made, one stands in every unclaimed land province of a people.',
  );
  expect(FULL).toContain(
    'A sea that has a guard, and a land province of Creatures or Monsters, has no chieftain: its defenders hold it with no commander, and they fight any host that enters all the same.',
  );
  expect(FULL).not.toContain('one stands in every unclaimed land province and in every sea that has a guard');
  expect(FULL).not.toContain('sometimes led by a guardian hero');
});

test("the map's line names every creed's starting wild neighbour: the Pagan's, the Druidic's and the Evil's", () => {
  const theCreeds = ALIGNMENTS_P.filter(
    (alignment) =>
      doesACapitalOfTheAlignmentOpenBesideTheRitualStones(alignment) ||
      doesACapitalOfTheAlignmentOpenBesideCreatures(alignment) ||
      doesACapitalOfTheAlignmentOpenBesideMonsters(alignment),
  );
  expect(theCreeds).toEqual(['Druidic', 'Pagan', 'Evil']);
  expect(FULL).toContain('(the Pagan, Druidic or Evil starting neighbour, where the map allows one)');
});

test("answer 89 elsewhere: the short rulebook's sea tax, R-018 and the two comments on the seas a home borders", () => {
  const { thePoorWatersTax, thePrimalSeasTax } = THE_SEAS_BY_KIND;
  const band = (b: { theLeast: number; theMost: number }) => `${String(b.theLeast)}–${String(b.theMost)}`;
  // open water's tax, read from the code of S6's last branch (its comment aside)
  const openWater = /Open water — no armies[^]*?p\.tax = (\d+);/.exec(
    source('src/engine/world/the-worlds-making/s06-the-seas-by-kind-primal-poor-waters-and-open-water.ts'),
  )?.[1];
  expect(openWater).toBe('1');
  expect(INTRO).toContain(
    `Owned seas pay too: ${openWater ?? ''} for open water, ${band(thePoorWatersTax)} for whale and shark waters, ${band(thePrimalSeasTax)} for the sea-monsters' waters.`,
  );
  const { fromTheLowerCut, fromTheHigherCut } = EACH_HOMES_RING_AND_THE_SEAS_FILL.theMostSeaAHomeBorders;
  const theMore = `${String(fromTheLowerCut.theSeas)} in a world of ${String(fromTheLowerCut.theSeaShareFrom)}% sea or more, ${String(fromTheHigherCut.theSeas)} from ${String(fromTheHigherCut.theSeaShareFrom)}%`;
  expect(source('docs/rulings/R-018-world-generation-guarantees.md')).toContain(`at most 2 sea (${theMore})`);
  expect(source('src/ui/gm/turn-zero.ts')).toContain(`<=2 sea (${theMore})`);
  expect(
    source('src/engine/world/the-worlds-making/the-sea-share-the-gm-picks-from-the-least-to-the-most.ts'),
  ).toContain(`≤2 sea neighbours (${theMore})`);
});

test('"where the map allows": the wild neighbour, the Legendary lair at home, the home\'s band of lairs and the capitals\' spacing', () => {
  // the capitals' spacing: 4 hexes, three neutral provinces between
  const between = THE_CAPITALS.theLeastHexesBetweenTwoCapitals - 1;
  expect(between).toBe(3);
  expect(FULL).toContain(
    `the smallest grid on which the capitals can be set at least ${['', 'one', 'two', 'three'][between] ?? ''} neutral provinces apart, and, where the map allows, they are.`,
  );
  expect(FULL).toContain('(the Pagan, Druidic or Evil starting neighbour, where the map allows one)');
  expect(FULL).toContain('Every home province holds a Weak lair, and, where the map allows, never a Legendary one');
  expect(FULL).toContain(
    `In and immediately around the home provinces the country runs, where the map allows, about ${theHomeBand()}`,
  );
  // the Druidic and Evil sections, and the Evil creed text
  expect(FULL).toContain('You begin beside a Creature province you can lead from turn one, where the map allows,');
  expect(FULL).toContain('You begin beside a Monster province you can lead from turn one, where the map allows,');
  expect(theCreedText(THE_REPORT, 'Evil')).toContain(
    'You begin beside a Monster province you can lead from turn one, where the map allows,',
  );
});

// an Evil column's one unit drawn by lot rises (Casting down the altars), not 50% of each; an Undead column's one unit
// drawn by lot rises (Desecrate, R-349), not every unit
test("holy ground's fall: an Evil or an Undead conqueror's one unit drawn by lot rises, any other creed's none", () => {
  expect(source('src/engine/heroes/fame-and-consecration.ts')).not.toContain('CONSEC_CAPTURE_XP_PCT_BY_ALIGNMENT');
  expect(source('src/engine/realms/relations-and-captures.ts')).toContain('doesARealmOfThisAlignmentDesecrate(');
  const theWords =
    'One unit of the conquering column, drawn by lot, rises a quality tier under an Evil crown (Casting down the altars) or an Undead one (Desecrate), and none under any other creed (skeletal and Elite units never rise)';
  expect(FULL).toContain(theWords);
  expect(FULL).not.toContain('every unit in the conquering column has a 50% chance to gain an experience level');
  expect(theCreedText(THE_REPORT, 'Divine')).toContain(
    'one unit of the army that takes it, drawn by lot, rises a quality tier under an Evil or an Undead crown, and none under any other creed;',
  );
});

test("Terror is laid by any victory of an Evil realm's, with no doctrine (B-09f: the doctrine went, R-308)", () => {
  for (const battle of [
    'the-battle-between-heroes/h8-to-h10-the-casualties-the-rout-and-the-end.ts',
    'the-battle-against-the-defenders/n11-to-n13-the-casualties-the-rout-and-the-end.ts',
  ]) {
    expect(source(`src/engine/battle/${battle}`)).toContain('doesARealmsAlignmentLayTerrorAfterItsVictory(');
    expect(source(`src/engine/battle/${battle}`)).not.toMatch(/\|\| 'terror'\) === 'terror'/);
  }
  expect(FULL).toContain(
    'every battle your forces win, whether they attack or defend and by any margin, lays a stack of Terror',
  );
  expect(FULL).not.toContain('Terror needs a Decisive result');
  expect(FULL).not.toContain('Terror doctrine');
  expect(theCreedText(THE_REPORT, 'Evil')).toContain(
    'Each battle your forces win, whether they attack or defend, lays a stack of Terror',
  );
  expect(theCreedText(THE_JOIN_SCREEN, 'Evil')).toContain('Every win leaves the enemy in **Terror**');
  // the report's guide to the Evil bonuses
  const theReport = source(THE_REPORT);
  expect(theReport).not.toContain('Terror doctrine');
  expect(theReport).toContain('On every win: Terror over the province and its neighbours.');
});

test('Terror reaches the province and each one next to it', () => {
  expect(source('src/engine/battle/evil-terror.ts')).toContain(
    'const around = getNeighborsP(battleProv, G.world.cols, G.world.rows, G.world.provinces);',
  );
  expect(source('src/engine/battle/evil-terror.ts')).toContain('[battleProv, ...around].forEach(');
  expect(source('src/engine/battle/evil-terror.ts')).toContain('if (tp.owner === byPlayer) return;');
  expect(FULL).toContain("on the province and on every adjacent province you don't hold");
  expect(theCreedText(THE_REPORT, 'Evil')).toContain(
    "over the province and each one next to it that you don't hold — any army defending one of them fights at −10% strength a stack against you and your allies",
  );
});

test('the Banner of Fellowship is gone (B-09b): no book or creed text of Good names it', () => {
  expect(Object.keys(ALIGNMENT_ABILITIES)).not.toContain('banner-of-fellowship');
  expect(FULL).not.toContain('Banner of Fellowship');
  expect(theCreedText(THE_REPORT, 'Good')).not.toContain('Banner of Fellowship');
});

test('Consecrate sanctifies the province the hero stands in, if his realm holds it', () => {
  // the order's checks hand every hero order the province he stands in, and the registry hands it on to Consecrate
  expect(source('src/engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts')).toContain(
    'const prov = provOf(turnContext, c);',
  );
  expect(source('src/engine/world/map-helpers.ts')).toMatch(
    /export function provOf\([^)]*\) \{\n {2}const \{ G \} = turnContext;\n {2}return G\.world\.provinces\[c\.location\];/,
  );
  expect(source('src/engine/orders/the-registry-of-the-hero-orders-each-kinds-resolver-keyed-by-its-row.ts')).toContain(
    'resolveConsecrateOrder(turnContext, c, prov, player);',
  );
  expect(FULL).toContain(
    'Consecrate (any hero of yours, 5g, White Magic 2 or more as it counts): sanctify the province he stands in, if your realm holds it',
  );
  expect(FULL).toContain('sanctifies the province he stands in for 5g, if you hold it and it borders your capital');
  expect(theCreedText(THE_REPORT, 'Divine')).toContain(
    'may sanctify the province he stands in, if your realm holds it and it borders your capital (while you hold it) or ground you have already consecrated',
  );
});

test("a ritual site's creed is read from Perform Rite's row, in the report's lair card and the order form", () => {
  const theRite = "ALIGNMENT_ABILITIES['perform-rite']";
  const card = source(THE_REPORT);
  expect(card).not.toContain('only a Pagan realm may Perform Rites here');
  expect(card).toContain(`only a \${${theRite}.alignment} realm may \${${theRite}.name}s here.`);
  const form = source('src/ui/player/order-targets.ts');
  expect(form).not.toContain('placeholder="Only Pagan realms keep the old rites"');
  expect(form).toContain(`placeholder="Only \${${theRite}.alignment} realms keep the old rites"`);
  expect(ALIGNMENT_ABILITIES['perform-rite'].alignment).toBe('Pagan');
});

test('Woodland Mastery lifts an Elven company, not every company; set aside (R-431), neither book names it', () => {
  // the gift's own check, asked of an Elven and a Human company of an Elven realm in a forest
  const woodland = A_RACES_GIFT_STRENGTHENS_A_COMPANY_OF_ITS_REALM['woodland-mastery'];
  expect(woodland({ theCompanysRace: 'Elven', theTerrain: 'forest', itsSide: null })).toBe(1.5);
  expect(woodland({ theCompanysRace: 'Human', theTerrain: 'forest', itsSide: null })).toBeNull();
  expect(FULL).not.toMatch(/an elven realm's own troops/i);
  expect(FULL).not.toMatch(/woodland mastery/i);
  expect(INTRO).not.toMatch(/woodland mastery/i);
  expect(FULL).toContain('every unit of a Druidic realm fights ×1.5 in forest and jungle (Home of the Wild)');
});

test('each gift is for the units or characters of its own race; set aside (R-431), both books say so and name none of them', () => {
  // each gift's own check, asked of its race and of another: the other gets nothing
  const aCompany = (race: string) => ({ theCompanysRace: race, theTerrain: 'forest', itsSide: 'defending' as const });
  const aHero = (race: string) => ({ theHerosRace: race });
  const gifts: [string, unknown, unknown][] = [
    [
      'Human learning',
      A_RACES_GIFT_QUICKENS_A_HEROS_LEARNING['quick-learners'](aHero('Human')),
      A_RACES_GIFT_QUICKENS_A_HEROS_LEARNING['quick-learners'](aHero('Elven')),
    ],
    [
      'Human drill',
      A_RACES_GIFT_QUICKENS_A_COMPANYS_DRILL.drillmasters(aCompany('Human')),
      A_RACES_GIFT_QUICKENS_A_COMPANYS_DRILL.drillmasters(aCompany('Orcish')),
    ],
    [
      'Elven woods',
      A_RACES_GIFT_STRENGTHENS_A_COMPANY_OF_ITS_REALM['woodland-mastery'](aCompany('Elven')),
      A_RACES_GIFT_STRENGTHENS_A_COMPANY_OF_ITS_REALM['woodland-mastery'](aCompany('Dwarven')),
    ],
    [
      'Elven flight',
      A_RACES_GIFT_GIVES_A_FALLEN_COMPANY_ITS_CHANCE_TO_FLEE_HOME['homeward-flight'](aCompany('Elven')),
      A_RACES_GIFT_GIVES_A_FALLEN_COMPANY_ITS_CHANCE_TO_FLEE_HOME['homeward-flight'](aCompany('Human')),
    ],
    [
      'Dwarven bulwark',
      A_RACES_GIFT_STRENGTHENS_A_COMPANY_OF_ITS_REALM.bulwark(aCompany('Dwarven')),
      A_RACES_GIFT_STRENGTHENS_A_COMPANY_OF_ITS_REALM.bulwark(aCompany('Elven')),
    ],
    [
      'Orcish spoils',
      A_RACES_GIFT_GIVES_A_COMPANY_THE_SPOILS_OF_A_BATTLE_WON_ATTACKING['war-spoils'](aCompany('Orcish')),
      A_RACES_GIFT_GIVES_A_COMPANY_THE_SPOILS_OF_A_BATTLE_WON_ATTACKING['war-spoils'](aCompany('Human')),
    ],
    [
      'Orcish hit points',
      A_RACES_GIFT_SETS_A_HEROS_HIT_POINTS['iron-constitution'](aHero('Orcish')),
      A_RACES_GIFT_SETS_A_HEROS_HIT_POINTS['iron-constitution'](aHero('Human')),
    ],
  ];
  for (const [gift, ofItsRace, ofAnother] of gifts) {
    expect(ofItsRace !== null && ofItsRace !== false, `${gift}: its own race has it`).toBe(true);
    expect(ofAnother === null || ofAnother === false, `${gift}: another race has not`).toBe(true);
  }
  expect(A_RACES_GIFT_SUITS_A_HERO_OF_ITS_REALM_IN_MITHRIL['mithril-armour'](aHero('Dwarven'))).toBe(true);
  expect(A_RACES_GIFT_SUITS_A_HERO_OF_ITS_REALM_IN_MITHRIL['mithril-armour'](aHero('Human'))).toBe(false);
  // R-431: the gifts are set aside. Each book says so, and names no gift but one in play (Raiders' Muster, which the
  // books write as the Orc Garrison's ability)
  const theNote =
    "Each people's own racial abilities are set aside for now, while the alignments' new abilities are playtested: no race has one, in any game. New racial abilities will follow.";
  expect(INTRO).toContain(theNote);
  expect(FULL).toContain(theNote);
  const inPlay: readonly string[] = THE_RACE_GIFTS_IN_PLAY;
  for (const [slug, gift] of Object.entries(RACE_GIFTS)) {
    if (inPlay.includes(slug)) continue;
    expect(FULL.toLowerCase(), `the full rulebook names ${gift.name}`).not.toContain(gift.name.toLowerCase());
    expect(INTRO.toLowerCase(), `the short rulebook names ${gift.name}`).not.toContain(gift.name.toLowerCase());
  }
  for (const old of ['learn skills 50% faster', 'promote twice as readily', 'slip away home', 'start at 18 HP'])
    expect(INTRO, old).not.toContain(old);
});

test("Raiders' Muster: the province must still be an orc realm's at the turn's end", () => {
  expect(source('src/engine/rules/unit-abilities/a-province-raises-a-unit-at-the-turns-end.ts')).toContain(
    'facts.theRaceOfTheRealmThatHoldsIt === THE_ORCS',
  );
  expect(FULL).toContain(
    'Raiders’ Muster: an orcish province that sees an orc realm win there gains a Goblin Horde in its garrison at turn’s end, for nothing, if an orc realm still holds it then.',
  );
});

test('a war declared on an ally drops the pair to Neutral first, for every creed (R-044, R-305)', () => {
  const diplomacy = source(
    'src/engine/turn/diplomacy-resolution-and-victory-the-reckoning-elimination-concession-and-the-announcement.ts',
  );
  // the break asks no creed (R-305)
  expect(diplomacy).toContain('next = THE_DIPLOMACY_LADDER.anAllianceBrokenMovesThePairTo;');
  expect(diplomacy).not.toContain('BreakAnAllianceIntoWar');
  expect(FULL).toContain(
    'A declaration of war on an ally first breaks the alliance: the two realms stand Neutral, and a second declaration, on a later turn, brings war.',
  );
  expect(FULL).not.toContain('breaks an alliance goes straight to war');
});

test('a computer realm weighs each war, and its grudge gives way at five times its strength', () => {
  const weights = source(
    'src/engine/bots/the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts',
  );
  const yields = /theTimesTheRealmsStrengthAtWhichAGrudgeYields: (\d+),/.exec(weights)?.[1];
  const comesBack = /theTimesTheRealmsStrengthAtWhichAGrudgeComesBack: (\d+),/.exec(weights)?.[1];
  expect([yields, comesBack]).toEqual(['5', '2']);
  const words = ['', '', 'twice', 'three times', 'four times', 'five times'];
  // under Normal diplomacy, its two entries one after the other
  expect(FULL).toMatch(
    new RegExp(
      'Normal: a computer realm follows its alignment\\. ' +
        'It offers alliance to realms close to it on the alignment wheel \\(human or computer\\), and weighs war with each of the rest: its strength, a prize on its border, its other wars\\. ' +
        "It doesn't declare war on sight\\. " +
        `A human king who declares war on it is never offered peace by it again, unless he grows to ${words[Number(yields)] ?? ''} its strength\\. ` +
        `Then it treats for peace, and alliance, until he is no more than ${words[Number(comesBack)] ?? ''} its strength again\\.`,
    ),
  );
});

test('a seized hero refuses a mastery spell too, not only a mastery order', () => {
  expect(source('src/engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts')).toContain(
    'theOrdersRow.aCastOfAMasterySpellIsAMastery === true &&',
  );
  expect(FULL).toContain(
    "A seized enemy hero also refuses to disband your armies, to work your realm's signature action, or to use any mastery order or cast any mastery spell.",
  );
});

test("the Broker's words follow the turn (R-190): a hero where the realm holds or has visited, word where it holds, has visited or has explored", () => {
  const price = String(ALIGNMENT_ABILITIES.broker.theNumbers.thePriceOfWordFromAProvince.value);
  expect(FULL).toContain(
    `Broker (king, once a turn): do one of these without leaving the hall. Hire a wandering hero who stands in a province the realm holds or has visited. Buy a guaranteed full Spy report on any province the realm holds, has visited or has explored, for ${price}g.`,
  );
  expect(FULL).not.toContain('any wandering hero the realm can see');
  expect(theCreedText(THE_REPORT, 'Neutral')).toContain(
    `they may hire a wandering hero who stands in a province the realm holds or has visited, without leaving their hall (he serves from wherever he stands), or buy a guaranteed full Spy report on any province the realm holds, has visited or has explored, for ${price}g`,
  );
  expect(theCreedText(THE_JOIN_SCREEN, 'Neutral')).toContain(
    'buy a spy report on any province you hold, have visited or have explored',
  );
});

// R-340, R-344, R-348, R-349: Divine grace's two exceptions and the land that is never consecrated, in the join
// screen's box as the report's Divine text gives them
test("the join screen's Divine box gives grace's two exceptions and the land never consecrated, as the report's text does", () => {
  const report = theCreedText(THE_REPORT, 'Divine');
  expect(report).toContain(
    "The grace never reaches a character slain on blighted land, nor one whose soul a hero of an Undead realm bound by slaying him, until that realm's king falls.",
  );
  const join = theCreedText(THE_JOIN_SCREEN, 'Divine');
  expect(join).toContain(
    "unless he was slain on blighted land, or a hero of an Undead realm slew him and bound his soul (until that realm's king falls)",
  );
  expect(join).toContain('Blighted or desecrated land can never be consecrated.');
});

test("the Wailing Phylactery makes its bearer's first Necromancy spell each turn certain, not the realm's (R-446)", () => {
  const rows = [...ALL_MAGIC_ITEMS_P, ...LEGENDARY_ITEMS_P].filter((it) => it.name === 'Wailing Phylactery');
  expect(rows.length, 'the content holds the Wailing Phylactery').toBeGreaterThan(0);
  for (const row of rows) {
    const words = `${row.desc} ${row.lore}`;
    expect(row.desc, "the Phylactery's description names its bearer").toMatch(/[Ii]ts bearer/);
    expect(row.lore, "the Phylactery's lore names its bearer").toMatch(/[Ii]ts bearer/);
    expect(words, '…and never the realm, nor "you"').not.toMatch(
      /realm's first|spell you cast|Necromancy spells always/,
    );
  }
  expect(FULL, 'the full rulebook names its bearer').toMatch(
    /Wailing Phylactery relic makes its bearer's first Necromancy spell each turn succeed automatically/,
  );
});

test('R-231: the full rulebook names the five Elementals a mage summons, each with the strength the game gives it', () => {
  const elementals = ['Air', 'Fire', 'Earth', 'Water', 'Darkness'].map((e) => `${e} Elemental`);
  for (const name of elementals) {
    const str = KC_UNIT_BASE_STR[name];
    expect(str, `the game gives the ${name} a strength`).toBeTypeOf('number');
    expect(FULL, `the Elementals row: ${name} (base Str ${String(str)})`).toContain(
      `${name} (base Str ${String(str)})`,
    );
  }
  expect(FULL, 'the Elemental Summon row says the one summoned is drawn at random').toMatch(
    /Summon one Veteran elemental unit, drawn at random from the five/,
  );
});

test("R-229: a Psychic Blast takes the commander's Druid out of his beasts' strikes; they still strike, at the base chance", () => {
  expect(FULL, 'the full rulebook no longer says the beasts make no special strikes').not.toMatch(
    /Creatures and Monsters make no special strikes/,
  );
  expect(FULL, 'it says they still strike, at the base chance only').toMatch(
    /their Creatures and Monsters still make their special strikes, but at the base chance only/,
  );
});

test("R-437: beaten units turn mercenary two ways, a beaten guard's survivors under any victor, at the content's chances", () => {
  const flee = KC_A_BEATEN_GUARDS_SURVIVORS_CHANCES.theChanceEachFleesAsMercenaries * 100;
  const tier = KC_A_BEATEN_GUARDS_SURVIVORS_CHANCES.theChanceEachThatHoldsLosesATier * 100;
  expect(FULL, 'no longer "only when a Neutral realm beats them"').not.toMatch(
    /become mercenaries only when a Neutral realm beats them/,
  );
  expect(FULL, 'the two ways').toMatch(/They become mercenaries in two ways/);
  expect(FULL, "a beaten guard's survivors flee as mercenaries under any victor").toContain(
    `whoever wins, each of its surviving units has a ${String(flee)}% chance to break ranks and flee as a mercenary band`,
  );
  expect(FULL, '…and each that holds may lose a tier').toContain(
    `each that holds its ground has a ${String(tier)}% chance to lose a quality tier`,
  );
  // erodeGuardSurvivors: a Green one that would lose a tier disbands (demoteOrDisband); none loses it behind a Shield
  // Fort, nor the Levies and Men-at-Arms of a force with Gilded Lances (theLineByWhichABeatenUnitHoldsItsTier).
  const theParagraph = FULL.slice(
    FULL.indexOf('They become mercenaries in two ways'),
    FULL.indexOf(
      'A garrison with no hero fights as its realm does.',
      FULL.indexOf('They become mercenaries in two ways'),
    ),
  );
  expect(FULL, 'the sentence the passage ends at').toContain('A garrison with no hero fights as its realm does.');
  expect(theParagraph, '…a Green one that would lose a tier disbands instead').toMatch(
    /A Green unit that would lose one disbands instead/,
  );
  expect(theParagraph, '…none loses it behind a Shield Fort').toMatch(/none loses it behind a Shield Fort/);
  expect(theParagraph, "…nor under the Gilded Lances' Knightly Example").toMatch(/Gilded Lances' Knightly Example/);
  expect(FULL, 'the Warg Riders\' row: neutral guards never retreat; "never flee" read against this').not.toMatch(
    /neutral guards, who never flee/,
  );
  expect(
    source('src/content/unit-abilities-their-names-numbers-and-words.ts'),
    "the Warg Riders' blurb too",
  ).not.toMatch(/neutral guards, who never flee/);
});

// The engine's part (a point of tax only on the realm's own ground) is unit/research-and-practice-orders-called-directly.
test("R-432: the Sage's level-8 line says the point of tax is only for a province the hero's realm holds", () => {
  expect(MASTERY_UNLOCKS.sage[8]).toMatch(/the province you stand in by \+1 \(max 10\), if your realm holds it/);
});

// The report's line is the espionage order's case (lib/espionage-order-cases.ts, "Vanish: Thief 9 melts …").
test("R-542: Vanish's mastery line and the order form's hint promise it holds against every hunter, the Hounds of God too", () => {
  expect(MASTERY_UNLOCKS.thief[9], "Thief 9's line").toMatch(/no pursuit, Encounter or ambush\.$/);
  expect(MASTERY_UNLOCKS.thief[9], "Thief 9's line").not.toMatch(/Hounds of God/);
  expect(source('src/ui/player/l79-orders.ts'), "the Vanish order's hint").not.toMatch(/Hounds of God/);
});

// The engine's part is unit/pursuits-and-the-catch-roll.
test('R-543: the rulebook says two kings who both lead armies fight a full battle, and no longer that kings always duel', () => {
  expect(FULL).toContain('If both lead armies, they fight a full battle, as any two commanders do.');
  expect(FULL).not.toMatch(/King against king is always a duel/);
});

// The engine's part is unit/pursuits-and-the-catch-roll.
test('R-544: the rulebook says a challenger the sentries turn away may try again in a later phase, and no longer that he may not', () => {
  expect(FULL).toContain('You may try again in a later phase of the same turn, with a new Encounter order.');
  expect(FULL).not.toMatch(/you can't try that duel again/);
});

// The engine's part is unit/research-and-practice-orders-called-directly ("the hidden fields may yield to it too"). The
// rulebook hints at the mastery and doesn't name it (R-114).
test("R-226: the Sage's level-7 line, the order form and the rulebook say a sure discovery may be of a field no one can ask for", () => {
  expect(MASTERY_UNLOCKS.sage[7], "Sage 7's line").toMatch(/a Heroic or Special one included/);
  expect(source('src/ui/player/l79-orders.ts'), "the Research Breakthrough order's hint").toMatch(
    /a guaranteed scholarly discovery this turn, a Heroic or Special one included/,
  );
  expect(FULL, "the rulebook's Research section").toContain(
    "A Research may also turn up a find from a field you can't ask for, and deep Sage mastery can bring one too",
  );
});
