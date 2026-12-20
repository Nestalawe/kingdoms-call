// The ability check (B-17e, BOT-S3): after a run of the balance matrix, every alignment ability is used in at least
// one of its games, or is on THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW: a missing one fails the run, naming the ability.
// It reads the bots' statistics (B-17d: the-bots-statistics-by-realm-summed-by-alignment-and-race.ts), each ability's
// uses for the bot realms of its alignment, from the count by key (B-17c). A set-up ability counts as used when the
// world is made with it (the count's 'the set-up').
//
// The list (A13, a maintainer's answer of 28 November), meant to empty (A2):
// - a stand-in: an ability the games don't show used yet, each with its backlog row and, where there is one, the named
//   scenario that shows it used (a required scenario: run.ts plays it with every run, and it fails the run if it
//   misses). An entry seen used in the games fails the run too, so it leaves the list: the list only shrinks;
// - "cannot act": an ability whose rule holds it back, with the maintainer's line as its reason, and the check that
//   it still does (a change to its number, or to the row's word that its discoveries add none, fails the run);
// - "shown by its scenario": an ability the games show in only one or two games, with the required named scenario that
//   shows it used in every run (a maintainer's answer of 1 December). It passes whether or not the games show it: it is
//   the guard against their luck, so it names no backlog row and stays on the list when a game shows it.
// It only reads: no game plays differently for it (BOT-S5).
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { anAbilityInWords } from './labels.ts';
import { valueOf, type Stats } from './stats.ts';
import {
  ABILITY_USED,
  THE_ABILITY_KEYS,
  theBaseOfAnAbilitysFigure,
} from './the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import { howAnAbilitysUseIsCounted } from './the-count-of-each-alignment-abilitys-use-by-its-key.ts';

/** The named scenarios that show an ability the games show only rarely (tests/balance/scenarios/), each a required
 *  one. */
export type AScenarioThatShowsARareAbility =
  | 'an-undead-king-fights-a-duel-before-a-battle'
  | 'a-good-realm-with-righteous-fervour-is-attacked-on-many-fronts'
  | 'a-divine-realm-with-sacred-oaths-is-attacked-on-many-fronts'
  | 'an-orcish-evil-realm-with-war-chants-attacks-on-many-fronts'
  | 'an-orcish-neutral-realm-with-war-chants-attacks-on-many-fronts'
  | 'a-neutral-realms-hired-bands-fight-as-condottieri'
  | 'a-druidic-realm-with-thornwalls-is-attacked-on-many-fronts-in-the-woods'
  | 'a-pagan-realm-with-blood-runes-is-attacked-on-many-fronts-in-the-woods'
  | 'a-pagan-realm-supplants-another-pagan-realms-ritual-site'
  | 'a-pagan-hero-steps-along-the-ley-to-another-ritual-site-of-his-realm'
  | 'a-good-realm-refuses-an-evil-realms-alliance'
  | 'a-good-general-on-defend-rides-out-to-his-allys-province-and-fights-there'
  | 'a-divine-realm-on-crusade-holds-its-holy-ground'
  | 'an-evil-king-strikes-a-neighbour-by-night'
  | 'an-undead-realms-skeletons-garrison-a-barrow-it-holds'
  | 'an-undead-king-slain-in-a-duel-rises-at-a-barrow-his-realm-holds'
  | 'an-undead-hero-slays-a-divine-hero-in-a-duel-and-takes-his-soul'
  | 'an-undead-realms-hero-raises-a-fallen-hero-who-rises-undead'
  | 'a-neutral-realm-hires-a-mercenary-band-at-its-discount'
  | 'a-neutral-realm-wins-on-many-fronts-and-the-beaten-deserters-turn-mercenary';

/** The named scenarios a stand-in may name (tests/balance/scenarios/), each a required one: any of the above. None does
 *  today: the League's stand-in left in B-09k item 10, when the bots began to hire bands, for "shown by its scenario". */
export type AStandInsScenario = AScenarioThatShowsARareAbility;

