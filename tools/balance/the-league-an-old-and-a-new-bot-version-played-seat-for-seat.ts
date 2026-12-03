// The league (B-17ae; BOT-L2, L5, L6, L7): two versions of the bots, each a weights file, play the same seeded all-bot
// games seat for seat, and each realm's figures are summed by the version that played it. Local only (a maintainer's
// answer of 2 December): no CI job runs it. `npm run league` (league-run.ts) plays it in the engine's vm, one worker a
// core (league-worker.ts); this file holds what doesn't need the vm, so the tests reach it on the engine's modules.
//
// A deal is a map rung (3 to 6 realms), a mode (normal or hostile computer realms), an alignment rotation (0 to 6, the
// matrix's `rotate`), a race rotation, a sea share and a seed. Each deal is played twice on its one seed: as dealt, the
// even seats old and the odd seats new; mirrored, the other way round. Over the seven alignment rotations of a rung and
// mode each version plays each alignment in each seat equally often. With one version on both sides the two games of a
// deal are the same game with the labels swapped, so a version against itself comes out exactly even on every figure.
// - quick: 4 rungs × 2 modes × 7 alignment rotations, the race rotation turning with the alignments' = 56 deals, 112
//   games;
// - full: the same with every race rotation for each alignment rotation (7 × 4) = 224 deals, 448 games a round; five
//   rounds by default (2,240 games), each on its own seeds.
// The figures are B-17ax's (each realm's win, the Reckoning's score, still in the game and holding land at turns 10 and
// 20, each ability used at all) and BOT-S's count of each ability's use, each realm's under its version.
// An outside seat (B-17ai: the scripted realm, or a recorded realm; the-leagues-outside-seats-the-scripted-realm-and-a-
// recorded-realm.ts) holds one realm in both games of a deal, the same in each; the versions alternate on the others.
import { ALIGNMENTS, MAX_TURNS, RACES, rotate, type GameSpec, type TheSeatsOfAGamesBotRealms } from './matrix.ts';
import type { GameOver, Stats } from './stats.ts';
import {
  theBotRealmsOfAGame,
  theBotsResultsOfAGame,
  theBotsStatisticsOfTheAbilities,
  theRowsOfAStateAsTheResultsReadThem,
  type ARowAsTheResultsReadIt,
} from './the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import {
  countATurn,
  countTheSetUp,
  noUsesYet,
  theTurnAsTheCountReadsIt,
  theWorldAsTheCountReadsIt,
  type APlayedTurnAsTheCountTakesIt,
} from './the-count-of-each-alignment-abilitys-use-by-its-key.ts';
import { slotRowsJsonOf, stampedAsTheShellSaves } from '../../tests/lib/matrix-game.ts';
import type { AnOutsideSeatsGame } from './the-leagues-outside-seats-the-scripted-realm-and-a-recorded-realm.ts';

/** The two versions a league plays: the one a change starts from, and the change. */
export type ABotVersion = 'old' | 'new';
/** Who holds a realm of a league game: a version, or an outside seat (B-17ai), whose realm counts for neither. */
export type ARealmsHolder = ABotVersion | 'outside';
export const THE_TWO_VERSIONS: readonly ABotVersion[] = ['old', 'new'];

/** How much of the league is played. */
export type TheLeaguesSize = 'quick' | 'full';

/** The map rungs (the matrix's realms a map) and the modes a league deals. */
export const THE_LEAGUES_RUNGS = [3, 4, 5, 6] as const;
export const THE_LEAGUES_MODES: readonly GameSpec['diplomacy'][] = ['normal', 'hostile'];
/** The sea shares a league's deals take in turn (the matrix's two). */
export const THE_LEAGUES_SEA_SHARES = [20, 50] as const;
/** The full league's rounds unless more are asked for. */
export const THE_FULL_LEAGUES_ROUNDS = 5;
/** The first deal's seed: apart from the matrix's sets A (1000 on) and B (2000 on). */
export const THE_LEAGUES_FIRST_SEED = 3000;

/** A version's weights as a seat plays them: its weights file and what each alignment changes in it. */
export interface ABotVersionsWeights {
  readonly weights: unknown;
  readonly overlays?: unknown;
}

