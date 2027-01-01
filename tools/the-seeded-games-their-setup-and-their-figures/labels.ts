// One fixed plain-words label per statistic of the balance matrix, so the balance report reads in game
// terms on its own: "Battles won by the attacker, against an enemy commander" for 'battles: attacker won | by kind:
// pvp'. A statistic's name is its base and, after ' | ', a slice (stats.ts). Every name in the committed baselines, and
// every figure of a named scenario, has a label (tests/unit/balance-report.test.ts, balance-scenario.test.ts): a new
// statistic needs its label here.
import {
  A_GUARDIAN_BEATEN_BY_THE_TURN,
  baseOf,
  THE_FIRST_TURN_A_GUARDIAN_WAS_BEATEN,
  THE_TURN_THE_CLIMB_IS_READ_AT,
} from './stats.ts';
import {
  ABILITY_USED,
  ABILITY_USED_AT_ALL,
  HOLDS_LAND_AT_TURN,
  STILL_IN_THE_GAME_AT_TURN,
  BANDS_HIRED,
  BOUGHT_LAND_SOON_LOST,
  LAND_AT_TURN,
  ATTACKS_AT_POOR_ODDS,
  ATTACKS_AT_THREE_TO_ONE,
  CHARACTERS_AT_TURN,
  CHARACTERS_FOR_EACH_LAND_PROVINCE_AT_TURN,
  CLEARED_A_LAIR_OF_GRADE,
  COMPANIES_AT_TURN,
  PROVINCES_TAKEN_A_TURN,
  SKILL_LEVELS_FOR_EACH_GOLD_OF_TAX_AT_TURN,
  THE_BIGGEST_HOST_AT_TURN,
  THE_TURN_OF_ITS_FIRST_LAIR_CLEARED,
  HEROES_LOST,
  HIRE_ORDERS_FOR_EACH_WANDERER_IT_COULD_PAY,
  KINGS_LOST_TO,
  LIVING_CHARACTERS_AT_TURN_15,
  PRACTICE_ALONE,
  PRACTICE_AT_THE_TOP_OF_THE_SKILL,
  PRACTICE_BESIDE_A_COMRADE_OF_HIS_LEVEL,
  PRACTICE_UNDER_A_MORE_SKILLED_COMRADE,
  WANDERERS_IN_SIGHT_A_TURN,
  WANDERERS_IT_COULD_PAY_A_TURN,
  THE_RECKONINGS_SCORE,
  WON_THE_GAME,
  CASTS_LEFT_UNUSED,
  ROOM_UNDER_THE_CAST_LIMITS,
  GOLD_UNSPENT,
  ORDERS_GIVEN,
  ORDERS_THE_HYGIENE_DROPPED,
  PHASES_WITH_NOTHING_ELSE_TO_DO,
  THE_HYGIENES_DROPS,
  THE_TREASURY_ENDED_A_TURN_EMPTY,
  WARS,
  WARS_WITH_NO_BATTLE,
} from './the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';

/** The label of each base, and whether a figure is per battle, per game, a share…: "Lair fights per game". */
export const BASE_LABELS: Readonly<Record<string, string>> = {
  'battles: attacker won': 'Battles won by the attacker',
  'battles: fought': 'Battles per game',
  'battles: units lost by the attacker': 'Units the attacker lost, per battle',
  'battles: units lost by the defender': 'Units the defender lost, per battle',
  'battles: provinces left unresolved': 'Battles left unresolved at the end of a turn, per game',
  'lairs: attempts': 'Lair fights per game',
  'lairs: cleared': 'Lair fights won by the hero',
  'lairs: hero fled': 'Lair fights the hero fled',
  'lairs: hero killed': 'Lair fights the hero died in',
  'heroes: deaths': 'Characters killed, per game',
  'spells: cast': 'Spells cast, per game',
  'spells: succeeded': 'Spells that worked',
  'realms: gold at turn 10': "A realm's gold at turn 10",
  'realms: gold at turn 20': "A realm's gold at turn 20",
  'realms: gold at the end': "A realm's gold at the end",
  'realms: provinces at turn 10': "A realm's provinces at turn 10",
  'realms: provinces at turn 20': "A realm's provinces at turn 20",
  'realms: provinces at the end': "A realm's provinces at the end",
  'realms: army strength at turn 10': "A realm's army strength at turn 10",
  'realms: army strength at turn 20': "A realm's army strength at turn 20",
  'realms: army strength at the end': "A realm's army strength at the end",
  'items: gained': 'Items found, per game',
  'titles: held at the end': 'Titles held at the end, per game',
  'game: ended': 'Games over within 30 turns',
  'game: length in turns': 'Game length, in turns',
  'chases: Encounter orders': 'Encounter orders, per game',
  'chases: caught': 'Chases that caught their quarry',
  'chases: waited for a battle': 'Chases held up by a battle, per game',
};

