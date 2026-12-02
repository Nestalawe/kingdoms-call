// Every seat on changed weights plays as the newest weights edited to them, in whole bot games (B-17ad2, BOT-L1): a
// few seeded all-bot games, played three ways from the same seed on fresh modules: unchanged; every bot realm seated
// (resolveTurn's seats, as the league hands them) on a weights file with every number changed; and no seats, with the
// newest weights file itself edited to those numbers. The seated games and the edited games are the same, turn by turn:
// every weight a bot realm reads while it plans is its seat's, and no read that changes play escapes the seat (a read
// outside it would take the unchanged newest weights in the seated games only). That both differ from the unchanged
// games only guards against a test that passes for nothing (changes no game shows). A seated turn that leaves one bot
// realm with no seat stops.
// Level 3 (simulation): whether any read escapes the seat shows only in what the bots happen to do over whole games;
// the seat module's own cases are unit/a-turn-the-league-seats-checks-each-seats-weights-and-stops-when-a-bot-realm-
// that-plans-has-none.test.ts and B-17ad1's. On the engine's modules (lib/a-staged-turn-on-the-engines-modules.ts's
// play), not the vm. A property of every game, so it plays on any seed: KC_SEED. Can't see: a read on a path these
// games never take (each path's read goes through the same live view: B-17ad1's static test). The changed file keeps
// the lair rating's weights (strategyLairRating) as they are: the hunting rumours' order reads them through the bots'
// lair rating in the middle of a phase, for no realm's plan, so it reads the newest weights in a seated turn too
// (KD-585's open part, a maintainer's question); changed, they would move the edited games only. The game set-up reads
// the newest weights in every way here (the league deals each realm's alignment itself): the newest file is edited only
// once the worlds are made.
import { describe, expect, test, vi } from 'vitest';
import { aStagedTurnOnTheEnginesModules, type World } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const GAMES = 2;
const TURNS = 8;
const REALMS = 4;
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** A number changed so that play moves but stays within its kind: a whole number one more, a share below one a tenth
 *  less, any other a tenth more. */
const changed = (n: number): number => (Number.isInteger(n) ? n + 1 : n < 1 ? n * 0.9 : n * 1.1);

type AWeightsFile = Record<string, Record<string, number>>;

/** The kinds left as they are: read outside any realm's plan in a seated turn (KD-585's open part). */
const READ_OUTSIDE_THE_SEAT = new Set(['strategyLairRating']);

/** Every number of `weights` changed (changed), but the kinds read outside the seat, as a new plain file. */
function everyNumberChanged(weights: AWeightsFile): AWeightsFile {
  return Object.fromEntries(
    Object.entries(weights).map(([kind, names]) => [
      kind,
      READ_OUTSIDE_THE_SEAT.has(kind)
        ? names
        : Object.fromEntries(Object.entries(names).map(([name, n]) => [name, changed(n)])),
    ]),
  );
}

type TheWay = 'unchanged' | 'every realm seated on changed weights' | 'the newest weights edited';

/** Plays GAMES all-bot games of TURNS turns, the way named, on fresh modules seeded SEED, and returns each world after
 *  each turn (as JSON). `seatsLeaveOut`: a realm left with no seat (the strict check). */
async function playTheGames(way: TheWay, seatsLeaveOut?: number): Promise<string[]> {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { generateBotSetups } = await import('../../src/engine/bots/setup.ts');
  const { generateNewGame } = await import('../../src/engine/world/generate.ts');
  const { THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION } =
    await import('../../src/engine/bots/the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts');
  const theNewest: AWeightsFile = JSON.parse(JSON.stringify(THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION)) as AWeightsFile;
  const theChanged = everyNumberChanged(theNewest);
  const seats =
    way === 'every realm seated on changed weights'
      ? Object.fromEntries(
          Array.from({ length: REALMS }, (_, pi) => pi)
            .filter((pi) => pi !== seatsLeaveOut)
            .map((pi) => [pi, { weights: theChanged, overlays: {} }]),
        )
      : undefined;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const worlds: string[] = [];
  try {
    const games = Array.from({ length: GAMES }, (_, g) => {
      const setup = generateBotSetups([], REALMS, 0).map((b) => ({
        ...b,
        gamePlayerId: 'gp' + String(b.id),
        name: b.kingdomName,
      }));
      const made = generateNewGame(setup, { cols: 9, rows: 7 }, 999, { seaPct: 20 + 30 * g }) as unknown as World;
      made['botDifficulty'] = 'hard';
      made['botDiplomacy'] = g % 2 ? 'hostile' : 'normal';
      made['turnMode'] = { mode: 'manual', time: '20:00', everyDays: 1, nextDeadlineAt: null, turnRanAt: null };
      const rows = setup.map((sp) => ({
        id: sp.gamePlayerId,
        user_id: null,
        player_index: sp.id,
        display_name: sp.name,
        orders: null,
        orders_submitted: false,
        turn_report: JSON.stringify({ isBot: true }),
      }));
      return { made, rows };
    });
    // the newest weights file edited, once the worlds are made (these modules are fresh, and dropped by the next run's)
    if (way === 'the newest weights edited')
      for (const [kind, names] of Object.entries(theChanged))
        Object.assign(Reflect.get(THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION, kind) as object, names);
    for (const { made, rows } of games) {
      let state = JSON.stringify(made);
      for (let t = 1; t <= TURNS; t++) {
        state = JSON.stringify(sc.play(state, rows, seats).S2);
        worlds.push(state);
      }
    }
  } finally {
    warn.mockRestore();
  }
  return worlds;
}

describe(`${String(GAMES)} whole all-bot games of ${String(TURNS)} turns, seated and edited`, () => {
  test(
    'every realm seated on changed weights plays as the newest weights edited to them, and both move play',
    async () => {
      const unchanged = await playTheGames('unchanged');
      const seated = await playTheGames('every realm seated on changed weights');
      const edited = await playTheGames('the newest weights edited');
      expect(seated.length).toBe(GAMES * TURNS);
      const turnsTheSame = (a: string[], b: string[]) => a.filter((w, i) => w === b[i]).length;
      expect(turnsTheSame(seated, edited), 'turns where the seated games and the edited games are the same').toBe(
        GAMES * TURNS,
      );
      expect(
        turnsTheSame(seated, unchanged),
        'turns where the seated games and the unchanged games are the same',
      ).toBeLessThan(GAMES * TURNS);
    },
    timeLimitForTheWork({ matrixGamesPlayed: 3 }).timeout,
  );

  test(
    'a seated turn that leaves a bot realm with no seat stops',
    async () => {
      await expect(playTheGames('every realm seated on changed weights', 2)).rejects.toThrow(
        /bot realm 2 plans in a turn whose seats are given, but no seat is given for it/,
      );
    },
    timeLimitForTheWork({ matrixGamesPlayed: 1 }).timeout,
  );
});
