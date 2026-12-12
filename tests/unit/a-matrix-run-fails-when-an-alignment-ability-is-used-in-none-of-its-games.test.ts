// The ability check (B-17e, BOT-S3: tools/the-seeded-games-their-setup-and-their-figures/the-check-that-every-alignment-ability-is-used-in-some-game.ts):
// after a run, every alignment ability is used in some game, or is on the list (a stand-in with its row, or "cannot
// act" with its reason, or "shown by its scenario"); a missing one fails the run, naming it; a stand-in or "cannot act"
// seen used fails too, so those only shrink, while "shown by its scenario" stays whatever the games show. The made-up games' figures go through B-17d's sums (theBotsStatisticsOfTheAbilities), as the run's do.
// Level 1 (unit): the check is a pure function of the run's statistics; the matrix plays it only as a whole (its proof
// is the planted run in the pull request), and can't show each case. Every input is pinned: no seed reaches it.
import { describe, expect, test } from 'vitest';
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { scenarioFile, type Scenario } from '../../tools/balance/scenario.ts';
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
  THE_SCENARIOS_THE_STAND_INS_NAME,
  theAbilitiesTheGamesFailOn,
  whatAStandInsScenarioLacks,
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

  test('a stand-in passes unused, and fails once a game shows it used: it leaves the list', () => {
    expect(theAbilitiesTheGamesFailOn([aGameUsing(EVERY_ONE_BUT_THE_LIST)])).toEqual([]);
    const used = aGameUsing([...EVERY_ONE_BUT_THE_LIST, 'the-neutral-mercenary-discount']);
    expect(theAbilitiesTheGamesFailOn([used, aGameUsing(EVERY_ONE_BUT_THE_LIST)])).toEqual([
      'the neutral mercenary discount (of the Neutral realms) was used in 1 of the 2 games (of all 2, bot and scripted) its realms played: it leaves the stand-in list (KD-528)',
    ]);
  });

  test('"cannot act" passes unused; it fails if a game shows it used, or if its rule no longer holds it back', () => {
    const used = aGameUsing([...EVERY_ONE_BUT_THE_LIST, 'zeal-of-an-undead-realm']);
    expect(theAbilitiesTheGamesFailOn([used])).toEqual([
      // its realm is Human: beyond KD-483's exception
      'zeal of an undead realm (of the Undead realms) is listed as "cannot act", but was used in 1 of the 1 games (of all 1, bot and scripted) its realms played, beyond its known exception (KD-483: an Orcish Undead realm\'s War Chants): it leaves the list',
    ]);
    const itActsNow: Partial<Record<AlignmentAbilitySlug, WhyTheGamesNeedNotShowAnAbility>> = {
      ...THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW,
      'zeal-of-an-undead-realm': { why: 'cannot act', reason: 'a made-up reason', stillHolds: () => false },
    };
    expect(theAbilitiesTheGamesFailOn([aGameUsing(EVERY_ONE_BUT_THE_LIST)], itActsNow)).toEqual([
      'zeal of an undead realm (of the Undead realms) is listed as "cannot act" (a made-up reason), but its rule no longer holds it back',
    ]);
    // today's rule holds it back: an Undead realm's zeal is 0%
    expect(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW['zeal-of-an-undead-realm'].stillHolds()).toBe(true);
  });

  test("\"cannot act\"'s known exception (KD-483): an Orcish Undead realm's zeal passes, any other Undead realm's fails", () => {
    // War Chants (an Orcish heritage) adds its share to the Undead creed's 0%: the one way an Undead realm's host can
    // fight in zeal, so its use by an Orcish Undead realm is the exception, and by any other race is not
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
    expect(theAbilitiesTheGamesFailOn([aGameWhereAnUndeadRealmOf('Orcish', 2)])).toEqual([]);
    expect(
      theAbilitiesTheGamesFailOn([aGameWhereAnUndeadRealmOf('Orcish', 2), aGameWhereAnUndeadRealmOf('Elven', 1)]),
    ).toEqual([
      'zeal of an undead realm (of the Undead realms) is listed as "cannot act", but was used in 1 of the 2 games (of all 2, bot and scripted) its realms played, beyond its known exception (KD-483: an Orcish Undead realm\'s War Chants): it leaves the list',
    ]);
    // the exception holds while War Chants is the one share of zeal an Undead realm can hold, and only an Orcish one
    expect(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW[zeal].knownException.stillTheOnlyWay()).toBe(true);
  });

  test('an ability counted by no use, or unused, and not on the list, fails', () => {
    const shorter = Object.fromEntries(
      Object.entries(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW).filter(
        ([k]) => k !== 'home-of-the-wild' && k !== 'the-neutral-mercenary-discount',
      ),
    );
    expect(theAbilitiesTheGamesFailOn([aGameUsing(EVERY_ONE_BUT_THE_LIST)], shorter)).toEqual([
      'home of the wild (of the Druidic realms) is counted by no use (not countable yet), and is not on the stand-in list',
      'the neutral mercenary discount (of the Neutral realms) was used in none of the 1 games (of all 1, bot and scripted) its realms played',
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
      'harvest the field (of the Undead realms) was used in none of the 0 games (of all 1, bot and scripted) its realms played',
    );
  });
});