/** Why the order hygiene drops a bot's order (economy.ts's runBotOrderHygiene), by its reason's key. */
export const THE_HYGIENES_DROPS_IN_WORDS: Readonly<Record<(typeof THE_HYGIENES_DROPS)[number], string>> = {
  summonTwice: 'a second summoning in a turn',
  overLimit: "a cast beyond the hero's limit in its school",
  hireGone: 'a hire of a hero no longer free',
  hireTwice: 'a second hire of one hero',
  hireElsewhere: 'a hire away from the hero',
  hireUnaffordable: 'a hire the realm could not pay for',
  handoverAllSkeletal: 'a hand-over of skeletal units only',
  practiceCapped: 'practice at the cap, with no one to teach',
  vowForbids: "an order the hero's own vow forbids",
};
const isADrop = (v: string): v is (typeof THE_HYGIENES_DROPS)[number] => v in THE_HYGIENES_DROPS_IN_WORDS;

/** An ability's key in words: 'the-league-hires-best' as "the league hires best". */
export const anAbilityInWords = (key: string): string => key.replaceAll('-', ' ');

/** The label of a base of the bots' statistics, each a figure per bot realm of the slice; undefined if none. */
function theBotsBaseLabel(base: string): string | undefined {
  const after = (start: string) => (base.startsWith(start) ? base.slice(start.length) : null);
  const order = after(ORDERS_GIVEN);
  if (order) return `Orders given of the kind "${order}", per realm a game`;
  const usedAtAll = after(ABILITY_USED_AT_ALL);
  if (usedAtAll) return `Realms that used ${anAbilityInWords(usedAtAll)} at all in the game`;
  if (base === WON_THE_GAME) return 'Realms that won the game (none wins a game not ended by turn 30)';
  if (base === THE_RECKONINGS_SCORE)
    return "The Reckoning's score on the final standings, per realm of a game that ended";
  const landAt = after(HOLDS_LAND_AT_TURN);
  if (landAt)
    return `Realms still holding land (a province not sea) at turn ${landAt} (or the game's last turn, if sooner)`;
  const inAt = after(STILL_IN_THE_GAME_AT_TURN);
  if (inAt)
    return `Realms still in the game (a province or a living character, not conceded) at turn ${inAt} (or the game's last turn, if sooner)`;
  const used = after(ABILITY_USED);
  if (used) return `Uses of ${anAbilityInWords(used)}, per realm a game`;
  if (base === ORDERS_THE_HYGIENE_DROPPED) return 'Orders the hygiene dropped, per realm a game';
  const drop = after(ORDERS_THE_HYGIENE_DROPPED + ': ');
  if (drop)
    return isADrop(drop)
      ? `Orders the hygiene dropped as ${THE_HYGIENES_DROPS_IN_WORDS[drop]}, per realm a game`
      : undefined;
  if (base === PHASES_WITH_NOTHING_ELSE_TO_DO) return "Heroes' phases with nothing else to do, per realm a game";
  const kind = after(PHASES_WITH_NOTHING_ELSE_TO_DO + ': ');
  if (kind)
    return kind === 'left empty'
      ? "Heroes' phases left empty (the turn's Defend), per realm a game"
      : `Heroes' phases padded with "${kind.replaceAll('-', ' ')}", per realm a game`;
  if (base === CASTS_LEFT_UNUSED)
    return 'Casts its heroes could still have made in their phases with nothing else to do, per realm a game';
  if (base === ROOM_UNDER_THE_CAST_LIMITS)
    return "Room under its heroes' cast limits, summed over each hero's schools, per realm a game";
  if (base === WARS) return 'Wars a realm was in, per realm a game';
  if (base === WARS_WITH_NO_BATTLE) return 'Wars in which the two realms never met in battle';
  if (base === BANDS_HIRED) return 'Mercenary bands hired, per realm a game';
  if (base === BOUGHT_LAND_SOON_LOST) return 'Provinces bought with a Trade Pact and lost within three turns';
  const howMuchLandAt = after(LAND_AT_TURN);
  if (howMuchLandAt)
    return `Provinces not sea a realm holds at turn ${howMuchLandAt} (or the game's last turn, if sooner), per realm`;
  const orTheLast = (turn: string) => `at turn ${turn} (or the game's last turn, if sooner)`;
  const charactersAt = after(CHARACTERS_AT_TURN);
  if (charactersAt) return `Living characters (the king and his heroes) ${orTheLast(charactersAt)}, per realm`;
  const companiesAt = after(COMPANIES_AT_TURN);
  if (companiesAt) return `Companies, led and in garrisons, ${orTheLast(companiesAt)}, per realm`;
  const biggestHostAt = after(THE_BIGGEST_HOST_AT_TURN);
  if (biggestHostAt) return `Companies in a realm's biggest host ${orTheLast(biggestHostAt)}, per realm`;
  const charactersForLandAt = after(CHARACTERS_FOR_EACH_LAND_PROVINCE_AT_TURN);
  if (charactersForLandAt)
    return `Living characters for each province not sea a realm holds ${orTheLast(charactersForLandAt)}`;
  const levelsForTaxAt = after(SKILL_LEVELS_FOR_EACH_GOLD_OF_TAX_AT_TURN);
  if (levelsForTaxAt)
    return `Skill levels its characters hold for each gold of its tax ${orTheLast(levelsForTaxAt)} (a hero's wage rises with his levels)`;
  if (base === PROVINCES_TAKEN_A_TURN) return 'Provinces gained, per realm a turn';
  if (base === ATTACKS_AT_POOR_ODDS)
    return "Attacks at under 0.8 to 1, the attacker's strength to a defender's of some strength";
  if (base === ATTACKS_AT_THREE_TO_ONE)
    return "Attacks at 3 to 1 or better, the attacker's strength to a defender's of some strength";
  const clearedOfGrade = after(CLEARED_A_LAIR_OF_GRADE);
  if (clearedOfGrade) return `Realms that cleared a ${clearedOfGrade} lair in the game`;
  const firstClearedOfGrade = after(THE_TURN_OF_ITS_FIRST_LAIR_CLEARED);
  if (firstClearedOfGrade)
    return `The turn a realm first cleared a ${firstClearedOfGrade} lair, per realm that cleared one`;
  const ofItsPractice = (how: string) =>
    `Practice orders given ${how}, of a realm's Practice orders (as planned, at the levels the turn begins with)`;
  if (base === PRACTICE_UNDER_A_MORE_SKILLED_COMRADE)
    return ofItsPractice('under a more skilled comrade of the realm (a sure level)');
  if (base === PRACTICE_BESIDE_A_COMRADE_OF_HIS_LEVEL)
    return ofItsPractice('beside a comrade of his level (half as likely again)');
  if (base === PRACTICE_AT_THE_TOP_OF_THE_SKILL) return ofItsPractice('by a hero at the top of the skill');
  if (base === PRACTICE_ALONE) return ofItsPractice('alone');
  if (base === WANDERERS_IN_SIGHT_A_TURN) return 'Wanderers a realm has in sight as it plans, per realm a turn';
  if (base === WANDERERS_IT_COULD_PAY_A_TURN)
    return 'Wanderers in sight whose wage its chest holds as it plans, per realm a turn';
  if (base === HIRE_ORDERS_FOR_EACH_WANDERER_IT_COULD_PAY)
    return 'Hire orders a realm gives, for each wanderer in sight it could pay (a wanderer counts each turn he is in sight)';
  if (base === LIVING_CHARACTERS_AT_TURN_15)
    return 'Living characters (the king and his heroes) at turn 15, per realm that played it';
  if (base === HEROES_LOST) return 'Heroes a realm loses in the game (its kings apart), per realm';
  const theKingsKiller = after(KINGS_LOST_TO);
  if (theKingsKiller) return `Kings a realm loses to ${theKingsKiller} in the game, per realm`;
  if (base === THE_TREASURY_ENDED_A_TURN_EMPTY) return 'Turns a realm holding land ended with no gold';
  if (base === GOLD_UNSPENT) return "Gold unspent at a turn's end, per realm a turn";
  return undefined;
}