/** Why the matrix's games need not show an ability used. */
export type WhyTheGamesNeedNotShowAnAbility =
  | {
      readonly why: 'a stand-in';
      /** The named scenario that shows it used, or none yet. */
      readonly scenario: AStandInsScenario | 'no scenario yet';
      /** Its backlog row, which empties its entry. */
      readonly row: `KD-${number}`;
      /** What the row does, in game terms. */
      readonly until: string;
    }
  | {
      readonly why: 'cannot act';
      /** The maintainer's line. */
      readonly reason: string;
      /** Whether its rule still holds it back. */
      readonly stillHolds: () => boolean;
    }
  | {
      readonly why: 'shown by its scenario';
      /** The required named scenario that shows it used in every run. */
      readonly scenario: AScenarioThatShowsARareAbility;
    };

/** An Undead realm's zeal row, as content holds it: its chance and whether its discoveries add none (R-213). A
 *  change to either is what the check is for. */
const theRowOfAnUndeadRealmsZeal: { readonly theChance: number; readonly itsDiscoveriesAddNone: boolean } = {
  theChance: ALIGNMENT_ABILITIES['zeal-of-an-undead-realm'].theNumbers.theChanceOfZeal.value,
  itsDiscoveriesAddNone: ALIGNMENT_ABILITIES['zeal-of-an-undead-realm'].itsDiscoveriesAddNoZeal,
};

