// The ability check (B-17e, BOT-S3: tools/the-seeded-games-their-setup-and-their-figures/the-check-that-every-alignment-ability-is-used-in-some-game.ts):
// after a run, every alignment ability is used in some game, or is on the list ("cannot act" with its reason, or
// "shown by its scenario"); a missing one fails the run, naming it; "cannot act" seen used fails too, so it only
// shrinks, while "shown by its scenario" stays whatever the games show. The risen dead's refusal counts for a realm
// of any alignment, so the check reads every alignment's realms for it. The made-up games' figures go through B-17d's sums (theBotsStatisticsOfTheAbilities), as the run's do.
// Level 1 (unit): the check is a pure function of the run's statistics; the matrix plays it only as a whole (its proof
// is the planted run in the pull request), and can't show each case. Every input is pinned: no seed reaches it.
import { describe, expect, test } from 'vitest';
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { scenarioFile, type Scenario } from '../../tools/balance/scenario.ts';
import { anAbilityInWords } from '../../tools/the-seeded-games-their-setup-and-their-figures/labels.ts';
import type { Stats } from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import {
  ABILITY_USED,
  THE_ABILITY_KEYS,
  theBaseOfAnAbilitysFigure,
  theBotsStatisticsOfTheAbilities,
  type ABotRealm,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import {
  THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW,
  THE_SCENARIOS_THAT_SHOW_THE_ABILITIES_THE_GAMES_SHOW_RARELY,
  theAbilitiesTheGamesFailOn,
  whatAnAbilitysScenarioLacks,
  whatIsNotMeasuredYet,
  type WhyTheGamesNeedNotShowAnAbility,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-check-that-every-alignment-ability-is-used-in-some-game.ts';

/** One bot realm of each alignment, seat by seat. */
const REALMS: ABotRealm[] = [...new Set(Object.values(ALIGNMENT_ABILITIES).map((a) => a.alignment))].map(
  (alignment, realm) => ({ realm, alignment, race: 'Human' }),
);
const seatOf = (key: AlignmentAbilitySlug) => REALMS.find((r) => r.alignment === ALIGNMENT_ABILITIES[key].alignment);

/** A made-up game in which the realm of each ability's alignment used each of `used` once. */
function aGameUsing(used: readonly AlignmentAbilitySlug[]): { stats: Stats } {
  const uses: Partial<Record<AlignmentAbilitySlug, Record<number, number>>> = {};
  for (const key of used) {
    const seat = seatOf(key);
    if (seat) uses[key] = { [seat.realm]: 1 };
  }
  return { stats: theBotsStatisticsOfTheAbilities(REALMS, uses) };
}

/** The abilities counted by their use. */
const COUNTED_BY_USE = THE_ABILITY_KEYS.filter((k) => theBaseOfAnAbilitysFigure(k)?.startsWith(ABILITY_USED));
const ON_THE_LIST: ReadonlySet<string> = new Set(Object.keys(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW));
/** Every ability counted by its use, used, but those on the list. */
const EVERY_ONE_BUT_THE_LIST = COUNTED_BY_USE.filter((k) => !ON_THE_LIST.has(k));
const without = (key: AlignmentAbilitySlug) => EVERY_ONE_BUT_THE_LIST.filter((k) => k !== key);

describe('the ability check', () => {
  test('passes a run whose games use every ability but those on the list, in any of its games', () => {
    expect(theAbilitiesTheGamesFailOn([aGameUsing(EVERY_ONE_BUT_THE_LIST)])).toEqual([]);
    // each used in one game of two is enough
    const half = Math.floor(EVERY_ONE_BUT_THE_LIST.length / 2);
    const games = [aGameUsing(EVERY_ONE_BUT_THE_LIST.slice(0, half)), aGameUsing(EVERY_ONE_BUT_THE_LIST.slice(half))];
    expect(theAbilitiesTheGamesFailOn(games)).toEqual([]);
  });

  test('fails a run whose games never use an ability, naming it and its realms', () => {
    const games = [aGameUsing(without('consecrate')), aGameUsing(without('consecrate'))];
    expect(theAbilitiesTheGamesFailOn(games)).toEqual([
      'consecrate (of the Divine realms) was used in none of the 2 games (of all 2, bot and scripted) its realms played',
    ]);
  });

  test('a set-up ability counts as used when the world is made with it, and fails when no game is', () => {
    expect(theAbilitiesTheGamesFailOn([aGameUsing(without('a-divine-king-starts-with-white-magic'))])).toEqual([
      'a divine king starts with white magic (of the Divine realms) was used in none of the 1 games (of all 1, bot and scripted) its realms played',
    ]);
  });

  test("the risen dead's refusal (B-31's sweep) is seen used by a realm of any alignment, not only an Undead one", () => {
    const key = 'the-risen-dead-follow-only-the-undead';
    const offTheList = Object.fromEntries(
      Object.entries(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW).filter(([k]) => k !== key),
    );
    const others = EVERY_ONE_BUT_THE_LIST;
    // an Evil realm's hero hands his risen dead to a living comrade: the Evil realm's use shows it used
    const evil = REALMS.find((r) => r.alignment === 'Evil')?.realm ?? -1;
    const uses: Partial<Record<AlignmentAbilitySlug, Record<number, number>>> = { [key]: { [evil]: 1 } };
    for (const k of others) {
      const seat = seatOf(k);
      if (seat) uses[k] = { [seat.realm]: 1 };
    }
    expect(theAbilitiesTheGamesFailOn([{ stats: theBotsStatisticsOfTheAbilities(REALMS, uses) }], offTheList)).toEqual(
      [],
    );
    expect(theAbilitiesTheGamesFailOn([aGameUsing(others)], offTheList)).toEqual([
      `${anAbilityInWords(key)} (of any realm) was used in none of the 1 games (of all 1, bot and scripted) its realms played`,
    ]);
  });

  test('"cannot act" passes unused; it fails if a game shows it used, or if its rule no longer holds it back', () => {
    const used = aGameUsing([...EVERY_ONE_BUT_THE_LIST, 'zeal-of-an-undead-realm']);
    expect(theAbilitiesTheGamesFailOn([used])).toEqual([
      'zeal of an undead realm (of the Undead realms) is listed as "cannot act", but was used in 1 of the 1 games (of all 1, bot and scripted) its realms played: it leaves the list',
    ]);
    const itActsNow: Partial<Record<AlignmentAbilitySlug, WhyTheGamesNeedNotShowAnAbility>> = {
      ...THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW,
      'zeal-of-an-undead-realm': { why: 'cannot act', reason: 'a made-up reason', stillHolds: () => false },
    };
    expect(theAbilitiesTheGamesFailOn([aGameUsing(EVERY_ONE_BUT_THE_LIST)], itActsNow)).toEqual([
      'zeal of an undead realm (of the Undead realms) is listed as "cannot act" (a made-up reason), but its rule no longer holds it back',
    ]);
    // today's rule holds it back: an Undead realm's zeal is 0%, and its discoveries add none (R-213)
    expect(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW['zeal-of-an-undead-realm'].stillHolds()).toBe(true);
  });

  test('"cannot act" has no exception since R-213: an Orcish Undead realm\'s zeal fails as any other\'s', () => {
    // War Chants (an Orcish heritage) no longer adds its share to an Undead realm's 0% (R-213), so its zeal used by an
    // Orcish Undead realm fails the run as any other's would
    const zeal: AlignmentAbilitySlug = 'zeal-of-an-undead-realm';
    const aGameWhereAnUndeadRealmOf = (race: string, zealous: number): { stats: Stats } => {
      const realms = [...REALMS.filter((r) => r.alignment !== 'Undead'), { realm: 90, alignment: 'Undead', race }];
      const uses: Partial<Record<AlignmentAbilitySlug, Record<number, number>>> = {};
      for (const key of EVERY_ONE_BUT_THE_LIST) {
        const seat = seatOf(key);
        uses[key] = { [seat?.alignment === 'Undead' ? 90 : (seat?.realm ?? -1)]: 1 };
      }
      uses[zeal] = { 90: zealous };
      return { stats: theBotsStatisticsOfTheAbilities(realms, uses) };
    };
    expect(
      theAbilitiesTheGamesFailOn([aGameWhereAnUndeadRealmOf('Orcish', 2), aGameWhereAnUndeadRealmOf('Elven', 0)]),
    ).toEqual([
      'zeal of an undead realm (of the Undead realms) is listed as "cannot act", but was used in 1 of the 2 games (of all 2, bot and scripted) its realms played: it leaves the list',
    ]);
  });

  test('an ability unused, and not on the list, fails', () => {
    const shorter = Object.fromEntries(
      Object.entries(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW).filter(([k]) => k !== 'the-league-hires-best'),
    );
    expect(theAbilitiesTheGamesFailOn([aGameUsing(EVERY_ONE_BUT_THE_LIST)], shorter)).toEqual([
      'the league hires best (of the Neutral realms) was used in none of the 1 games (of all 1, bot and scripted) its realms played',
    ]);
  });

  test('an ability "shown by its scenario" passes with no game showing it, and stays on the list when one does', () => {
    const key = 'an-undead-hero-is-undead-in-personal-combat';
    const shownByItsScenario: Partial<Record<AlignmentAbilitySlug, WhyTheGamesNeedNotShowAnAbility>> = {
      ...THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW,
      [key]: { why: 'shown by its scenario', scenario: 'an-undead-king-fights-a-duel-before-a-battle' },
    };
    const others = without(key);
    expect(theAbilitiesTheGamesFailOn([aGameUsing(others)], shownByItsScenario)).toEqual([]);
    expect(theAbilitiesTheGamesFailOn([aGameUsing([...others, key]), aGameUsing(others)], shownByItsScenario)).toEqual(
      [],
    );
  });

  test('a game where no realm of an alignment plays shows none of its abilities used', () => {
    const noUndead = theBotsStatisticsOfTheAbilities(
      REALMS.filter((r) => r.alignment !== 'Undead'),
      {},
    );
    const fails = theAbilitiesTheGamesFailOn([{ stats: noUndead }]);
    expect(fails).toContain(
      'bind the bones (of the Undead realms) was used in none of the 0 games (of all 1, bot and scripted) its realms played',
    );
  });
});

describe("the check's list", () => {
  test(`"cannot act" only shrinks: no more than its one (by the answer of 28 November; B-09f took the Evil waiver, B-09i the Druidic one and the home of the wild, B-09k the League’s stand-in, B-31's sweep the risen dead's)`, () => {
    // by the maintainers' answer (BOT-S3, A13): the Undead zeal (the set-up abilities need no entry; the League's stand-in
    // left when the bots began to hire bands, B-09k item 10, and the risen dead's when the count read their refusal)
    const THE_ONE = ['zeal-of-an-undead-realm'];
    const extra = Object.entries(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW)
      .filter(([k, e]) => e.why !== 'shown by its scenario' && !THE_ONE.includes(k))
      .map(([k]) => k);
    expect(extra, `entries added to the list: ${extra.join(', ')}`).toEqual([]);
  });

  test('"shown by its scenario": each ability the games showed in only one or two games (a maintainer\'s answer of 1 December)', () => {
    // B-17au: an Undead hero in a duel (the deathless march went in B-09g), which B-17j2's play
    // left in none of set B's games; and a Good realm's zeal, which R-262 left to a zeal discovery alone; and R-275's
    // refusal of an alliance with an Evil or Undead realm, which the bots never seek (B-09c2 item 8); and a Divine
    // realm's zeal, which R-262 left to a zeal discovery alone (B-09d); and a Divine realm's crusade, its two orders and its
    // Holy defence, which the bots seldom show (B-09d item 8); and its heroes' Hounds of God and Holy wrath, and its Last Rites (B-09e); and an Evil realm's
    // zeal, which R-262 left to a zeal discovery alone (B-09f); and an Evil king's Night Attack, which the bots never give
    // (R-312, B-09f); and the standing dead, which the bots never leave to garrison a barrow (R-341, B-09h); and a
    // Druidic realm's zeal, which R-262 left to a zeal discovery alone (R-351, B-09i), and a Pagan realm's (B-09j), and a
    // Neutral realm's (B-09k), and Condottieri, which needs a band a Neutral realm hired (B-09k); and Lichdom (R-342), which needs
    // an Undead king slain while his realm holds a barrow, and B-09i's games show in none; and the soul taken (R-344),
    // which needs an Undead hero to slay a Divine hero, and B-51's games show in none of set B; and the fallen rise Undead
    // (R-489), which needs an Undead realm's mage beside a body it may raise; and the risen dead's refusal, which only a
    // realm that isn't Undead meets and the bots strike out (B-31's sweep)
    expect(THE_SCENARIOS_THAT_SHOW_THE_ABILITIES_THE_GAMES_SHOW_RARELY).toEqual([
      { key: 'holy-defence', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'a-divine-realms-hosts-on-crusade', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'hounds-of-god', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'the-last-rites', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'holy-wrath', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'zeal-of-a-divine-realm', scenario: 'a-divine-realm-with-sacred-oaths-is-attacked-on-many-fronts' },
      { key: 'zeal-of-a-good-realm', scenario: 'a-good-realm-with-righteous-fervour-is-attacked-on-many-fronts' },
      {
        key: 'zeal-of-a-druidic-realm',
        scenario: 'a-druidic-realm-with-thornwalls-is-attacked-on-many-fronts-in-the-woods',
      },
      { key: 'zeal-of-a-neutral-realm', scenario: 'an-orcish-neutral-realm-with-war-chants-attacks-on-many-fronts' },
      {
        key: 'zeal-of-a-pagan-realm',
        scenario: 'a-pagan-realm-with-blood-runes-is-attacked-on-many-fronts-in-the-woods',
      },
      { key: 'zeal-of-an-evil-realm', scenario: 'an-orcish-evil-realm-with-war-chants-attacks-on-many-fronts' },
      { key: 'lichdom', scenario: 'an-undead-king-slain-in-a-duel-rises-at-a-barrow-his-realm-holds' },
      { key: 'the-soul-is-taken', scenario: 'an-undead-hero-slays-a-divine-hero-in-a-duel-and-takes-his-soul' },
      { key: 'the-fallen-rise-undead', scenario: 'an-undead-realms-hero-raises-a-fallen-hero-who-rises-undead' },
      { key: 'the-standing-dead', scenario: 'an-undead-realms-skeletons-garrison-a-barrow-it-holds' },
      { key: 'the-rite-of-supplanting', scenario: 'a-pagan-realm-supplants-another-pagan-realms-ritual-site' },
      {
        key: 'the-rite-of-the-ley',
        scenario: 'a-pagan-hero-steps-along-the-ley-to-another-ritual-site-of-his-realm',
      },
      { key: 'the-league-hires-best', scenario: 'a-neutral-realm-hires-a-mercenary-band-at-its-discount' },
      {
        key: 'deserters-turn-mercenary',
        scenario: 'a-neutral-realm-wins-on-many-fronts-and-the-beaten-deserters-turn-mercenary',
      },
      { key: 'condottieri', scenario: 'a-neutral-realms-hired-bands-fight-as-condottieri' },
      {
        key: 'the-risen-dead-follow-only-the-undead',
        scenario: 'an-evil-realms-hero-hands-his-risen-dead-to-a-living-comrade',
      },
      {
        key: 'an-undead-hero-is-undead-in-personal-combat',
        scenario: 'an-undead-king-fights-a-duel-before-a-battle',
      },
      { key: 'proclaim-crusade', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'end-crusade', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'night-attack', scenario: 'an-evil-king-strikes-a-neighbour-by-night' },
      {
        key: 'a-good-realm-allies-with-no-evil-or-undead-realm',
        scenario: 'a-good-realm-refuses-an-evil-realms-alliance',
      },
      {
        key: 'a-good-realm-and-its-ally-defend-each-others-land',
        scenario: 'a-good-general-on-defend-rides-out-to-his-allys-province-and-fights-there',
      },
      {
        key: 'a-good-realm-and-its-ally-fight-harder-defending-each-others-land',
        scenario: 'a-good-general-on-defend-rides-out-to-his-allys-province-and-fights-there',
      },
    ]);
  });

  test("each named scenario it names is there and requires its ability's own use in every run", async () => {
    for (const shown of THE_SCENARIOS_THAT_SHOW_THE_ABILITIES_THE_GAMES_SHOW_RARELY) {
      const s = ((await import(scenarioFile(shown.scenario))) as { default: Scenario }).default;
      expect(whatAnAbilitysScenarioLacks(shown, s), shown.scenario).toBeNull();
    }
  });

  test("an ability's scenario that is missing, requires another figure, or only in some run, fails", () => {
    const entry = {
      key: 'the-league-hires-best',
      scenario: 'a-neutral-realm-hires-a-mercenary-band-at-its-discount',
    } as const;
    const own = `${ABILITY_USED}the-league-hires-best`;
    expect(whatAnAbilitysScenarioLacks(entry, { requires: [{ figure: own, in: 'every run' }] })).toBeNull();
    expect(whatAnAbilitysScenarioLacks(entry, undefined)).toBe(
      'The scenario "a-neutral-realm-hires-a-mercenary-band-at-its-discount" is to show the league hires best used, but it isn\'t there.',
    );
    const lacks =
      'The scenario "a-neutral-realm-hires-a-mercenary-band-at-its-discount" is to show the league hires best used, but doesn\'t require "bots: ability used: the-league-hires-best" in every run.';
    expect(whatAnAbilitysScenarioLacks(entry, { requires: [{ figure: 'chases: caught', in: 'every run' }] })).toBe(
      lacks,
    );
    expect(whatAnAbilitysScenarioLacks(entry, { requires: [{ figure: own, in: 'some run' }] })).toBe(lacks);
    expect(whatAnAbilitysScenarioLacks(entry, {})).toBe(lacks);
  });

  test('a "shown by its scenario" entry\'s scenario that is missing, or requires another figure, fails', () => {
    const shown = {
      key: 'night-attack',
      scenario: 'an-evil-king-strikes-a-neighbour-by-night',
    } as const;
    const own = `${ABILITY_USED}night-attack`;
    expect(whatAnAbilitysScenarioLacks(shown, { requires: [{ figure: own, in: 'every run' }] })).toBeNull();
    expect(whatAnAbilitysScenarioLacks(shown, undefined)).toBe(
      `The scenario "an-evil-king-strikes-a-neighbour-by-night" is to show ${anAbilityInWords('night-attack')} used, but it isn't there.`,
    );
    expect(whatAnAbilitysScenarioLacks(shown, { requires: [{ figure: 'chases: caught', in: 'every run' }] })).toBe(
      `The scenario "an-evil-king-strikes-a-neighbour-by-night" is to show ${anAbilityInWords('night-attack')} used, but doesn't require "bots: ability used: night-attack" in every run.`,
    );
  });

  test("the report's 'what isn't measured yet' names every entry, those shown by their scenario first", () => {
    const lines = whatIsNotMeasuredYet();
    expect(lines).toHaveLength(Object.keys(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW).length);
    expect(lines[0]).toMatch(/^holy defence: shown by the scenario /);
    expect(lines).toContain(
      `${anAbilityInWords('the-risen-dead-follow-only-the-undead')}: shown by the scenario "an-evil-realms-hero-hands-his-risen-dead-to-a-living-comrade" in every run, whatever the games show`,
    );
    expect(lines).toContain(
      'the league hires best: shown by the scenario "a-neutral-realm-hires-a-mercenary-band-at-its-discount" in every run, whatever the games show',
    );
    expect(lines).toContain(
      `${anAbilityInWords('night-attack')}: shown by the scenario "an-evil-king-strikes-a-neighbour-by-night" in every run, whatever the games show`,
    );
    expect(lines.at(-1)).toMatch(/^zeal of an undead realm: cannot act, an Undead realm's zeal is 0%/);
  });
});
