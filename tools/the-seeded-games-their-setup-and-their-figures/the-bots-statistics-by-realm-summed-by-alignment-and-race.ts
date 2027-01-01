// The bots' statistics (BOT-S1 and S2): what each bot realm did in a game of the balance matrix, summed by the
// realm's alignment and by its race. Each figure is a statistic in stats.ts's form, a [sum, count] pair a game, named
// 'base | slice' ('bots: ability used: consecrate | by alignment: Divine'), so paired.ts's noise rule judges it as any
// other slice. Only slices: none is a headline figure, so none reaches the overall answer (meaningfulChanges).
//
// The figures, each per bot realm in the game (the count: the realms of the slice), from:
// - the telemetry: the orders given, by kind (`orders.chars[id].ph[].a`, after the turn fills an empty phase with
//   Defend); the gold left unspent at each turn's end (`post.gold`: its count is the realm's turns, a mean per turn);
// - the bots' record of their choices (play.ts's botChoices): the orders the hygiene dropped, by reason; the
//   phases with nothing else to do (every padding order by its kind, and the phases left empty); the casts left
//   unused (each hero's limit in a school as the hygiene applies it, less the casts he is given);
// - the count of each alignment ability's use by its key (every-realm.ts's abilityUses): a use, under a base
//   of its own; an ability not countable yet has none. An ability counts only for the realms of its alignment: its
//   alignment slice is its own alignment's, and its race slices are of those realms. One counts for a realm of any
//   alignment (the risen dead's refusal): every realm, each in its own alignment's slice.
// The page half (play.ts) gives the first two, the vm half (every-realm.ts) the third: run.ts joins them by the game's
// id and the realm's seat. Both halves seat realm i with the game's alignments[i] and races[i] (by index, mod their
// length: play.ts's setupGame, tests/lib/matrix-game.ts), and run.ts checks the vm's states are the page's.
// - the game's end and the telemetry (theBotsResultsOfAGame): each realm's win, the Reckoning's score, and
//   whether it is still in the game and still holds land at turns 10 and 20; with the count by key, each ability used
//   at all. These are sliced by alignment in each mode too (normal or hostile bots). The page's telemetry rows give the
//   realms' ends of turn; a game played in the vm has no such rows, so theRowsOfAStateAsTheResultsReadThem builds them
//   from each turn's saved state, and the game's end is its last state's `gameOver`.
// - the relations each turn's save keeps, and the battles between two realms in the telemetry
//   (theBotsWarsAndEmptyTreasuriesOfAGame): each realm's wars, those with no battle, and its turns ended with no gold.
// - the GM log's lines of bands hired and pacts made, and who holds each province after each turn
//   (theBotsBandsAndBoughtLandOfAGame): each realm's bands hired, its bought land soon lost, its land at turn 10.
// - each turn's end and what happened in it (theBotsWayOfPlayOfAGame): each realm's characters, companies and biggest
//   host at turns 10 and 20, its characters set against its land and their skill levels against its tax, the provinces
//   it takes a turn, its attacks by their odds, and the lairs it clears by grade with the turn of the first.
// It only reads: no game plays differently for it (BOT-S5), and it reads no words players read (BOT-S6).
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_HERO_ORDERS } from '../../src/content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import {
  THE_KINDS_OF_PADDING_ORDER,
  type TheBotsRecordOfARealmsTurn,
} from '../../src/engine/bots/the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts';
import { setupsOf } from '../../tests/lib/matrix-game.ts';
import type { GameSpec } from './matrix.ts';
import {
  ABILITY_USED_AT_ALL,
  ATTACKS_AT_POOR_ODDS,
  ATTACKS_AT_THREE_TO_ONE,
  CLEARED_A_LAIR_OF_GRADE,
  aStoredLineOfOneOfTheKinds,
  baseOf,
  BOUGHT_LAND_SOON_LOST,
  HIRE_ORDERS_FOR_EACH_WANDERER_IT_COULD_PAY,
  HOLDS_LAND_AT_TURN,
  PRACTICE_ALONE,
  PRACTICE_AT_THE_TOP_OF_THE_SKILL,
  PRACTICE_BESIDE_A_COMRADE_OF_HIS_LEVEL,
  PRACTICE_UNDER_A_MORE_SKILLED_COMRADE,
  STILL_IN_THE_GAME_AT_TURN,
  THE_GRADES_OF_A_LAIR,
  THE_TREASURY_ENDED_A_TURN_EMPTY,
  WARS_WITH_NO_BATTLE,
  WON_THE_GAME,
  type Battle,
  type Death,
  type GameOver,
  type LairFight,
  type Stats,
  type TelemetryRow,
  type TheKindOfAStoredLine,
} from './stats.ts';
import {
  howAnAbilitysUseIsCounted,
  itCountsForARealmOfAnyAlignment,
} from './the-count-of-each-alignment-abilitys-use-by-its-key.ts';

/** The start of every base of the bots' statistics. */
export const THE_BOTS_STATISTICS = 'bots: ';
export const ORDERS_GIVEN = 'bots: orders given: ';
export const ORDERS_THE_HYGIENE_DROPPED = 'bots: orders the hygiene dropped';
export const PHASES_WITH_NOTHING_ELSE_TO_DO = 'bots: phases with nothing else to do';
export const CASTS_LEFT_UNUSED = 'bots: casts left unused';
export const ROOM_UNDER_THE_CAST_LIMITS = 'bots: room under the cast limits';
export const GOLD_UNSPENT = "bots: gold unspent at a turn's end";
export const ABILITY_USED = 'bots: ability used: ';
/** The wars a realm was in, a count. */
export const WARS = 'bots: wars';
export { THE_TREASURY_ENDED_A_TURN_EMPTY, WARS_WITH_NO_BATTLE };
/** The mercenary bands a realm hired, and the land it holds, counts. */
export const BANDS_HIRED = 'bots: mercenary bands hired';
export const LAND_AT_TURN = 'bots: land held at turn ';
export { BOUGHT_LAND_SOON_LOST };
export { ABILITY_USED_AT_ALL, HOLDS_LAND_AT_TURN, STILL_IN_THE_GAME_AT_TURN, WON_THE_GAME };
export const THE_RECKONINGS_SCORE = "bots: the Reckoning's score";
/** The turns at which a realm's place in the game and its land are read (a game over sooner: at its last turn). */
export const THE_TURNS_LAND_IS_READ_AT = [10, 20] as const;