/** One game of the league: a matrix game with each realm's version and the seats that play them. */
export interface ALeagueGame extends GameSpec {
  /** The deal the game is one of (its two games share it). */
  deal: string;
  /** As dealt (even seats old), or mirrored (even seats new). */
  side: 'as dealt' | 'mirrored';
  /** Each realm's version, by its index ('outside' for the realm an outside seat holds). */
  versions: ARealmsHolder[];
  /** The outside seat, if one holds a realm: the scripted realm (realm 0, the game's group 'scripted'), or a
   *  recording (its file, read by league-run.ts) in its own game. */
  outside?: { seat: 'scripted' } | { seat: 'recording'; file: string };
  /** The alignment and race rotations of the deal, and its round (from 1). */
  alignmentRotation: number;
  raceRotation: number;
  round: number;
}

const pad = (n: number, width: number) => String(n).padStart(width, '0');

/** Each realm's version in a game of a deal: as dealt the even seats old, mirrored the even seats new; the realm an
 *  outside seat holds, if any, is the same in both. */
export function theVersionsOfTheSeats(
  realms: number,
  side: ALeagueGame['side'],
  outsideRealm?: number,
): ARealmsHolder[] {
  return Array.from({ length: realms }, (_, i) =>
    i === outsideRealm ? 'outside' : (i % 2 === 0) === (side === 'as dealt') ? 'old' : 'new',
  );
}

/** The league's games with the scripted realm holding realm 0 of each (B-17ai): the game's group 'scripted', so the
 *  matrix's set-up makes realm 0 a player's and its slot sends the scripted orders; the versions on the others. */
export function withTheScriptedRealmInEveryGame(games: readonly ALeagueGame[]): ALeagueGame[] {
  return games.map((g) => ({
    ...g,
    group: 'scripted',
    versions: theVersionsOfTheSeats(g.realms, g.side, 0),
    outside: { seat: 'scripted' },
  }));
}

/** The deal of a recording (B-17ai): its own matrix game on its own seed, played as dealt and mirrored, the realm
 *  it holds the same in both. `n` numbers the recordings of a league from 1. */
export function theDealOfARecording(spec: GameSpec, realm: number, file: string, n: number): ALeagueGame[] {
  const deal = `recording-${pad(n, 2)}`;
  return (['as dealt', 'mirrored'] as const).map((side) => ({
    ...spec,
    id: `${deal}${side === 'as dealt' ? 'a' : 'b'}`,
    deal,
    side,
    versions: theVersionsOfTheSeats(spec.realms, side, realm),
    alignmentRotation: -1,
    raceRotation: -1,
    round: 1,
    outside: { seat: 'recording', file },
  }));
}

/** The league's games, in the order they are reported: each deal's game as dealt, then mirrored. `rounds` counts for
 *  the full league only (the quick league is one round). */
export function theLeaguesGames(size: TheLeaguesSize, rounds = THE_FULL_LEAGUES_ROUNDS): ALeagueGame[] {
  const games: ALeagueGame[] = [];
  let deals = 0;
  const theRounds = size === 'quick' ? 1 : rounds;
  for (let round = 1; round <= theRounds; round++) {
    let inTheRound = 0;
    for (const realms of THE_LEAGUES_RUNGS)
      for (const mode of THE_LEAGUES_MODES)
        for (let k = 0; k < ALIGNMENTS.length; k++) {
          const raceRotations = size === 'quick' ? [k % RACES.length] : RACES.map((_, r) => r);
          for (const r of raceRotations) {
            const deal = `league-${pad(deals + 1, 4)}`;
            const seaPct = THE_LEAGUES_SEA_SHARES[inTheRound % THE_LEAGUES_SEA_SHARES.length] ?? 20;
            for (const side of ['as dealt', 'mirrored'] as const)
              games.push({
                id: `${deal}${side === 'as dealt' ? 'a' : 'b'}`,
                group: 'bots',
                seed: THE_LEAGUES_FIRST_SEED + deals,
                realms,
                seaPct,
                diplomacy: mode,
                races: rotate(RACES, r),
                alignments: rotate(ALIGNMENTS, k),
                deal,
                side,
                versions: theVersionsOfTheSeats(realms, side),
                alignmentRotation: k,
                raceRotation: r,
                round,
              });
            deals++;
            inTheRound++;
          }
        }
  }
  return games;
}

