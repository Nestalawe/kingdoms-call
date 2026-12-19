// The bots' statistics (B-17d, BOT-S1 and S2): what each bot realm did in a game of the balance matrix, summed by the
// realm's alignment and by its race. Each figure is a statistic in stats.ts's form, a [sum, count] pair a game, named
// 'base | slice' ('bots: ability used: consecrate | by alignment: Divine'), so paired.ts's noise rule judges it as any
// other slice. Only slices: none is a headline figure, so none reaches the overall answer (meaningfulChanges).
//
// The figures, each per bot realm in the game (the count: the realms of the slice), from:
// - the telemetry: the orders given, by kind (`orders.chars[id].ph[].a`, after the turn fills an empty phase with
//   Defend); the gold left unspent at each turn's end (`post.gold`: its count is the realm's turns, a mean per turn);
// - the bots' record of their choices (B-17b, play.ts's botChoices): the orders the hygiene dropped, by reason; the
//   phases with nothing else to do (every padding order by its kind, and the phases left empty); the casts left
//   unused (each hero's limit in a school as the hygiene applies it, less the casts he is given);
// - the count of each alignment ability's use by its key (B-17c, every-realm.ts's abilityUses): a use, or a typed
//   stand-in, each under a base of its own; an ability not countable yet has none. An ability counts only for the
//   realms of its alignment: its alignment slice is its own alignment's, and its race slices are of those realms.
// The page half (play.ts) gives the first two, the vm half (every-realm.ts) the third: run.ts joins them by the game's
// id and the realm's seat. Both halves seat realm i with the game's alignments[i] and races[i] (by index, mod their
// length: play.ts's setupGame, tests/lib/matrix-game.ts), and run.ts checks the vm's states are the page's.
// - the game's end and the telemetry (B-17ax, theBotsResultsOfAGame): each realm's win, the Reckoning's score, and
//   whether it is still in the game and still holds land at turns 10 and 20; with the count by key, each ability used
//   at all. These are sliced by alignment in each mode too (normal or hostile bots). The page's telemetry rows give the
//   realms' ends of turn; a game played in the vm has no such rows, so theRowsOfAStateAsTheResultsReadThem builds them
//   from each turn's saved state, and the game's end is its last state's `gameOver`.
// - the relations each turn's save keeps, and the battles between two realms in the telemetry (B-50,
//   theBotsWarsAndEmptyTreasuriesOfAGame): each realm's wars, those with no battle, and its turns ended with no gold.
// - the GM log's lines of bands hired and pacts made, and who holds each province after each turn (B-50,
//   theBotsBandsAndBoughtLandOfAGame): each realm's bands hired, its bought land soon lost, its land at turn 10.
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
  aStoredLineOfOneOfTheKinds,
  baseOf,
  BOUGHT_LAND_SOON_LOST,
  HOLDS_LAND_AT_TURN,
  STILL_IN_THE_GAME_AT_TURN,
  THE_TREASURY_ENDED_A_TURN_EMPTY,
  WARS_WITH_NO_BATTLE,
  WON_THE_GAME,
  type Battle,
  type GameOver,
  type Stats,
  type TelemetryRow,
  type TheKindOfAStoredLine,
} from './stats.ts';
import { howAnAbilitysUseIsCounted } from './the-count-of-each-alignment-abilitys-use-by-its-key.ts';

/** The start of every base of the bots' statistics. */
export const THE_BOTS_STATISTICS = 'bots: ';
export const ORDERS_GIVEN = 'bots: orders given: ';
export const ORDERS_THE_HYGIENE_DROPPED = 'bots: orders the hygiene dropped';
export const PHASES_WITH_NOTHING_ELSE_TO_DO = 'bots: phases with nothing else to do';
export const CASTS_LEFT_UNUSED = 'bots: casts left unused';
export const ROOM_UNDER_THE_CAST_LIMITS = 'bots: room under the cast limits';
export const GOLD_UNSPENT = "bots: gold unspent at a turn's end";
export const ABILITY_USED = 'bots: ability used: ';
export const ABILITY_STAND_IN = "bots: an ability's stand-in: ";
/** The wars a realm was in, a count (B-50). */
export const WARS = 'bots: wars';
export { THE_TREASURY_ENDED_A_TURN_EMPTY, WARS_WITH_NO_BATTLE };
/** The mercenary bands a realm hired, and the land it holds, counts (B-50). */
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