/** The hygiene's outcomes that drop an order; the others (a hand-over trimmed, a lesson or a pairing added) change it. */
export const THE_HYGIENES_DROPS = [
  'summonTwice',
  'overLimit',
  'hireGone',
  'hireTwice',
  'hireElsewhere',
  'hireUnaffordable',
  'handoverAllSkeletal',
  'practiceCapped',
  'vowForbids',
] as const satisfies readonly (keyof TheBotsRecordOfARealmsTurn['hygiene'])[];

/** A bot realm of a game: its seat, alignment and race, and the game's mode (its bots' diplomacy). */
export interface ABotRealm {
  realm: number;
  alignment: string;
  race: string;
  mode?: GameSpec['diplomacy'];
}

/** The bot realms of a game, as both halves seat them (tests/lib/matrix-game.ts's setupsOf: the scripted realm of a
 *  scripted game is no bot). */
export function theBotRealmsOfAGame(spec: GameSpec): ABotRealm[] {
  return setupsOf(spec)
    .filter((s) => s.isBot)
    .map((s) => ({ realm: s.id, alignment: s.alignment ?? '', race: s.race ?? '', mode: spec.diplomacy }));
}

/** Every kind of order a hero can be given (the hero orders' keys, Pursue's among them): each is a base in every game,
 *  0 where none was given, so a game's figures never hang on which other games a run plays. */
export const THE_KINDS_OF_ORDER: readonly string[] = Object.values(THE_HERO_ORDERS).map((o) => o.key);

/** Every base of the page half, each in every game (0 where it didn't happen): a statistic a game lacks would leave
 *  the game out of the mean (stats.ts's valueOf). The gold's apart: its count is the realm's turns. */
export const THE_PAGE_HALFS_BASES: readonly string[] = [
  ...THE_KINDS_OF_ORDER.map((k) => ORDERS_GIVEN + k),
  ORDERS_THE_HYGIENE_DROPPED,
  ...THE_HYGIENES_DROPS.map((r) => `${ORDERS_THE_HYGIENE_DROPPED}: ${r}`),
  PHASES_WITH_NOTHING_ELSE_TO_DO,
  ...THE_KINDS_OF_PADDING_ORDER.map((k) => `${PHASES_WITH_NOTHING_ELSE_TO_DO}: ${k}`),
  `${PHASES_WITH_NOTHING_ELSE_TO_DO}: left empty`,
  CASTS_LEFT_UNUSED,
  ROOM_UNDER_THE_CAST_LIMITS,
];

/** A figure per realm: [sum, count] for each realm that has it. */
type PerRealm = Map<number, [number, number]>;

/** Each base's [sum, count] per realm, summed into its slices by alignment and by race, over `realms`. */
function sliced(into: Stats, base: string, perRealm: PerRealm, realms: readonly ABotRealm[]): void {
  for (const by of ['alignment', 'race'] as const) {
    for (const r of realms) {
      const key = `${base} | by ${by}: ${r[by]}`;
      const [sum, count] = perRealm.get(r.realm) ?? [0, 1];
      const v = into[key] ?? [0, 0];
      v[0] += sum;
      v[1] += count;
      into[key] = v;
    }
  }
}

/** Each base's [sum, count] per realm, summed by alignment, by race and by alignment in the realm's mode (the bots'
 *  results only), over `realms`; a realm `perRealm` lacks has none of it ([0, 0]). */
function slicedWithTheMode(into: Stats, base: string, perRealm: PerRealm, realms: readonly ABotRealm[]): void {
  for (const r of realms) {
    const slices = [`by alignment: ${r.alignment}`, `by race: ${r.race}`];
    if (r.mode) slices.push(`by alignment and mode: ${r.alignment}, ${r.mode}`);
    const [sum, count] = perRealm.get(r.realm) ?? [0, 0];
    for (const slice of slices) {
      const key = `${base} | ${slice}`;
      const v = into[key] ?? [0, 0];
      v[0] += sum;
      v[1] += count;
      into[key] = v;
    }
  }
}

/** A turn's telemetry row as the results read it: the realm, and at the turn's end its provinces (land or sea), its
 *  land, its living characters and whether it conceded. */
export type ARowAsTheResultsReadIt = Pick<TelemetryRow, 'turn' | 'player_index'> & {
  post: Pick<TelemetryRow['post'], 'provinces' | 'land' | 'chars' | 'conceded'>;
};

/** A saved state as the results read it: each realm's concession, each province's owner and terrain, and each
 *  character's realm and life. */
export interface AStateAsTheResultsReadIt {
  players?: readonly ({ conceded?: boolean | null } | null)[];
  world?: { provinces?: readonly ({ owner?: number | null; terrain?: string | null } | null)[] };
  characters?: readonly ({ player?: number | null; alive?: boolean | null } | null)[];
}

/** One row a realm from a turn's saved state (`turn`: the turn it ends), as the page's telemetry builds its end of
 *  turn (telRealmSnapshot): the provinces it owns, those of them not sea, its living characters, and whether it
 *  conceded. For a game played in the vm, which writes no telemetry rows: each turn's state after it is played. */
export function theRowsOfAStateAsTheResultsReadThem(
  state: AStateAsTheResultsReadIt,
  turn: number,
): ARowAsTheResultsReadIt[] {
  const provinces = state.world?.provinces ?? [];
  const characters = state.characters ?? [];
  return (state.players ?? []).map((realm, i) => {
    const owned = provinces.filter((p) => p?.owner === i);
    return {
      turn,
      player_index: i,
      post: {
        provinces: owned.length,
        land: owned.filter((p) => p?.terrain !== 'sea').length,
        chars: characters.filter((c) => c?.player === i && c.alive === true).length,
        conceded: realm?.conceded === true,
      },
    };
  });
}