/** Battle kinds in the GM portal's words (its statistics page, `kindLab`). */
const BATTLE_KINDS: Readonly<Record<string, string>> = {
  pvp: 'against an enemy commander',
  garrison: 'against an enemy garrison',
  guard: 'against a neutral chieftain',
  neutral: 'against neutral defenders',
};
const TERRAINS: Readonly<Record<string, string>> = {
  plain: 'on the plains',
  forest: 'in forests',
  jungle: 'in jungles',
  mountain: 'in the mountains',
  hills: 'in the hills',
  desert: 'in deserts',
  swamp: 'in swamps',
  tundra: 'on the tundra',
  sea: 'at sea',
};
const DEATHS: Readonly<Record<string, string>> = {
  character: 'by an enemy character',
  neutral: 'by neutrals',
  other: 'in other ways',
};

/** The labels of the lairs' climb, which is kept only by grade (so no base of it is a statistic of its own). */
const THE_LABELS_OF_THE_LAIRS_CLIMB: Readonly<Record<string, string>> = {
  [A_GUARDIAN_BEATEN_BY_THE_TURN]: `Games in which a realm's hero had beaten a guardian by turn ${String(THE_TURN_THE_CLIMB_IS_READ_AT)}`,
  [THE_FIRST_TURN_A_GUARDIAN_WAS_BEATEN]: "The first turn a realm's hero beat a guardian",
};