/** The seats of a league game: each realm's version's weights and overlays. */
export function theSeatsOfALeagueGame(
  game: Pick<ALeagueGame, 'versions'>,
  theVersions: Readonly<Record<ABotVersion, ABotVersionsWeights>>,
): TheSeatsOfAGamesBotRealms {
  return Object.fromEntries(
    game.versions.flatMap((version, realm) => {
      if (version === 'outside') return [];
      const { weights, overlays } = theVersions[version];
      return [[realm, overlays === undefined ? { weights } : { weights, overlays }]];
    }),
  );
}

/** What a league game is played on: a new world for a game's set-up, and one turn of a saved world on its slot rows
 *  and seats, as the shell plays it, with perception's events (for the count of each ability's use). The tool's is the
 *  engine's vm (league-worker.ts); the tests' the engine's modules. */
export interface AnEngineALeagueGameIsPlayedOn {
  newWorld(game: GameSpec): string;
  play(
    state: string,
    rows: unknown[],
    seats: TheSeatsOfAGamesBotRealms,
  ): {
    S2: unknown;
    perception?: { events: APlayedTurnAsTheCountTakesIt['events'] };
    reports?: Record<number, Record<string, unknown>>;
  };
}

/** A recorded realm's orders for each turn, given what its realm read after the turn before (no report on turn 1):
 *  the payload, and what the league reports of the seat when the game is done (B-17ai). */
export interface ARecordedRealmsOrders {
  realm: number;
  ordersFor(turn: number, report: Record<string, unknown> | null): Promise<unknown>;
  whatItDid(): AnOutsideSeatsGame;
}

/** What a league game gives: its set-up, how it ended, and each version's figures over the realms it played. */
export interface ALeagueGamesResult {
  id: string;
  deal: string;
  side: ALeagueGame['side'];
  seed: number;
  realms: number;
  mode: GameSpec['diplomacy'];
  versions: ARealmsHolder[];
  /** What the outside seat did, if one held a realm (B-17ai). */
  outside?: AnOutsideSeatsGame;
  /** The turns played (to the game's end, or the last turn played). */
  turns: number;
  /** Whether the game ended (a game not ended by its last turn has no winner). */
  ended: boolean;
  winner: number | null;
  stats: Record<ABotVersion, Stats>;
}

/** The slice every realm of a version falls in, beside its slices by alignment, race and mode. */
export const EVERY_REALM = 'every realm';
const BY_ALIGNMENT = ' | by alignment: ';

/** Each base's slices by alignment summed into its slice of every realm (each realm is in one alignment's slice). */
export function withTheSliceOfEveryRealm(stats: Stats): Stats {
  const all: Stats = { ...stats };
  for (const [key, [sum, count]] of Object.entries(stats)) {
    const at = key.indexOf(BY_ALIGNMENT);
    if (at < 0) continue;
    const theKey = `${key.slice(0, at)} | ${EVERY_REALM}`;
    const v = all[theKey] ?? [0, 0];
    all[theKey] = [v[0] + sum, v[1] + count];
  }
  return all;
}

/** Plays `game` on `engine`, the seats from `theVersions`, to its end or `turns` turns, and returns each version's
 *  figures: B-17ax's results from each turn's state and the last state's end, and the count of each ability's use.
 *  A recorded realm (`recorded`, B-17ai) sends its orders each turn from what it read after the turn before. */