/** Each bot realm's results: won the game [0/1, 1] (a game not ended by turn 30 has no winner, so every realm
 *  lost it); the Reckoning's score on the final standings [score, 1] (none in a game not ended, or for a realm not on
 *  them); and at turns 10 and 20 [0/1, 1] each (a game over sooner: at its last turn; a realm with no row there has
 *  neither): still in the game, by the elimination rule (a province or a living character), and not conceded; and
 *  still holding land (a province not sea). From the final state's `gameOver` and the turns' rows: the page's
 *  telemetry (play.ts), or for a game in the vm, theRowsOfAStateAsTheResultsReadThem on each turn's state. */
export function theBotsResultsOfAGame(
  realms: readonly ABotRealm[],
  telemetry: readonly ARowAsTheResultsReadIt[],
  gameOver: GameOver | null,
): Stats {
  const s: Stats = {};
  const each = (f: (r: ABotRealm) => [number, number] | null): PerRealm => {
    const perRealm: PerRealm = new Map();
    for (const r of realms) {
      const v = f(r);
      if (v) perRealm.set(r.realm, v);
    }
    return perRealm;
  };
  slicedWithTheMode(
    s,
    WON_THE_GAME,
    each((r) => [gameOver?.winner === r.realm ? 1 : 0, 1]),
    realms,
  );
  slicedWithTheMode(
    s,
    THE_RECKONINGS_SCORE,
    each((r) => {
      const row = gameOver?.standings?.find((x) => x.index === r.realm);
      return row ? [row.score, 1] : null;
    }),
    realms,
  );
  const lastTurn = Math.max(0, ...telemetry.map((row) => row.turn));
  for (const at of THE_TURNS_LAND_IS_READ_AT) {
    const turn = Math.min(at, lastTurn);
    const rows = telemetry.filter((row) => row.turn === turn);
    const realmsThat = (yes: (post: ARowAsTheResultsReadIt['post']) => boolean) =>
      new Set(rows.filter((row) => yes(row.post)).map((row) => row.player_index));
    // the elimination rule (the victory's 6f): a province or a living character; a conceded realm no longer counts
    const inTheGame = realmsThat((post) => (post.provinces > 0 || (post.chars ?? 0) > 0) && post.conceded !== true);
    const holdsLand = realmsThat((post) => (post.land ?? 0) > 0);
    slicedWithTheMode(
      s,
      `${STILL_IN_THE_GAME_AT_TURN}${String(at)}`,
      each((r) => [inTheGame.has(r.realm) ? 1 : 0, 1]),
      realms,
    );
    slicedWithTheMode(
      s,
      `${HOLDS_LAND_AT_TURN}${String(at)}`,
      each((r) => [holdsLand.has(r.realm) ? 1 : 0, 1]),
      realms,
    );
  }
  return s;
}

/** A turn as the wars' and the treasury's figures read it: each realm's gold and land at its end, and its battles. */
export type ARowAsTheWarsAndTreasuriesReadIt = Pick<TelemetryRow, 'turn' | 'player_index'> & {
  post: Pick<TelemetryRow['post'], 'gold' | 'land'>;
  outcomes: { battles: { list: readonly Pick<Battle, 'atkPi' | 'defPi'>[] } };
};

/** Each bot realm's wars and empty treasuries, by alignment, race and mode:
 *  - WARS: the wars it was in, a count a realm. A war is a run of turns two realms end at war, whoever declared it;
 *  - WARS_WITH_NO_BATTLE [those in which the two never met in battle, its wars], to the peace or the game's end;
 *  - THE_TREASURY_ENDED_A_TURN_EMPTY [its turns that ended with no gold, its turns], while it holds land.
 *  `relations`: each turn's relations as the save keeps them once it is played ('0-1': 'enemy'), turn 1 first. */
export function theBotsWarsAndEmptyTreasuriesOfAGame(
  realms: readonly ABotRealm[],
  telemetry: readonly ARowAsTheWarsAndTreasuriesReadIt[],
  relations: readonly Readonly<Record<string, string>>[],
): Stats {
  const thePairOf = (a: number, b: number) => `${String(Math.min(a, b))}-${String(Math.max(a, b))}`;
  const theirBattles = new Map<number, Set<string>>();
  for (const row of telemetry) {
    const met = theirBattles.get(row.turn) ?? new Set<string>();
    theirBattles.set(row.turn, met);
    for (const b of row.outcomes.battles.list)
      if (b.atkPi != null && b.defPi != null) met.add(thePairOf(b.atkPi, b.defPi));
  }
  const wars = new Map<number, [number, number]>(realms.map((r) => [r.realm, [0, 0]]));
  const pairs = new Set(relations.flatMap((r) => Object.keys(r)));
  for (const pair of pairs) {
    let theyMet: boolean | null = null; // null: not at war
    const over = () => {
      if (theyMet === null) return;
      for (const realm of pair.split('-').map(Number)) {
        const v = wars.get(realm);
        if (!v) continue;
        if (!theyMet) v[0] += 1;
        v[1] += 1;
      }
      theyMet = null;
    };
    relations.forEach((ofTheTurn, i) => {
      if (ofTheTurn[pair] !== THE_STATES_TWO_REALMS_STAND_IN.atWar) {
        over();
        return;
      }
      theyMet = (theyMet ?? false) || (theirBattles.get(i + 1)?.has(pair) ?? false);
    });
    over();
  }
  const empty: PerRealm = new Map(realms.map((r) => [r.realm, [0, 0]]));
  for (const row of telemetry) {
    const v = empty.get(row.player_index);
    if (!v || (row.post.land ?? 0) <= 0) continue;
    if (row.post.gold <= 0) v[0] += 1;
    v[1] += 1;
  }
  const s: Stats = {};
  slicedWithTheMode(s, WARS, new Map([...wars].map(([r, [, n]]) => [r, [n, 1]])), realms);
  slicedWithTheMode(s, WARS_WITH_NO_BATTLE, wars, realms);
  slicedWithTheMode(s, THE_TREASURY_ENDED_A_TURN_EMPTY, empty, realms);
  return s;
}