/** The abilities the matrix's games need not show used, by key: the only list the check passes. */
export const THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW = {
  // B-09k item 10: the bots hire mercenary bands now, but a band a Neutral realm's hero can reach stands
  // in few games, so its scenario keeps showing the League's price in every run
  'the-league-hires-best': {
    why: 'shown by its scenario',
    scenario: 'a-neutral-realm-hires-a-mercenary-band-at-its-discount',
  },
  'the-risen-dead-follow-only-the-undead': {
    why: 'a stand-in',
    scenario: 'no scenario yet',
    row: 'KD-529',
    until: 'the count reads its use from its act, not the risen dead the heroes lead',
  },
  'an-undead-hero-is-undead-in-personal-combat': {
    why: 'shown by its scenario',
    scenario: 'an-undead-king-fights-a-duel-before-a-battle',
  },
  // R-262: a Good realm's own zeal is 0%, so only a zeal discovery stirs it, and the bots seldom take one
  'zeal-of-a-good-realm': {
    why: 'shown by its scenario',
    scenario: 'a-good-realm-with-righteous-fervour-is-attacked-on-many-fronts',
  },
  // R-262 (B-09d): a Divine realm's own zeal is 0%, so only a zeal discovery (Sacred Oaths) stirs it, and the bots
  // seldom take one
  'zeal-of-a-divine-realm': {
    why: 'shown by its scenario',
    scenario: 'a-divine-realm-with-sacred-oaths-is-attacked-on-many-fronts',
  },
  // R-262 (B-09f): an Evil realm's own zeal is 0%, so only a zeal discovery (War Chants, an Orcish heritage's, when
  // attacking) stirs it, and the bots seldom take one
  'zeal-of-an-evil-realm': {
    why: 'shown by its scenario',
    scenario: 'an-orcish-evil-realm-with-war-chants-attacks-on-many-fronts',
  },
  // R-262 (B-09k item 1): a Neutral realm's own zeal is 0%, so only a zeal discovery (War Chants, an Orcish heritage's,
  // when attacking) stirs it, and the bots seldom take one
  'zeal-of-a-neutral-realm': {
    why: 'shown by its scenario',
    scenario: 'an-orcish-neutral-realm-with-war-chants-attacks-on-many-fronts',
  },
  // B-09k item 6 (R-393): a company fights as condottieri only once a Neutral realm has hired a band, which the bots
  // seldom do
  condottieri: {
    why: 'shown by its scenario',
    scenario: 'a-neutral-realms-hired-bands-fight-as-condottieri',
  },
  // R-386 (B-09k item 8): a deserter turns mercenary only when a Neutral side beats a company already Green that then
  // loses a step, and the bots seldom lead Green companies into a lost battle
  'deserters-turn-mercenary': {
    why: 'shown by its scenario',
    scenario: 'a-neutral-realm-wins-on-many-fronts-and-the-beaten-deserters-turn-mercenary',
  },
  // R-262, R-351 (B-09i): a Druidic realm's own zeal is 0%, so only a zeal discovery (Thornwalls, in forest or jungle)
  // stirs it, and the bots seldom take one
  'zeal-of-a-druidic-realm': {
    why: 'shown by its scenario',
    scenario: 'a-druidic-realm-with-thornwalls-is-attacked-on-many-fronts-in-the-woods',
  },
  // R-262 (B-09j item 1): a Pagan realm's own zeal is 0%, so only a zeal discovery (Blood Runes, in forest, jungle or
  // mountain) stirs it, and the bots seldom take one
  'zeal-of-a-pagan-realm': {
    why: 'shown by its scenario',
    scenario: 'a-pagan-realm-with-blood-runes-is-attacked-on-many-fronts-in-the-woods',
  },
  // R-371 (B-09j item 3): the Rite of Supplanting needs two Pagan realms, one holding a site the other woke, which the
  // games seldom deal
  'the-rite-of-supplanting': {
    why: 'shown by its scenario',
    scenario: 'a-pagan-realm-supplants-another-pagan-realms-ritual-site',
  },
  // R-380, R-381 (B-09j item 9): the Rite of the Ley needs two woken sites usable by one realm and a hero at one of them
  // leading a host toward a foe, which the games seldom deal
  'the-rite-of-the-ley': {
    why: 'shown by its scenario',
    scenario: 'a-pagan-hero-steps-along-the-ley-to-another-ritual-site-of-his-realm',
  },
  // R-275 (B-09c2 item 8): no bot seeks an alliance its creeds forbid, and no new game holds one, so only a scenario
  // shows the refusal
  'a-good-realm-allies-with-no-evil-or-undead-realm': {
    why: 'shown by its scenario',
    scenario: 'a-good-realm-refuses-an-evil-realms-alliance',
  },
  // R-277 (B-09c2 items 10 and 11): they need a Good general on Defend beside his ally's land as a realm at war with both
  // marches into it, which the games seldom deal
  'a-good-realm-and-its-ally-defend-each-others-land': {
    why: 'shown by its scenario',
    scenario: 'a-good-general-on-defend-rides-out-to-his-allys-province-and-fights-there',
  },
  'a-good-realm-and-its-ally-fight-harder-defending-each-others-land': {
    why: 'shown by its scenario',
    scenario: 'a-good-general-on-defend-rides-out-to-his-allys-province-and-fights-there',
  },
  // B-09d: the bots crusade first against an Evil or Undead realm, where Smite the Unholy's better factor counts alone
  // (R-285), and end a crusade only when they can't pay it; Holy defence needs a fight on holy ground, the Hounds of God
  // and Holy wrath (B-09e) a crusader's hunt and fight, the Last Rites a company killed on holy ground. One scenario
  // shows the seven
  'proclaim-crusade': { why: 'shown by its scenario', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
  'end-crusade': { why: 'shown by its scenario', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
  'a-divine-realms-hosts-on-crusade': {
    why: 'shown by its scenario',
    scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground',
  },
  'holy-defence': { why: 'shown by its scenario', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
  'hounds-of-god': { why: 'shown by its scenario', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
  'holy-wrath': { why: 'shown by its scenario', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
  'the-last-rites': { why: 'shown by its scenario', scenario: 'a-divine-realm-on-crusade-holds-its-holy-ground' },
  // the computer realms never give it (R-312)
  'night-attack': { why: 'shown by its scenario', scenario: 'an-evil-king-strikes-a-neighbour-by-night' },
  // B-09h (R-341): the computer realms never leave skeletons to garrison a barrow or blighted province
  'the-standing-dead': {
    why: 'shown by its scenario',
    scenario: 'an-undead-realms-skeletons-garrison-a-barrow-it-holds',
  },
  // B-09h (R-342, R-343): it needs an Undead king slain while his realm holds a barrow, which the games, as B-09i's
  // play moved them, show in none
  lichdom: {
    why: 'shown by its scenario',
    scenario: 'an-undead-king-slain-in-a-duel-rises-at-a-barrow-his-realm-holds',
  },
  // B-51 (R-344): it needs an Undead realm's hero to slay a Divine realm's hero, which set B's games, as R-431's
  // play moved them, show in none
  'the-soul-is-taken': {
    why: 'shown by its scenario',
    scenario: 'an-undead-hero-slays-a-divine-hero-in-a-duel-and-takes-his-soul',
  },
  // batch C item 8 (R-489): it needs an Undead realm's mage to stand over a body it may raise, which the games may show
  // in few or none
  'the-fallen-rise-undead': {
    why: 'shown by its scenario',
    scenario: 'an-undead-realms-hero-raises-a-fallen-hero-who-rises-undead',
  },
  'zeal-of-an-undead-realm': {
    why: 'cannot act',
    reason:
      'an Undead realm\'s zeal is 0%, so it never rolls ("listed as cannot act", BOT-S3, a maintainer, 28 November), and its discoveries add none (R-213)',
    stillHolds: () => theRowOfAnUndeadRealmsZeal.theChance === 0 && theRowOfAnUndeadRealmsZeal.itsDiscoveriesAddNone,
  },
} as const satisfies Partial<Record<AlignmentAbilitySlug, WhyTheGamesNeedNotShowAnAbility>>;

/** A stand-in and the named scenario it names. */
export interface AStandInsScenarioByItsKey {
  readonly key: AlignmentAbilitySlug;
  readonly scenario: AStandInsScenario;
}
/** An entry of the list and the named scenario it names: a stand-in's, or a "shown by its scenario" entry's. */
export interface AnAbilityAndTheScenarioThatShowsIt {
  readonly key: AlignmentAbilitySlug;
  readonly scenario: AScenarioThatShowsARareAbility;
}
/** The named scenarios the list's stand-ins name, each with its ability: run.ts fails a run if one isn't a required
 *  scenario that requires the ability's own use. */
export const THE_SCENARIOS_THE_STAND_INS_NAME: readonly AStandInsScenarioByItsKey[] = THE_ABILITY_KEYS.flatMap(
  (key) => {
    const e: WhyTheGamesNeedNotShowAnAbility | undefined = (
      THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW as Partial<Record<AlignmentAbilitySlug, WhyTheGamesNeedNotShowAnAbility>>
    )[key];
    return e?.why === 'a stand-in' && e.scenario !== 'no scenario yet' ? [{ key, scenario: e.scenario }] : [];
  },
);
/** The list, read entry by entry (its `satisfies` makes the assignment safe). */
const theListAsItsEntriesAreTyped: Partial<Record<AlignmentAbilitySlug, WhyTheGamesNeedNotShowAnAbility>> =
  THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW;
/** The named scenarios the list's "shown by its scenario" entries name, each with its ability: run.ts fails a run if
 *  one isn't a required scenario that requires the ability's own use in every run, as for a stand-in's. */
export const THE_SCENARIOS_THAT_SHOW_THE_ABILITIES_THE_GAMES_SHOW_RARELY: readonly AnAbilityAndTheScenarioThatShowsIt[] =
  THE_ABILITY_KEYS.flatMap((key) => {
    const e = theListAsItsEntriesAreTyped[key];
    return e?.why === 'shown by its scenario' ? [{ key, scenario: e.scenario }] : [];
  });

/** What a stand-in's scenario (or a "shown by its scenario" entry's) lacks, or null: it must be there and require the
 *  ability's own figure (its use, under the bots' statistics' base) in every run. `found`: the scenario, if it is
 *  there. */
export function whatAStandInsScenarioLacks(
  standIn: AnAbilityAndTheScenarioThatShowsIt,
  found: { readonly requires?: readonly { readonly figure: string; readonly in: string }[] } | undefined,
): string | null {
  const figure = ABILITY_USED + standIn.key;
  if (!found)
    return `The scenario "${standIn.scenario}" is to show ${anAbilityInWords(standIn.key)} used, but it isn't there.`;
  return found.requires?.some((r) => r.figure === figure && r.in === 'every run')
    ? null
    : `The scenario "${standIn.scenario}" is to show ${anAbilityInWords(standIn.key)} used, but doesn't require "${figure}" in every run.`;
}

/** An ability in game terms: its name and its alignment's realms. */
const named = (key: AlignmentAbilitySlug): string =>
  `${anAbilityInWords(key)} (of the ${ALIGNMENT_ABILITIES[key].alignment} realms)`;

/** In how many of `games` the bot realms of the ability's alignment played, and used it (0 for an ability counted by
 *  no use: a stand-in from the state, or not countable yet). */
function theGamesItWasUsedIn(
  games: readonly { stats: Stats }[],
  key: AlignmentAbilitySlug,
): { played: number; used: number } {
  const base = theBaseOfAnAbilitysFigure(key);
  const slice = `${base ?? ''} | by alignment: ${ALIGNMENT_ABILITIES[key].alignment}`;
  let [played, used] = [0, 0];
  for (const g of games) {
    const [sum, count] = valueOf(g.stats, slice);
    if (count > 0) played++;
    if (sum > 0 && base?.startsWith(ABILITY_USED)) used++;
  }
  return { played, used };
}

/** What fails the run, one line an ability: [] if every ability is used in some game of `games`, or is on `list` as
 *  it says. */
export function theAbilitiesTheGamesFailOn(
  games: readonly { stats: Stats }[],
  list: Partial<Record<AlignmentAbilitySlug, WhyTheGamesNeedNotShowAnAbility>> = THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW,
): string[] {
  return THE_ABILITY_KEYS.flatMap((key) => {
    const entry = list[key];
    const { played, used } = theGamesItWasUsedIn(games, key);
    const ofAll = `(of all ${String(games.length)}, bot and scripted)`;
    const inGames = `in ${String(used)} of the ${String(played)} games ${ofAll} its realms played`;
    if (entry?.why === 'shown by its scenario') return [];
    if (entry?.why === 'cannot act') {
      if (!entry.stillHolds())
        return [`${named(key)} is listed as "cannot act" (${entry.reason}), but its rule no longer holds it back`];
      return used ? [`${named(key)} is listed as "cannot act", but was used ${inGames}: it leaves the list`] : [];
    }
    if (entry) return used ? [`${named(key)} was used ${inGames}: it leaves the stand-in list (${entry.row})`] : [];
    const how = howAnAbilitysUseIsCounted(key).by;
    if (how === 'a stand-in from the state' || how === 'not countable yet')
      return [`${named(key)} is counted by no use (${how}), and is not on the stand-in list`];
    return used ? [] : [`${named(key)} was used in none of the ${String(played)} games ${ofAll} its realms played`];
  });
}

/** What isn't measured yet, in game terms: each entry of `list`, the stand-ins first, then those shown by their
 *  scenario, then "cannot act". */
export function whatIsNotMeasuredYet(
  list: Partial<Record<AlignmentAbilitySlug, WhyTheGamesNeedNotShowAnAbility>> = THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW,
): string[] {
  const entries = THE_ABILITY_KEYS.flatMap((key) => {
    const e = list[key];
    return e ? [{ key, e }] : [];
  });
  return [
    ...entries.flatMap(({ key, e }) =>
      e.why === 'a stand-in'
        ? [
            `${anAbilityInWords(key)}: ${e.scenario === 'no scenario yet' ? 'no scenario yet' : `shown by the scenario "${e.scenario}"`}, until ${e.until} (${e.row})`,
          ]
        : [],
    ),
    ...entries.flatMap(({ key, e }) =>
      e.why === 'shown by its scenario'
        ? [`${anAbilityInWords(key)}: shown by the scenario "${e.scenario}" in every run, whatever the games show`]
        : [],
    ),
    ...entries.flatMap(({ key, e }) =>
      e.why === 'cannot act' ? [`${anAbilityInWords(key)}: cannot act, ${e.reason}`] : [],
    ),
  ];
}
