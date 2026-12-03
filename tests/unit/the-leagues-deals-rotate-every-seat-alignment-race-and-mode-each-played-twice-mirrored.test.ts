// The league's deals (B-17ae: tools/the-league/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts): a deal
// is a map rung, a mode, an alignment rotation, a race rotation, a sea share and a seed, played twice on its seed, the
// seats' versions swapped. Over a rung and mode's seven alignment rotations each version plays each alignment in each
// seat equally often; the quick league is 112 games, the full 448 a round; each seat's weights are its version's. And
// the sums: each version's figures summed deal by deal, the new version's mean less the old's.
// Level 1 (unit): the plan of games and the sums are pure functions of the league's size and of made-up results; no
// game is played. Whether a version against itself comes out exactly even on real games is the simulation test's
// (simulation/the-league-of-a-bot-version-against-itself-is-even-and-a-seat-planted-worse-is-reported-worse.test.ts).
import { describe, expect, test } from 'vitest';
import {
  ALIGNMENTS,
  type TheSeatsOfAGamesBotRealms,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import {
  EVERY_REALM,
  playALeagueGame,
  THE_LEAGUES_MODES,
  THE_LEAGUES_RUNGS,
  theLeaguesFigures,
  theLeaguesGames,
  theLeaguesGamesInBrief,
  theSeatsOfALeagueGame,
  type ABotVersion,
  type ALeagueGame,
  type ALeagueGamesResult,
  type AnEngineALeagueGameIsPlayedOn,
  withTheSliceOfEveryRealm,
} from '../../tools/the-league/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';

/** How many times each (rung, mode, seat, alignment, version) is played in `games`. */
function theCountsOfEachSeatsAlignmentAndVersion(games: readonly ALeagueGame[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const g of games)
    for (let seat = 0; seat < g.realms; seat++) {
      const key = `${String(g.realms)} ${g.diplomacy} seat ${String(seat)} ${g.alignments[seat] ?? ''} ${g.versions[seat] ?? ''}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  return counts;
}

describe('the deals', () => {
  test('the quick league is 112 games, the full league 448 a round and five rounds unless more are asked for', () => {
    expect(theLeaguesGames('quick')).toHaveLength(4 * 2 * 7 * 2);
    expect(theLeaguesGames('full', 1)).toHaveLength(448);
    expect(theLeaguesGames('full')).toHaveLength(2240);
    expect(theLeaguesGames('full', 7)).toHaveLength(3136);
  });

  test('each deal is played twice on its one seed and set-up, the seats’ versions swapped', () => {
    const games = theLeaguesGames('full', 2);
    const byDeal = Map.groupBy(games, (g) => g.deal);
    expect(byDeal.size).toBe(games.length / 2);
    for (const [, pair] of byDeal) {
      const [asDealt, mirrored] = pair;
      expect(pair).toHaveLength(2);
      if (!asDealt || !mirrored) continue;
      expect([asDealt.side, mirrored.side]).toEqual(['as dealt', 'mirrored']);
      const setUp = ({ seed, realms, seaPct, diplomacy, races, alignments }: ALeagueGame) => ({
        seed,
        realms,
        seaPct,
        diplomacy,
        races,
        alignments,
      });
      expect(setUp(mirrored)).toEqual(setUp(asDealt));
      expect(asDealt.versions).toEqual(asDealt.versions.map((_, i) => (i % 2 === 0 ? 'old' : 'new')));
      expect(mirrored.versions).toEqual(asDealt.versions.map((v) => (v === 'old' ? 'new' : 'old')));
    }
    // every game's id and every deal's seed its own
    expect(new Set(games.map((g) => g.id)).size).toBe(games.length);
    expect(new Set(games.map((g) => g.seed)).size).toBe(games.length / 2);
  });

  test('in each rung and mode each version plays each alignment in each seat equally often, quick and full', () => {
    for (const [size, each] of [
      ['quick', 1],
      ['full', 4 * 3],
    ] as const) {
      const games = size === 'quick' ? theLeaguesGames('quick') : theLeaguesGames('full', 3);
      const counts = theCountsOfEachSeatsAlignmentAndVersion(games);
      for (const realms of THE_LEAGUES_RUNGS)
        for (const mode of THE_LEAGUES_MODES)
          for (let seat = 0; seat < realms; seat++)
            for (const alignment of ALIGNMENTS)
              for (const version of ['old', 'new'] as const)
                expect(counts.get(`${String(realms)} ${mode} seat ${String(seat)} ${alignment} ${version}`), size).toBe(
                  each,
                );
    }
  });

  test('the full league plays each alignment rotation with every race rotation; the quick turns its races with them', () => {
    const quick = theLeaguesGames('quick');
    expect(quick.every((g) => g.raceRotation === g.alignmentRotation % 4)).toBe(true);
    const round = theLeaguesGames('full', 1);
    const turns = new Set(round.map((g) => `${String(g.alignmentRotation)}/${String(g.raceRotation)}`));
    expect(turns.size).toBe(7 * 4);
    // both sea shares, both modes, every rung
    expect(new Set(round.map((g) => g.seaPct))).toEqual(new Set([20, 50]));
    expect(new Set(round.map((g) => g.diplomacy))).toEqual(new Set(THE_LEAGUES_MODES));
    expect(new Set(round.map((g) => g.realms))).toEqual(new Set(THE_LEAGUES_RUNGS));
  });

  test('the same size gives the same games', () => {
    expect(theLeaguesGames('full', 2)).toEqual(theLeaguesGames('full', 2));
  });

  test('each seat plays its version’s weights and overlays', () => {
    const [game] = theLeaguesGames('quick').filter((g) => g.realms === 3 && g.side === 'mirrored');
    if (!game) throw new Error('the quick league has no mirrored game of three realms');
    const old = { weights: { a: 1 } };
    const theNew = { weights: { a: 2 }, overlays: { Good: {} } };
    expect(theSeatsOfALeagueGame(game, { old, new: theNew })).toEqual({ 0: theNew, 1: old, 2: theNew });
  });
});

/** A made-up result of a game of a deal: each version's figures as given. */
const aResult = (
  deal: string,
  side: ALeagueGame['side'],
  stats: Record<ABotVersion, Record<string, [number, number]>>,
  winner: number | null,
): ALeagueGamesResult => ({
  id: deal + side,
  deal,
  side,
  seed: 1,
  realms: 3,
  mode: 'normal',
  versions: side === 'as dealt' ? ['old', 'new', 'old'] : ['new', 'old', 'new'],
  turns: 30,
  ended: winner != null,
  winner,
  stats,
});

describe('the sums', () => {
  test('each version’s figures summed over the games, and the new version’s mean less the old’s', () => {
    const won = 'bots: won the game | by alignment: Good';
    const results = [
      aResult('d1', 'as dealt', { old: { [won]: [1, 2] }, new: { [won]: [0, 1] } }, 0),
      aResult('d1', 'mirrored', { old: { [won]: [0, 1] }, new: { [won]: [0, 2] } }, null),
    ];
    expect(theLeaguesFigures(results)).toEqual([{ figure: won, old: [1, 3], new: [0, 3], difference: -1 / 3 }]);
    expect(theLeaguesGamesInBrief(results)).toEqual({ games: 2, ended: 1, wonBy: { old: 1, new: 0 } });
  });

  test('the games won are counted by the version of the realm that won, old or new, and an unended game by neither', () => {
    // as dealt the realms play old, new, old; mirrored new, old, new
    const results = [
      aResult('d1', 'as dealt', { old: {}, new: {} }, 1),
      aResult('d1', 'mirrored', { old: {}, new: {} }, 1),
      aResult('d2', 'as dealt', { old: {}, new: {} }, 2),
      aResult('d2', 'mirrored', { old: {}, new: {} }, 0),
      aResult('d3', 'as dealt', { old: {}, new: {} }, null),
    ];
    expect(theLeaguesGamesInBrief(results)).toEqual({ games: 5, ended: 4, wonBy: { old: 2, new: 2 } });
  });

  test('a figure one version has no realm for has no difference', () => {
    const f = 'bots: ability used at all: consecrate | by alignment: Divine';
    expect(theLeaguesFigures([aResult('d1', 'as dealt', { old: { [f]: [1, 1] }, new: {} }, null)])).toEqual([
      { figure: f, old: [1, 1], new: [0, 0], difference: null },
    ]);
  });

  test('two games of a deal that are one game with the versions swapped come out exactly even', () => {
    const score = "bots: the Reckoning's score | by alignment: Evil";
    const p: [number, number] = [0.1, 1];
    const q: [number, number] = [0.7, 2];
    const results = [
      aResult('d1', 'as dealt', { old: { [score]: p }, new: { [score]: q } }, 1),
      aResult('d1', 'mirrored', { old: { [score]: q }, new: { [score]: p } }, 1),
      aResult('d2', 'as dealt', { old: { [score]: [0.2, 1] }, new: { [score]: [0.3, 1] } }, 0),
      aResult('d2', 'mirrored', { old: { [score]: [0.3, 1] }, new: { [score]: [0.2, 1] } }, 0),
    ];
    expect(theLeaguesFigures(results).map((f) => f.difference)).toEqual([0]);
  });

  test('each base’s slices by alignment are summed into its slice of every realm; the other slices are not', () => {
    const won = 'bots: won the game';
    expect(
      withTheSliceOfEveryRealm({
        [`${won} | by alignment: Good`]: [1, 2],
        [`${won} | by alignment: Evil`]: [0, 1],
        [`${won} | by race: Human`]: [1, 3],
        [`${won} | by alignment and mode: Good, normal`]: [1, 2],
      }),
    ).toMatchObject({ [`${won} | ${EVERY_REALM}`]: [1, 3] });
  });
});

/** A made-up engine for the league's first deal (three realms: Divine old, Good new, Druidic old, as dealt): a game of
 *  two turns. Each turn the Divine realm's defenders fight with zeal; the Good realm holds only sea; at the second
 *  turn's end the Good realm wins the Reckoning. It keeps the seats each turn is handed. */
function aMadeUpEngine(): { engine: AnEngineALeagueGameIsPlayedOn; seatsHanded: TheSeatsOfAGamesBotRealms[] } {
  const seatsHanded: TheSeatsOfAGamesBotRealms[] = [];
  const realms = [{ alignment: 'Divine' }, { alignment: 'Good' }, { alignment: 'Druidic' }];
  const world = {
    provinces: [
      { owner: 0, terrain: 'plain' },
      { owner: 1, terrain: 'sea' },
      { owner: 2, terrain: 'forest' },
    ],
  };
  const characters = [0, 1, 2].map((player) => ({ player, alive: true }));
  const engine: AnEngineALeagueGameIsPlayedOn = {
    newWorld: () => JSON.stringify({ turn: 1, players: realms, world, characters }),
    play(state, _rows, seats) {
      seatsHanded.push(seats);
      const { turn } = JSON.parse(state) as { turn: number };
      const gameOver =
        turn === 2
          ? {
              turn,
              byReckoning: true,
              winner: 1,
              standings: [
                { index: 1, score: 9 },
                { index: 0, score: 5 },
                { index: 2, score: 3 },
              ],
            }
          : undefined;
      return {
        S2: { turn: turn + 1, players: realms, world, characters, ...(gameOver ? { gameOver } : {}) },
        perception: {
          events: [
            {
              line: { actor: 1, targets: [1, 0], charIds: null },
              fact: {
                kind: "the defender's forces fight with fanatical zeal",
                defName: { heroName: 'Aldric', leaderless: false },
              },
            },
          ],
        },
      };
    },
  };
  return { engine, seatsHanded };
}

describe('a league game, on a made-up engine', () => {
  const [asDealt] = theLeaguesGames('quick');
  if (!asDealt) throw new Error('the quick league has no games');
  const old = { weights: { a: 1 } };
  const theNew = { weights: { a: 2 } };

  test('each turn is handed the seats, each realm its version’s weights, until the game ends', async () => {
    const { engine, seatsHanded } = aMadeUpEngine();
    const r = await playALeagueGame(engine, asDealt, { old, new: theNew });
    expect([r.turns, r.ended, r.winner]).toEqual([2, true, 1]);
    expect(seatsHanded).toEqual([
      { 0: old, 1: theNew, 2: old },
      { 0: old, 1: theNew, 2: old },
    ]);
  });

  test('each version’s results come from the rows of each turn’s state and the last state’s end', async () => {
    const r = await playALeagueGame(aMadeUpEngine().engine, asDealt, { old, new: theNew });
    expect(r.stats.old).toMatchObject({
      [`bots: won the game | ${EVERY_REALM}`]: [0, 2],
      [`bots: the Reckoning's score | ${EVERY_REALM}`]: [8, 2],
      [`bots: still in the game at turn 10 | ${EVERY_REALM}`]: [2, 2],
      [`bots: holds land at turn 20 | ${EVERY_REALM}`]: [2, 2],
    });
    expect(r.stats.new).toMatchObject({
      [`bots: won the game | ${EVERY_REALM}`]: [1, 1],
      'bots: won the game | by alignment: Good': [1, 1],
      [`bots: the Reckoning's score | ${EVERY_REALM}`]: [9, 1],
      [`bots: still in the game at turn 10 | ${EVERY_REALM}`]: [1, 1],
      // its one province is sea
      [`bots: holds land at turn 10 | ${EVERY_REALM}`]: [0, 1],
    });
  });

  test('each ability’s use is counted from each turn’s events, under the version of the realm that used it', async () => {
    const r = await playALeagueGame(aMadeUpEngine().engine, asDealt, { old, new: theNew });
    // the Divine realm (old) fought with zeal in both turns
    expect(r.stats.old['bots: ability used: zeal-of-a-divine-realm | by alignment: Divine']).toEqual([2, 1]);
    expect(r.stats.new['bots: ability used: zeal-of-a-divine-realm | by alignment: Divine']).toBeUndefined();
  });
});