/** One of the figures of the wars and the empty treasuries: a group of its own, as the results are. */
export const isOfTheBotsWarsOrTreasuries = (key: string): boolean =>
  [WARS, WARS_WITH_NO_BATTLE, THE_TREASURY_ENDED_A_TURN_EMPTY].includes(baseOf(key));

/** The page half's figures of a game: the orders given, the gold unspent and the bots' record, by alignment and race. */
export function theBotsStatisticsOfThePageHalf(
  realms: readonly ABotRealm[],
  telemetry: readonly TelemetryRow[],
  botChoices: readonly TheBotsRecordOfARealmsTurn[],
): Stats {
  const bases = new Map<string, PerRealm>(THE_PAGE_HALFS_BASES.map((b) => [b, new Map()]));
  const add = (base: string, realm: number, sum: number, count = 0) => {
    const perRealm = bases.get(base) ?? new Map<number, [number, number]>();
    const v = perRealm.get(realm) ?? [0, 1];
    v[0] += sum;
    v[1] += count;
    perRealm.set(realm, v);
    bases.set(base, perRealm);
  };
  // only a bot realm's rows and records count: another seat's would add the bases of its own kinds of order
  const isABot = new Set(realms.map((r) => r.realm));
  const gold = new Map<number, [number, number]>();
  for (const row of telemetry) {
    if (!isABot.has(row.player_index)) continue;
    for (const hero of Object.values(row.orders?.chars ?? {}))
      for (const phase of hero.ph ?? []) if (phase?.a) add(ORDERS_GIVEN + phase.a, row.player_index, 1);
    const g = gold.get(row.player_index) ?? [0, 0];
    g[0] += row.post.gold;
    g[1] += 1;
    gold.set(row.player_index, g);
  }
  for (const turn of botChoices) {
    if (!isABot.has(turn.realm)) continue;
    for (const reason of THE_HYGIENES_DROPS) {
      const n = turn.hygiene[reason] ?? 0;
      add(`${ORDERS_THE_HYGIENE_DROPPED}: ${reason}`, turn.realm, n);
      add(ORDERS_THE_HYGIENE_DROPPED, turn.realm, n);
    }
    for (const kind of THE_KINDS_OF_PADDING_ORDER) {
      const n = turn.padding[kind] ?? 0;
      add(`${PHASES_WITH_NOTHING_ELSE_TO_DO}: ${kind}`, turn.realm, n);
      add(PHASES_WITH_NOTHING_ELSE_TO_DO, turn.realm, n);
    }
    add(`${PHASES_WITH_NOTHING_ELSE_TO_DO}: left empty`, turn.realm, turn.phasesLeftEmpty);
    add(PHASES_WITH_NOTHING_ELSE_TO_DO, turn.realm, turn.phasesLeftEmpty);
    // a hero's room under his cast limits, summed over his schools; the casts he could really have made: that room, no
    // more than his phases with nothing else to do
    const room = new Map<number, number>();
    for (const c of turn.casts) room.set(c.hero, (room.get(c.hero) ?? 0) + c.limitTheHygieneApplies - c.casts);
    for (const [hero, r] of room) {
      add(ROOM_UNDER_THE_CAST_LIMITS, turn.realm, r);
      const idle = turn.idle.find((h) => h.hero === hero)?.phases ?? 0;
      add(CASTS_LEFT_UNUSED, turn.realm, Math.min(r, idle));
    }
  }
  const s: Stats = {};
  for (const [base, perRealm] of bases) sliced(s, base, perRealm, realms);
  // every bot realm played a turn: a realm with no row has no turn to count
  sliced(
    s,
    GOLD_UNSPENT,
    gold,
    realms.filter((r) => gold.has(r.realm)),
  );
  return s;
}

/** The base an ability's figure goes under: its use, or none (not countable yet). */
export function theBaseOfAnAbilitysFigure(key: AlignmentAbilitySlug): string | null {
  return howAnAbilitysUseIsCounted(key).by === 'not countable yet' ? null : ABILITY_USED + key;
}

/** Every ability key, in the registry's order. */
export const THE_ABILITY_KEYS: readonly AlignmentAbilitySlug[] = Object.keys(ALIGNMENT_ABILITIES).filter(
  (k): k is AlignmentAbilitySlug => k in ALIGNMENT_ABILITIES,
);

/** The vm half's figures of a game: each ability's uses, for the bot realms of its alignment (or of any). */
export function theBotsStatisticsOfTheAbilities(
  realms: readonly ABotRealm[],
  abilityUses: Partial<Record<AlignmentAbilitySlug, Record<number, number>>>,
): Stats {
  const s: Stats = {};
  for (const key of THE_ABILITY_KEYS) {
    const base = theBaseOfAnAbilitysFigure(key);
    if (!base) continue;
    const ofItsAlignment = itCountsForARealmOfAnyAlignment(key)
      ? realms
      : realms.filter((r) => r.alignment === ALIGNMENT_ABILITIES[key].alignment);
    const uses = abilityUses[key] ?? {};
    const perRealm: PerRealm = new Map(ofItsAlignment.map((r) => [r.realm, [uses[r.realm] ?? 0, 1]]));
    sliced(s, base, perRealm, ofItsAlignment);
    // used at all, a realm: 0 or 1 each, so two realms of one alignment in a game count apart
    const usedAtAll: PerRealm = new Map(ofItsAlignment.map((r) => [r.realm, [(uses[r.realm] ?? 0) > 0 ? 1 : 0, 1]]));
    slicedWithTheMode(s, ABILITY_USED_AT_ALL + key, usedAtAll, ofItsAlignment);
  }
  return s;
}

/** Each game's statistics with its abilities' figures joined from the vm half's game of the same id (none for a game
 *  the vm half didn't play). */