/** How each kind of slice reads after its base's label. */
const SLICES: Readonly<Record<string, (value: string) => string | undefined>> = {
  'by kind': (v) => BATTLE_KINDS[v],
  'by terrain': (v) => TERRAINS[v] ?? `on ${v} terrain`,
  "by the realm's leading unit": (v) =>
    v === 'none' ? "when the realm's side has no army" : `when the realm's army is mostly ${v}`,
  'by grade': (v) => `${v} lairs`,
  'by how': (v) => DEATHS[v],
  'by school': (v) => `${v} magic`,
  // A named scenario's slice (tests/balance/scenarios/encounter.ts): 'chases: caught | by Spy: 3 against 0'.
  'by Spy': (v) => {
    const m = /^(\d+) against (\d+)$/.exec(v);
    return m ? `a hunter of Spy ${String(m[1])} after a quarry of Spy ${String(m[2])}` : undefined;
  },
  // A named scenario's slice (tests/balance/scenarios/a-chase-held-by-an-unresolved-battle.ts):
  // 'chases: waited for a battle | when: in Early Summer'.
  when: (v) => (v === 'on the catch in Spring' || v === 'in Early Summer' ? v : undefined),
  // The bots' statistics: 'bots: casts left unused | by alignment: Divine'.
  'by alignment': (v) => `of the ${v} realms`,
  'by race': (v) => `of the ${v} realms`,
  // The bots' results: 'bots: won the game | by alignment and mode: Divine, hostile'.
  'by alignment and mode': (v) => {
    const m = /^(.+), (normal|hostile)$/.exec(v);
    return m ? `of the ${String(m[1])} realms, with ${String(m[2])} bots` : undefined;
  },
  // 'game: ended | by: the Reckoning': the share of the games that ended, ended this way.
  by: (v) => `by ${v}`,
};

/** The plain-words label of a statistic, or undefined if it has none (the test makes that an error). */
export function labelOf(key: string): string | undefined {
  const base = BASE_LABELS[baseOf(key)] ?? THE_LABELS_OF_THE_LAIRS_CLIMB[baseOf(key)] ?? theBotsBaseLabel(baseOf(key));
  const slice = key.split(' | ')[1];
  if (base == null || slice == null) return base;
  const [kind = '', value = ''] = slice.split(/: (.*)/);
  const words = SLICES[kind]?.(value);
  if (words == null) return undefined;
  return kind === 'by' && baseOf(key) === 'game: ended'
    ? `Games over ${words}, of those that ended`
    : `${base}, ${words}`;
}

/** The label, or the statistic's own name in quotes if it has none. */
export const label = (key: string): string => labelOf(key) ?? `"${key}"`;
