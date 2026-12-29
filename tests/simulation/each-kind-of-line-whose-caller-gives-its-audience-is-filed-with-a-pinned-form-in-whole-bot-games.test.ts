// Would a line that was one realm's business, filed by a change for the world to see, pass every check? The leak check
// knows a line for one realm alone by its kind's audience in the engine's tables (tests/lib/report-leaks.ts), but a
// kind whose audience is "its event's" is read by whoever its caller names, and no table says who that should be. So
// the audiences such lines are filed with are pinned (a maintainer's choice, 25 December 2026): whole pinned games,
// and each line of such a kind must be filed with a form of audience its kind has in the pinned table
// (tests/lib/the-form-of-the-audience-a-line-is-filed-with.ts). A line told to its realm that is now seen by the
// world, a line with a new grant, or a kind the games file for the first time, fails until its form is pinned, where
// a reviewer reads it.
//
// Level 3 (simulation): the audience a caller gives is known only when the turn files the line, and which callers a
// game reaches is whatever the bots do: no staged turn shows them all, and the unit test beside it
// (tests/unit/the-pinned-table-of-the-audiences-lines-are-filed-with-holds-every-kind-whose-caller-gives-its-
// audience.test.ts) holds only the table's kinds. It plays on the engine's modules imported directly
// (tests/lib/a-staged-turn-on-the-engines-modules.ts's play), with each turn's events recorded.
//
// Its games are pinned: their dice are seeded from THE_SEED, never from KC_SEED, so the forms a run sees are the same
// on every run, and the test fails only when a change to the engine files a line another way (or reaches a new one).
// What it can't see: a kind, or a form of a kind, that no pinned game files (the static test tests/static/each-audience-
// a-caller-writes-beside-its-lines-fact-is-of-a-form-pinned-for-its-kind.test.ts reads those callers' code
// instead); and a form pinned that the games no longer show stays allowed.
//
// Its checks: every form seen is pinned for its kind (each one missing is named, with the first game and turn that
// filed it); every turn handed its events over; and the games filed lines of such kinds at all.
// 4 games of 20 turns with 5 realms.
import { expect, test, vi } from 'vitest';
import { THE_KINDS_WHOSE_AUDIENCE_IS_THEIR_EVENTS } from '../../src/engine/turn/events-and-their-audiences.ts';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import {
  THE_PINNED_TABLES_FILE,
  theFormOfTheAudience,
  thePinnedFormsOfEachKind,
} from '../lib/the-form-of-the-audience-a-line-is-filed-with.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const GAMES = 4;
const TURNS = 20;
const REALMS = 5;
/** The pinned games' dice: this seed, whatever the run's KC_SEED. */
const THE_SEED = 20261225;

// Each game is no bigger than one of the balance matrix's (30 turns at most): a matrix game's allowance each.
test(
  'each line of a kind whose caller gives its audience is filed with a form pinned for its kind, in whole pinned bot games',
  timeLimitForTheWork({ matrixGamesPlayed: GAMES }),
  async () => {
    const sc = await aStagedTurnOnTheEnginesModules({ seed: THE_SEED });
    const { generateBotSetups } = await import('../../src/engine/bots/setup.ts');
    const { generateNewGame } = await import('../../src/engine/world/generate.ts');
    sc.recordTheEvents();
    const theirEvents = new Set(THE_KINDS_WHOSE_AUDIENCE_IS_THEIR_EVENTS);
    const pinned = thePinnedFormsOfEachKind();
    /** Each kind and form seen (`kind: form`), with the first game and turn that filed it. */
    const firstFiled = new Map<string, string>();
    const notPinned = new Map<string, string>();
    let unrecorded = 0;
    for (let g = 0; g < GAMES; g++) {
      const setup = generateBotSetups([], REALMS, 0).map((b) => ({
        ...b,
        gamePlayerId: 'gp' + String(b.id),
        name: b.kingdomName,
      }));
      // the engine's console.log quiet while it makes the world (emit echoes each line there)
      const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
      let saved: string;
      try {
        saved = JSON.stringify({
          ...generateNewGame(setup, { cols: 12, rows: 7 }, 999, { seaPct: 35 + 5 * g }),
          botDifficulty: 'hard',
          botDiplomacy: 'normal',
        });
      } finally {
        log.mockRestore();
      }
      const players = setup.map((sp) => ({
        id: sp.gamePlayerId,
        user_id: null,
        player_index: sp.id,
        display_name: sp.name,
        orders: null,
        orders_submitted: false,
        turn_report: JSON.stringify({ isBot: true }),
      }));
      for (let t = 1; t <= TURNS; t++) {
        // a turn that throws fails the test here
        const r = sc.play(saved, players);
        saved = JSON.stringify(r.S2);
        if (!r.perception) unrecorded++;
        for (const e of r.perception?.events ?? []) {
          const kind = String(e.kind);
          if (!theirEvents.has(kind)) continue;
          const form = theFormOfTheAudience(e.audience);
          const seen = `${kind}: ${form}`;
          if (firstFiled.has(seen)) continue;
          firstFiled.set(seen, `game ${String(g)} turn ${String(t)}`);
          if (!(pinned[kind] ?? []).includes(form)) notPinned.set(seen, `game ${String(g)} turn ${String(t)}`);
        }
      }
    }
    expect(unrecorded, 'every turn handed over its recorded events').toBe(0);
    expect(firstFiled.size, 'the games filed lines of kinds whose caller gives their audience').toBeGreaterThan(100);
    expect(
      [...notPinned].map(([seen, where]) => `${seen} (first in ${where})`),
      'each line here was filed with an audience its kind has no pin for. If that is who should read it, add the form ' +
        `to its kind in ${THE_PINNED_TABLES_FILE}; if it is one realm's business shown to others, it is a leak`,
    ).toEqual([]);
  },
);