export function withTheAbilitiesJoined<TheGame extends { id: string; stats: Stats }>(
  games: readonly TheGame[],
  vm: readonly { id: string; abilityUses?: Partial<Record<AlignmentAbilitySlug, Record<number, number>>> }[],
  specs: readonly GameSpec[],
): TheGame[] {
  const uses = new Map(vm.map((g) => [g.id, g.abilityUses]));
  const spec = new Map(specs.map((g) => [g.id, g]));
  return games.map((g) => {
    const theSpec = spec.get(g.id);
    const theUses = uses.get(g.id);
    if (!theSpec || !theUses) return g;
    return { ...g, stats: { ...g.stats, ...theBotsStatisticsOfTheAbilities(theBotRealmsOfAGame(theSpec), theUses) } };
  });
}

/** The turn a realm's land is counted at, and the turns within which land bought counts as soon lost. */
export const THE_TURN_LAND_IS_COUNTED_AT = 10;
export const THE_TURNS_WITHIN_WHICH_BOUGHT_LAND_IS_SOON_LOST = 3;
const A_BAND_HIRED: ReadonlySet<TheKindOfAStoredLine> = new Set<TheKindOfAStoredLine>([
  'a hero hires a mercenary band',
]);
const A_PACT_MADE: ReadonlySet<TheKindOfAStoredLine> = new Set<TheKindOfAStoredLine>(['a hero makes a trade pact']);

/** A turn as the bands' and the bought land's figures read it: its GM log's lines, and each province's holder after it. */
export interface ATurnAsTheBandsAndLandReadIt {
  log: readonly { kind?: unknown; actor?: unknown; provinceId?: unknown }[];
  holders: ReadonlyMap<number, number | null>;
}

/** Each bot realm's bands and bought land, by alignment, race and mode:
 *  - BANDS_HIRED: the mercenary bands its heroes hired, a count a realm;
 *  - BOUGHT_LAND_SOON_LOST [the provinces a Trade Pact bought it that another, or nobody, held after one of the next
 *    three turns, the provinces it bought]; land lost the very turn it was bought counts too;
 *  - LAND_AT_TURN: the provinces not sea it holds at turn 10 (a game over sooner: at its last turn).
 *  `turns`: the game's turns as played, turn 1 first. */
export function theBotsBandsAndBoughtLandOfAGame(
  realms: readonly ABotRealm[],
  telemetry: readonly (Pick<TelemetryRow, 'turn' | 'player_index'> & { post: Pick<TelemetryRow['post'], 'land'> })[],
  turns: readonly ATurnAsTheBandsAndLandReadIt[],
): Stats {
  const bands: PerRealm = new Map(realms.map((r) => [r.realm, [0, 1]]));
  const bought: PerRealm = new Map(realms.map((r) => [r.realm, [0, 0]]));
  turns.forEach((turn, i) => {
    for (const line of turn.log) {
      const realm = Number(line.actor ?? Number.NaN);
      const itsBands = bands.get(realm);
      if (itsBands && aStoredLineOfOneOfTheKinds(line, A_BAND_HIRED)) itsBands[0] += 1;
      const pacts = bought.get(realm);
      if (!pacts || !aStoredLineOfOneOfTheKinds(line, A_PACT_MADE)) continue;
      const after = turns.slice(i, i + 1 + THE_TURNS_WITHIN_WHICH_BOUGHT_LAND_IS_SOON_LOST);
      if (after.some((t) => t.holders.get(Number(line.provinceId)) !== realm)) pacts[0] += 1;
      pacts[1] += 1;
    }
  });
  const at = Math.min(THE_TURN_LAND_IS_COUNTED_AT, turns.length);
  const land: PerRealm = new Map(realms.map((r) => [r.realm, [0, 1]]));
  for (const row of telemetry) if (row.turn === at) land.set(row.player_index, [row.post.land ?? 0, 1]);
  const s: Stats = {};
  slicedWithTheMode(s, BANDS_HIRED, bands, realms);
  slicedWithTheMode(s, BOUGHT_LAND_SOON_LOST, bought, realms);
  slicedWithTheMode(s, LAND_AT_TURN + String(THE_TURN_LAND_IS_COUNTED_AT), land, realms);
  return s;
}

/** One of the figures of the bands and the bought land: a group of its own, as the wars are. */
export const isOfTheBotsBandsOrBoughtLand = (key: string): boolean =>
  [BANDS_HIRED, BOUGHT_LAND_SOON_LOST].includes(baseOf(key)) || key.startsWith(LAND_AT_TURN);

/** How a realm plays, read at turns 10 and 20 (THE_TURNS_LAND_IS_READ_AT): its living characters (the king and his
 *  heroes), its companies (led and in garrisons), and the companies of its biggest host. */
export const CHARACTERS_AT_TURN = 'bots: characters at turn ';
export const COMPANIES_AT_TURN = 'bots: companies at turn ';
export const THE_BIGGEST_HOST_AT_TURN = 'bots: companies in its biggest host at turn ';
/** [its characters, its provinces not sea]: how many characters it keeps for the land it holds. */
export const CHARACTERS_FOR_EACH_LAND_PROVINCE_AT_TURN = 'bots: characters for each province of land at turn ';
/** [its characters' skill levels in all, its tax]: a hero's wage rises with his skill levels, so this is how heavy its
 *  court is on its income. */
export const SKILL_LEVELS_FOR_EACH_GOLD_OF_TAX_AT_TURN =
  "bots: its characters' skill levels for each gold of tax at turn ";
/** [the provinces it gained, its turns]. */
export const PROVINCES_TAKEN_A_TURN = 'bots: provinces taken a turn';
export { ATTACKS_AT_POOR_ODDS, ATTACKS_AT_THREE_TO_ONE, CLEARED_A_LAIR_OF_GRADE };
/** [the turn, 1] for a realm that cleared a lair of the grade; none for one that never did. */
export const THE_TURN_OF_ITS_FIRST_LAIR_CLEARED = 'bots: the turn of its first lair cleared, of grade: ';
/** The odds below which an attack is at poor odds, and from which it is at three to one: the attacker's strength to
 *  the defender's, as the battle counted them. */