describe("the check's list", () => {
  test('its stand-ins and "cannot act" only shrink: no more than their five (three by the answer of 28 November, three a tooling choice; B-09f took the Evil waiver)', () => {
    // by the maintainers' answer (BOT-S3, A13): the mercenary discount's scenario and the Undead zeal (the set-up
    // abilities need no entry); by the run's tooling choice, put to a maintainer: the three with no scenario yet
    const THE_FIVE = [
      'the-neutral-mercenary-discount',
      'zeal-of-an-undead-realm',
      'the-risen-dead-follow-only-the-undead',
      'creatures-follow-without-a-druid',
      'home-of-the-wild',
    ];
    const extra = Object.entries(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW)
      .filter(([k, e]) => e.why !== 'shown by its scenario' && !THE_FIVE.includes(k))
      .map(([k]) => k);
    expect(extra, `entries added to the list: ${extra.join(', ')}`).toEqual([]);
  });

  test('"shown by its scenario": each ability the games showed in only one or two games (a maintainer\'s answer of 1 December)', () => {
    // B-17au: the deathless march (set B's base: 2 of 36 games), and an Undead hero in a duel, which B-17j2's play
    // left in none of set B's games; and a Good realm's zeal, which R-262 left to a zeal discovery alone; and R-275's
    // refusal of an alliance with an Evil or Undead realm, which the bots never seek (B-09c2 item 8); and a Divine
    // realm's zeal, which R-262 left to a zeal discovery alone (B-09d); and a Divine realm's crusade, its two orders and its
    // Holy defence, which the bots seldom show (B-09d item 8); and its heroes' Hounds of God and Holy wrath, and its Last Rites (B-09e); and an Evil realm's
    // zeal, which R-262 left to a zeal discovery alone (B-09f); and an Evil king's Night Attack, which the bots never give
    // (R-312, B-09f)
    expect(THE_SCENARIOS_THAT_SHOW_THE_ABILITIES_THE_GAMES_SHOW_RARELY).toEqual([
      { key: 'holy-defence', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'a-divine-realms-hosts-on-crusade', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'hounds-of-god', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'the-last-rites', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'holy-wrath', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
      { key: 'zeal-of-a-divine-realm', scenario: 'a-divine-realm-with-sacred-oaths-is-attacked-on-many-fronts' },
      { key: 'zeal-of-a-good-realm', scenario: 'a-good-realm-with-righteous-fervour-is-attacked-on-many-fronts' },
      { key: 'zeal-of-an-evil-realm', scenario: 'an-orcish-evil-realm-with-war-chants-attacks-on-many-fronts' },
      { key: 'the-deathless-march', scenario: 'a-beaten-skeletal-host-with-no-road-out-stands-its-ground' },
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
    ]);
  });

  test("each named scenario it names is there and requires its ability's own use in every run", async () => {
    expect(THE_SCENARIOS_THE_STAND_INS_NAME).toEqual([
      { key: 'the-neutral-mercenary-discount', scenario: 'a-neutral-realm-hires-a-mercenary-band-at-its-discount' },
    ]);
    for (const standIn of [
      ...THE_SCENARIOS_THE_STAND_INS_NAME,
      ...THE_SCENARIOS_THAT_SHOW_THE_ABILITIES_THE_GAMES_SHOW_RARELY,
    ]) {
      const s = ((await import(scenarioFile(standIn.scenario))) as { default: Scenario }).default;
      expect(whatAStandInsScenarioLacks(standIn, s), standIn.scenario).toBeNull();
    }
  });

  test("a stand-in's scenario that is missing, requires another figure, or only in some run, fails", () => {
    const standIn = {
      key: 'the-neutral-mercenary-discount',
      scenario: 'a-neutral-realm-hires-a-mercenary-band-at-its-discount',
    } as const;
    const own = `${ABILITY_USED}the-neutral-mercenary-discount`;
    expect(whatAStandInsScenarioLacks(standIn, { requires: [{ figure: own, in: 'every run' }] })).toBeNull();
    expect(whatAStandInsScenarioLacks(standIn, undefined)).toBe(
      'The scenario "a-neutral-realm-hires-a-mercenary-band-at-its-discount" is to show the neutral mercenary discount used, but it isn\'t there.',
    );
    const lacks =
      'The scenario "a-neutral-realm-hires-a-mercenary-band-at-its-discount" is to show the neutral mercenary discount used, but doesn\'t require "bots: ability used: the-neutral-mercenary-discount" in every run.';
    expect(whatAStandInsScenarioLacks(standIn, { requires: [{ figure: 'chases: caught', in: 'every run' }] })).toBe(
      lacks,
    );
    expect(whatAStandInsScenarioLacks(standIn, { requires: [{ figure: own, in: 'some run' }] })).toBe(lacks);
    expect(whatAStandInsScenarioLacks(standIn, {})).toBe(lacks);
  });

  test('a "shown by its scenario" entry\'s scenario that is missing, or requires another figure, fails', () => {
    const shown = {
      key: 'the-deathless-march',
      scenario: 'a-beaten-skeletal-host-with-no-road-out-stands-its-ground',
    } as const;
    const own = `${ABILITY_USED}the-deathless-march`;
    expect(whatAStandInsScenarioLacks(shown, { requires: [{ figure: own, in: 'every run' }] })).toBeNull();
    expect(whatAStandInsScenarioLacks(shown, undefined)).toBe(
      'The scenario "a-beaten-skeletal-host-with-no-road-out-stands-its-ground" is to show the deathless march used, but it isn\'t there.',
    );
    expect(whatAStandInsScenarioLacks(shown, { requires: [{ figure: 'chases: caught', in: 'every run' }] })).toBe(
      'The scenario "a-beaten-skeletal-host-with-no-road-out-stands-its-ground" is to show the deathless march used, but doesn\'t require "bots: ability used: the-deathless-march" in every run.',
    );
  });

  test("the report's 'what isn't measured yet' names every entry, the stand-ins first, each with its row", () => {
    const lines = whatIsNotMeasuredYet();
    expect(lines).toHaveLength(Object.keys(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW).length);
    expect(lines[0]).toBe(
      "home of the wild: no scenario yet, until the strength ladder's units line names its side, and the count reads it there (KD-533)",
    );
    expect(lines).toContain(
      'the neutral mercenary discount: shown by the scenario "a-neutral-realm-hires-a-mercenary-band-at-its-discount", until the bots hire mercenary bands (KD-528)',
    );
    expect(lines).toContain(
      'the deathless march: shown by the scenario "a-beaten-skeletal-host-with-no-road-out-stands-its-ground" in every run, whatever the games show',
    );
    expect(lines.at(-1)).toMatch(/^zeal of an undead realm: cannot act, an Undead realm's zeal is 0%/);
  });
});