export async function playALeagueGame(
  engine: AnEngineALeagueGameIsPlayedOn,
  game: ALeagueGame,
  theVersions: Readonly<Record<ABotVersion, ABotVersionsWeights>>,
  turns = MAX_TURNS,
  recorded?: ARecordedRealmsOrders,
): Promise<ALeagueGamesResult> {
  const seats = theSeatsOfALeagueGame(game, theVersions);
  let state = engine.newWorld(game);
  const abilityUses = noUsesYet();
  countTheSetUp(theWorldAsTheCountReadsIt(state), abilityUses);
  const rows: ARowAsTheResultsReadIt[] = [];
  let played = 0;
  let report: Record<string, unknown> | null = null;
  for (let t = 1; t <= turns; t++) {
    const before = JSON.parse(state) as { turn: number; gameOver?: GameOver | null };
    if (before.gameOver) break;
    const sent = recorded ? await recorded.ordersFor(before.turn, report) : undefined;
    const r = engine.play(state, JSON.parse(slotRowsJsonOf(game, state, before.turn, sent)) as unknown[], seats);
    if (recorded) report = r.reports?.[recorded.realm] ?? null;
    const after = stampedAsTheShellSaves(JSON.stringify(r.S2));
    countATurn(theTurnAsTheCountReadsIt({ before: state, after, events: r.perception?.events ?? [] }), abilityUses);
    rows.push(...theRowsOfAStateAsTheResultsReadThem(JSON.parse(after) as object, t));
    state = after;
    played = t;
  }
  const gameOver = (JSON.parse(state) as { gameOver?: GameOver | null }).gameOver ?? null;
  const realms = theBotRealmsOfAGame(game);
  const uses = Object.fromEntries(abilityUses);
  const stats = (version: ABotVersion): Stats => {
    const ofTheVersion = realms.filter((r) => game.versions[r.realm] === version);
    return withTheSliceOfEveryRealm({
      ...theBotsResultsOfAGame(ofTheVersion, rows, gameOver),
      ...theBotsStatisticsOfTheAbilities(ofTheVersion, uses),
    });
  };
  return {
    id: game.id,
    deal: game.deal,
    side: game.side,
    seed: game.seed,
    realms: game.realms,
    mode: game.diplomacy,
    versions: game.versions,
    ...(recorded ? { outside: recorded.whatItDid() } : game.outside ? { outside: { seat: 'scripted', realm: 0 } } : {}),
    turns: played,
    ended: gameOver != null,
    winner: gameOver?.winner ?? null,
    stats: { old: stats('old'), new: stats('new') },
  };
}

/** One figure of the league: each version's [sum, count] over its realms, and the new version's mean less the old's
 *  (none where either has no realm with it). */
export interface ALeaguesFigure {
  figure: string;
  old: [number, number];
  new: [number, number];
  difference: number | null;
}

/** Each figure of the league's games, summed by version, in the figures' order. Each deal's two games are summed
 *  first, then the deals in turn, so a version against itself comes out exactly even (its two games' sums are the same
 *  numbers added in the other order). */
export function theLeaguesFigures(results: readonly ALeagueGamesResult[]): ALeaguesFigure[] {
  const byDeal = new Map<string, ALeagueGamesResult[]>();
  for (const r of results) byDeal.set(r.deal, [...(byDeal.get(r.deal) ?? []), r]);
  const keys = new Set<string>();
  for (const r of results) for (const v of THE_TWO_VERSIONS) for (const k of Object.keys(r.stats[v])) keys.add(k);
  const total: Record<ABotVersion, Map<string, [number, number]>> = { old: new Map(), new: new Map() };
  for (const games of byDeal.values())
    for (const v of THE_TWO_VERSIONS)
      for (const key of keys) {
        let sum = 0;
        let count = 0;
        for (const g of games) {
          const [s, c] = g.stats[v][key] ?? [0, 0];
          sum += s;
          count += c;
        }
        const t = total[v].get(key) ?? [0, 0];
        total[v].set(key, [t[0] + sum, t[1] + count]);
      }
  return [...keys].sort().map((figure) => {
    const old = total.old.get(figure) ?? [0, 0];
    const theNew = total.new.get(figure) ?? [0, 0];
    return {
      figure,
      old,
      new: theNew,
      difference: old[1] > 0 && theNew[1] > 0 ? theNew[0] / theNew[1] - old[0] / old[1] : null,
    };
  });
}

/** The league's games: how many ended, and how many each version won. */
export function theLeaguesGamesInBrief(results: readonly ALeagueGamesResult[]): {
  games: number;
  ended: number;
  wonBy: Record<ABotVersion, number>;
} {
  const wonBy: Record<ABotVersion, number> = { old: 0, new: 0 };
  for (const r of results) {
    const version = r.winner == null ? undefined : r.versions[r.winner];
    if (version && version !== 'outside') wonBy[version]++;
  }
  return { games: results.length, ended: results.filter((r) => r.ended).length, wonBy };
}