export const THE_ODDS_BELOW_WHICH_AN_ATTACK_IS_AT_POOR_ODDS = 0.8;
export const THE_ODDS_FROM_WHICH_AN_ATTACK_IS_AT_THREE_TO_ONE = 3;

/** A turn as the way of play reads it: a realm's end of turn, its battles with each side's strength, its heroes' lair
 *  fights and the provinces it gained. */
export type ARowAsTheWayOfPlayReadsIt = Pick<TelemetryRow, 'turn' | 'player_index'> & {
  post: Pick<TelemetryRow['post'], 'chars' | 'units' | 'land' | 'tax'> & {
    characters?: readonly { units?: readonly unknown[]; skills?: Readonly<Record<string, number>> }[];
  };
  outcomes: {
    battles: { list: readonly Pick<Battle, 'side' | 'atkStr' | 'defStr'>[] };
    encounters: { list: readonly LairFight[] };
    captures?: { gained?: number };
  };
};

/** How each bot realm plays, by alignment, race and mode:
 *  - at turns 10 and 20 (a game over sooner: at its last turn; a realm with no row there has none): CHARACTERS_AT_TURN,
 *    COMPANIES_AT_TURN and THE_BIGGEST_HOST_AT_TURN, each a figure a realm; CHARACTERS_FOR_EACH_LAND_PROVINCE_AT_TURN
 *    [its characters, its land] and SKILL_LEVELS_FOR_EACH_GOLD_OF_TAX_AT_TURN [the levels, its tax], neither for a
 *    realm with no land or no tax then;
 *  - PROVINCES_TAKEN_A_TURN [the provinces it gained, its turns];
 *  - ATTACKS_AT_POOR_ODDS and ATTACKS_AT_THREE_TO_ONE [those, its attacks on a defender of some strength];
 *  - CLEARED_A_LAIR_OF_GRADE [0/1, 1] and THE_TURN_OF_ITS_FIRST_LAIR_CLEARED [the turn, 1], for each grade (stats.ts's
 *    THE_GRADES_OF_A_LAIR: every grade in every game, so one no realm cleared still counts every realm); a fight
 *    counts for its hero's realm. */
export function theBotsWayOfPlayOfAGame(
  realms: readonly ABotRealm[],
  telemetry: readonly ARowAsTheWayOfPlayReadsIt[],
): Stats {
  const s: Stats = {};
  const isABot = new Set(realms.map((r) => r.realm));
  const lastTurn = Math.max(0, ...telemetry.map((row) => row.turn));
  for (const at of THE_TURNS_LAND_IS_READ_AT) {
    const turn = Math.min(at, lastTurn);
    const figures = new Map<string, PerRealm>(
      [
        CHARACTERS_AT_TURN,
        COMPANIES_AT_TURN,
        THE_BIGGEST_HOST_AT_TURN,
        CHARACTERS_FOR_EACH_LAND_PROVINCE_AT_TURN,
        SKILL_LEVELS_FOR_EACH_GOLD_OF_TAX_AT_TURN,
      ].map((base) => [base, new Map()]),
    );
    for (const { player_index: realm, post } of telemetry.filter((row) => row.turn === turn)) {
      if (!isABot.has(realm)) continue;
      const characters = post.characters ?? [];
      const chars = post.chars ?? 0;
      const land = post.land ?? 0;
      const tax = post.tax ?? 0;
      figures.get(CHARACTERS_AT_TURN)?.set(realm, [chars, 1]);
      figures.get(COMPANIES_AT_TURN)?.set(realm, [post.units ?? 0, 1]);
      figures
        .get(THE_BIGGEST_HOST_AT_TURN)
        ?.set(realm, [Math.max(0, ...characters.map((c) => c.units?.length ?? 0)), 1]);
      if (land > 0) figures.get(CHARACTERS_FOR_EACH_LAND_PROVINCE_AT_TURN)?.set(realm, [chars, land]);
      const levels = characters.reduce((n, c) => n + Object.values(c.skills ?? {}).reduce((a, b) => a + b, 0), 0);
      if (tax > 0) figures.get(SKILL_LEVELS_FOR_EACH_GOLD_OF_TAX_AT_TURN)?.set(realm, [levels, tax]);
    }
    for (const [base, perRealm] of figures) slicedWithTheMode(s, base + String(at), perRealm, realms);
  }
  const taken: PerRealm = new Map();
  const poorOdds: PerRealm = new Map(realms.map((r) => [r.realm, [0, 0]]));
  const threeToOne: PerRealm = new Map(realms.map((r) => [r.realm, [0, 0]]));
  const firstCleared = new Map(THE_GRADES_OF_A_LAIR.map((grade) => [grade as string, new Map<number, number>()]));
  for (const row of telemetry) {
    const realm = row.player_index;
    if (!isABot.has(realm)) continue;
    const itsTaken = taken.get(realm) ?? [0, 0];
    itsTaken[0] += row.outcomes.captures?.gained ?? 0;
    itsTaken[1] += 1;
    taken.set(realm, itsTaken);
    for (const b of row.outcomes.battles.list) {
      if (b.side !== 'atk' || b.atkStr == null || b.defStr == null || b.defStr <= 0) continue;
      const odds = b.atkStr / b.defStr;
      for (const [perRealm, yes] of [
        [poorOdds, odds < THE_ODDS_BELOW_WHICH_AN_ATTACK_IS_AT_POOR_ODDS],
        [threeToOne, odds >= THE_ODDS_FROM_WHICH_AN_ATTACK_IS_AT_THREE_TO_ONE],
      ] as const) {
        const v = perRealm.get(realm);
        if (!v) continue;
        if (yes) v[0] += 1;
        v[1] += 1;
      }
    }
    for (const e of row.outcomes.encounters.list) {
      const first = firstCleared.get(e.power);
      if (!first || e.pi !== realm || !e.won) continue;
      first.set(realm, Math.min(first.get(realm) ?? row.turn, row.turn));
    }
  }
  slicedWithTheMode(s, PROVINCES_TAKEN_A_TURN, taken, realms);
  slicedWithTheMode(s, ATTACKS_AT_POOR_ODDS, poorOdds, realms);
  slicedWithTheMode(s, ATTACKS_AT_THREE_TO_ONE, threeToOne, realms);
  for (const [grade, first] of firstCleared) {
    slicedWithTheMode(
      s,
      CLEARED_A_LAIR_OF_GRADE + grade,
      new Map(realms.map((r) => [r.realm, [first.has(r.realm) ? 1 : 0, 1]])),
      realms,
    );
    slicedWithTheMode(
      s,
      THE_TURN_OF_ITS_FIRST_LAIR_CLEARED + grade,
      new Map([...first].map(([realm, turn]) => [realm, [turn, 1]])),
      realms,
    );
  }
  return s;
}