/** Each base's [sum, count] per realm, summed by alignment, by race and by alignment in the realm's mode (B-17ax's
 *  figures only), over `realms`; a realm `perRealm` lacks has none of it ([0, 0]). */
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

/** Each bot realm's results (B-17ax): won the game [0/1, 1] (a game not ended by turn 30 has no winner, so every realm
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

/** Each bot realm's wars and empty treasuries (B-50), by alignment, race and mode:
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

/** One of the figures of the wars and the empty treasuries (B-50): a group of its own, as the results are. */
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

/** The base an ability's figure goes under: its use, its stand-in, or none (not countable yet). */
export function theBaseOfAnAbilitysFigure(key: AlignmentAbilitySlug): string | null {
  const how = howAnAbilitysUseIsCounted(key);
  if (how.by === 'not countable yet') return null;
  return (how.by === 'a stand-in from the state' ? ABILITY_STAND_IN : ABILITY_USED) + key;
}

/** Every ability key, in the registry's order. */
export const THE_ABILITY_KEYS: readonly AlignmentAbilitySlug[] = Object.keys(ALIGNMENT_ABILITIES).filter(
  (k): k is AlignmentAbilitySlug => k in ALIGNMENT_ABILITIES,
);

/** The vm half's figures of a game: each ability's uses (or its stand-in), for the bot realms of its alignment. */
export function theBotsStatisticsOfTheAbilities(
  realms: readonly ABotRealm[],
  abilityUses: Partial<Record<AlignmentAbilitySlug, Record<number, number>>>,
): Stats {
  const s: Stats = {};
  for (const key of THE_ABILITY_KEYS) {
    const base = theBaseOfAnAbilitysFigure(key);
    if (!base) continue;
    const ofItsAlignment = realms.filter((r) => r.alignment === ALIGNMENT_ABILITIES[key].alignment);
    const uses = abilityUses[key] ?? {};
    const perRealm: PerRealm = new Map(ofItsAlignment.map((r) => [r.realm, [uses[r.realm] ?? 0, 1]]));
    sliced(s, base, perRealm, ofItsAlignment);
    // used at all, a realm (B-17ax): 0 or 1 each, so two realms of one alignment in a game count apart; a stand-in
    // is no use, so it has none
    if (base !== ABILITY_USED + key) continue;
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

/** Each bot realm's bands and bought land (B-50), by alignment, race and mode:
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

/** One of the figures of the bands and the bought land (B-50): a group of its own, as the wars are. */
export const isOfTheBotsBandsOrBoughtLand = (key: string): boolean =>
  [BANDS_HIRED, BOUGHT_LAND_SOON_LOST].includes(baseOf(key)) || key.startsWith(LAND_AT_TURN);

/** A statistic of the abilities (the vm half's): left out of a comparison when the vm half isn't played. */
export const isAnAbilitysFigure = (key: string): boolean =>
  key.startsWith(ABILITY_USED) || key.startsWith(ABILITY_STAND_IN) || key.startsWith(ABILITY_USED_AT_ALL);

/** One of the bots' results (B-17ax): a group of its own within the bots' statistics, so the report counts it as a
 *  first appearance where the base has none of it (report.ts's theStatisticsOnlyOneSideHas). */
export const isOneOfTheBotsResults = (key: string): boolean =>
  [WON_THE_GAME, THE_RECKONINGS_SCORE, STILL_IN_THE_GAME_AT_TURN, HOLDS_LAND_AT_TURN, ABILITY_USED_AT_ALL].some(
    (start) => key.startsWith(start),
  );