/** One of the figures of how a realm plays: a group of its own, as the bands and the bought land are. */
export const isOfTheBotsWayOfPlay = (key: string): boolean =>
  [
    CHARACTERS_AT_TURN,
    COMPANIES_AT_TURN,
    THE_BIGGEST_HOST_AT_TURN,
    CHARACTERS_FOR_EACH_LAND_PROVINCE_AT_TURN,
    SKILL_LEVELS_FOR_EACH_GOLD_OF_TAX_AT_TURN,
    PROVINCES_TAKEN_A_TURN,
    ATTACKS_AT_POOR_ODDS,
    ATTACKS_AT_THREE_TO_ONE,
    CLEARED_A_LAIR_OF_GRADE,
    THE_TURN_OF_ITS_FIRST_LAIR_CLEARED,
  ].some((start) => key.startsWith(start));

export {
  PRACTICE_UNDER_A_MORE_SKILLED_COMRADE,
  PRACTICE_BESIDE_A_COMRADE_OF_HIS_LEVEL,
  PRACTICE_AT_THE_TOP_OF_THE_SKILL,
  PRACTICE_ALONE,
  HIRE_ORDERS_FOR_EACH_WANDERER_IT_COULD_PAY,
};
/** [the wanderers in sight as it plans, its turns]; and those of them whose wage its chest holds. */
export const WANDERERS_IN_SIGHT_A_TURN = 'bots: wanderers in sight a turn';
export const WANDERERS_IT_COULD_PAY_A_TURN = 'bots: wanderers in sight it could pay a turn';
/** Its living characters at turn 15: a third reading between turns 10 and 20 (CHARACTERS_AT_TURN's). */
export const THE_TURN_BETWEEN_THE_TWO_THE_COURT_IS_READ_AT = 15;
export const LIVING_CHARACTERS_AT_TURN_15 = `bots: living characters at turn ${String(THE_TURN_BETWEEN_THE_TWO_THE_COURT_IS_READ_AT)}`;
/** [its heroes who fell, 1]: a king is counted apart, by who killed him. */
export const HEROES_LOST = 'bots: heroes lost';
export const KINGS_LOST_TO = 'bots: kings lost to ';
/** Who killed a king, each in every game: another realm's character; a wild province's side (a hero of no realm, or
 *  no killer named where his realm fought a province of no realm in that province and phase); a lair's guardian (no
 *  killer named, in the lair fight he was killed in); another cause (any other death). */
export const THE_KILLERS_OF_A_KING = [
  "another realm's character",
  "a wild province's side",
  "a lair's guardian",
  'another cause',
] as const;
type AKillerOfAKing = (typeof THE_KILLERS_OF_A_KING)[number];

/** A turn as these figures read it: a realm's living characters at its end, its heroes' orders by kind, its battles
 *  (where, when and against whom), its heroes' lair fights and the deaths filed in its row. */
export type ARowAsThePracticeWanderersAndFallenReadIt = Pick<TelemetryRow, 'turn' | 'player_index' | 'orders'> & {
  post: Pick<TelemetryRow['post'], 'chars'>;
  outcomes: {
    battles: { list: readonly Pick<Battle, 'ph' | 'prov' | 'side' | 'atkPi' | 'defPi'>[] };
    encounters: { list: readonly LairFight[] };
    deaths: { list: readonly Death[] };
  };
};

/** Who killed a king, from his death and his realm's row. */
function theKillerOfAKing(d: Death, row: ARowAsThePracticeWanderersAndFallenReadIt): AKillerOfAKing {
  if (d.killerPi != null) return d.killerPi === d.pi ? 'another cause' : "another realm's character";
  if (d.how === 'neutral') return "a wild province's side";
  if (row.outcomes.encounters.list.some((e) => e.killed && e.charId === d.charId && e.ph === d.ph))
    return "a lair's guardian";
  const foughtAWildProvinceThere = row.outcomes.battles.list.some(
    (b) => b.ph === d.ph && b.prov === d.prov && (b.side === 'atk' ? b.defPi : b.atkPi) == null,
  );
  return foughtAWildProvinceThere ? "a wild province's side" : 'another cause';
}

/** More of how each bot realm plays, by alignment, race and mode:
 *  - the four ways a Practice order is given, each [those, its Practice orders] (the bots' record's count, on its
 *    plans as it leaves them and the levels the turn begins with);
 *  - WANDERERS_IN_SIGHT_A_TURN and WANDERERS_IT_COULD_PAY_A_TURN [those as it plans, its turns with a record], and
 *    HIRE_ORDERS_FOR_EACH_WANDERER_IT_COULD_PAY [its Hire orders, the wanderers it could pay, a turn each];
 *  - LIVING_CHARACTERS_AT_TURN_15, a figure a realm (a realm with no turn 15 has none);
 *  - HEROES_LOST [its heroes who fell, 1], a king apart; and KINGS_LOST_TO each killer [its kings he killed, 1]. A death
 *    is filed in the fallen's row and his killer's: it counts once, from his own realm's row. */
export function theBotsPracticeWanderersAndFallenOfAGame(
  realms: readonly ABotRealm[],
  telemetry: readonly ARowAsThePracticeWanderersAndFallenReadIt[],
  botChoices: readonly Pick<TheBotsRecordOfARealmsTurn, 'realm' | 'practice' | 'wanderers'>[],
): Stats {
  const s: Stats = {};
  const isABot = new Set(realms.map((r) => r.realm));
  const zero = (): PerRealm => new Map(realms.map((r) => [r.realm, [0, 0]]));
  const practice = new Map<string, PerRealm>(
    [
      PRACTICE_UNDER_A_MORE_SKILLED_COMRADE,
      PRACTICE_BESIDE_A_COMRADE_OF_HIS_LEVEL,
      PRACTICE_AT_THE_TOP_OF_THE_SKILL,
      PRACTICE_ALONE,
    ].map((base) => [base, zero()]),
  );
  const inSight = zero();
  const couldPay = zero();
  const hires = zero();
  for (const turn of botChoices) {
    if (!isABot.has(turn.realm)) continue;
    const p = turn.practice;
    const itsPractice = p
      ? p.underAMoreSkilledComrade + p.besideAComradeOfHisLevel + p.atTheTopOfTheSkill + p.alone
      : 0;
    for (const [base, n] of [
      [PRACTICE_UNDER_A_MORE_SKILLED_COMRADE, p?.underAMoreSkilledComrade ?? 0],
      [PRACTICE_BESIDE_A_COMRADE_OF_HIS_LEVEL, p?.besideAComradeOfHisLevel ?? 0],
      [PRACTICE_AT_THE_TOP_OF_THE_SKILL, p?.atTheTopOfTheSkill ?? 0],
      [PRACTICE_ALONE, p?.alone ?? 0],
    ] as const) {
      const v = practice.get(base)?.get(turn.realm);
      if (!v) continue;
      v[0] += n;
      v[1] += itsPractice;
    }
    for (const [perRealm, n] of [
      [inSight, turn.wanderers?.inSight ?? 0],
      [couldPay, turn.wanderers?.itCouldPay ?? 0],
    ] as const) {
      const v = perRealm.get(turn.realm);
      if (!v) continue;
      v[0] += n;
      v[1] += 1;
    }
    const h = hires.get(turn.realm);
    if (h) h[1] += turn.wanderers?.itCouldPay ?? 0;
  }
  const atTurn15: PerRealm = new Map();
  const heroesLost: PerRealm = new Map(realms.map((r) => [r.realm, [0, 1]]));
  const kingsLost = new Map<AKillerOfAKing, PerRealm>(
    THE_KILLERS_OF_A_KING.map((killer) => [killer, new Map(realms.map((r) => [r.realm, [0, 1]]))]),
  );
  for (const row of telemetry) {
    const realm = row.player_index;
    if (!isABot.has(realm)) continue;
    const h = hires.get(realm);
    for (const hero of Object.values(row.orders?.chars ?? {}))
      for (const phase of hero.ph ?? []) if (phase?.a === 'hire' && h) h[0] += 1;
    if (row.turn === THE_TURN_BETWEEN_THE_TWO_THE_COURT_IS_READ_AT) atTurn15.set(realm, [row.post.chars ?? 0, 1]);
    const counted = new Set<string>();
    for (const d of row.outcomes.deaths.list) {
      const key = `${String(d.ph)}:${String(d.charId)}`;
      if (d.pi !== realm || counted.has(key)) continue;
      counted.add(key);
      const v = d.king ? kingsLost.get(theKillerOfAKing(d, row))?.get(realm) : heroesLost.get(realm);
      if (v) v[0] += 1;
    }
  }
  for (const [base, perRealm] of practice) slicedWithTheMode(s, base, perRealm, realms);
  slicedWithTheMode(s, WANDERERS_IN_SIGHT_A_TURN, inSight, realms);
  slicedWithTheMode(s, WANDERERS_IT_COULD_PAY_A_TURN, couldPay, realms);
  slicedWithTheMode(s, HIRE_ORDERS_FOR_EACH_WANDERER_IT_COULD_PAY, hires, realms);
  slicedWithTheMode(s, LIVING_CHARACTERS_AT_TURN_15, atTurn15, realms);
  slicedWithTheMode(s, HEROES_LOST, heroesLost, realms);
  for (const [killer, perRealm] of kingsLost) slicedWithTheMode(s, KINGS_LOST_TO + killer, perRealm, realms);
  return s;
}

/** One of these figures: a group of its own, as the way of play is. */
export const isOfTheBotsPracticeWanderersOrFallen = (key: string): boolean =>
  [
    PRACTICE_UNDER_A_MORE_SKILLED_COMRADE,
    PRACTICE_BESIDE_A_COMRADE_OF_HIS_LEVEL,
    PRACTICE_AT_THE_TOP_OF_THE_SKILL,
    PRACTICE_ALONE,
    WANDERERS_IN_SIGHT_A_TURN,
    WANDERERS_IT_COULD_PAY_A_TURN,
    HIRE_ORDERS_FOR_EACH_WANDERER_IT_COULD_PAY,
    LIVING_CHARACTERS_AT_TURN_15,
    HEROES_LOST,
    KINGS_LOST_TO,
  ].some((start) => key.startsWith(start));

/** A statistic of the abilities (the vm half's): left out of a comparison when the vm half isn't played. */
export const isAnAbilitysFigure = (key: string): boolean =>
  key.startsWith(ABILITY_USED) || key.startsWith(ABILITY_USED_AT_ALL);

/** One of the bots' results: a group of its own within the bots' statistics, so the report counts it as a
 *  first appearance where the base has none of it (report.ts's theStatisticsOnlyOneSideHas). */
export const isOneOfTheBotsResults = (key: string): boolean =>
  [WON_THE_GAME, THE_RECKONINGS_SCORE, STILL_IN_THE_GAME_AT_TURN, HOLDS_LAND_AT_TURN, ABILITY_USED_AT_ALL].some(
    (start) => key.startsWith(start),
  );
