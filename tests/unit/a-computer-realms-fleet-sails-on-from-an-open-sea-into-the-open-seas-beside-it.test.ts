// A computer realm's fleet that sails for an open sea (no realm's, no beasts shown on its map, nothing to fight) sails
// on with the steps it has left into the open seas beside it, claiming one a step, up to the weight's number; it
// sails into no sea that shows beasts, and with the weight at 0 it stops at the first sea, as before.
// Why: in six seeded games of computer realms (bots-00 to bots-05) the realms held 0 to 4 seas at turn 10, while 5 to
// 22 seas stood unclaimed and unguarded; a fleet claimed one sea a turn whatever its speed. In games Claude played, one
// ship took four open seas in a turn, and the seas were never taken back.
// Level 1 (unit): botSeaStrike called directly on the middle of a bot world (tests/lib/the-middle-of-a-bot-world-…).
// Not lower: the strike reads the realm's map of a whole world.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { BOT_HEX_DIRS, botTheNeighbourOnTheMap } from '../../src/engine/bots/intel.ts';
import { botSeaStrike } from '../../src/engine/bots/missions.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import {
  THE_NEWEST_WEIGHTS_OF_THE_BOTS,
  whileTheseSeatsArePlayed,
  whileThisRealmsSeatPlays,
} from '../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** A fleet of two galleys on its realm's one province; beside it three seas in a row, the last open or showing
 *  whales. The seas the fleet's strike sails into, in order, with 4 steps to sail and the weight given. */
function theSeasItSailsInto(o: { theLastSeaShows: 'open water' | 'whales'; sailsOn: number }): {
  readonly sailed: number[];
  readonly theSeas: number[];
} {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.own(b.X, 0);
  // three seas in a row round the realm's province, each beside the next and all in its sight
  const first = b.must(b.ring1[0], 'a sea beside the realm');
  const second = b.must(
    b.nbrs(first).find((p) => b.ring1.includes(p)),
    'the sea beside it',
  );
  const third = b.must(
    b.nbrs(second).find((p) => b.ring1.includes(p) && p !== first),
    'the sea beside that',
  );
  for (const sea of [first, second, third])
    Object.assign(sea, { terrain: 'sea', owner: null, tax: 1, race: null, neutralDefenders: [], garrisonArmies: [] });
  if (o.theLastSeaShows === 'whales') third['race'] = 'Primal:Whale';
  const fleet = b.hero({ player: 0, at: b.X, skills: { naval: 2, melee: 1, tactical: 1 } });
  fleet.armies = [0, 1].map((k) => ({
    type: 'Elven Galleys',
    quality: 'Average',
    race: 'Elven',
    unitName: `The Grey Wake ${String(k)}`,
  }));
  const G: GameState = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  const c = b.must(
    G.characters.find((x) => x.id === fleet.id),
    'the fleet',
  );
  const newest = THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights;
  const input = theInputAComputerRealmPlansFrom(G, 0);
  const strike = whileTheseSeatsArePlayed(
    new Map([
      [
        0,
        {
          ...THE_NEWEST_WEIGHTS_OF_THE_BOTS,
          weights: {
            ...newest,
            missionsStrikes: {
              ...newest.missionsStrikes,
              theMostOpenSeasAFleetSailsOnToClaimBeyondTheSeaItMadeFor: o.sailsOn,
            },
          },
        },
      ],
    ]),
    () =>
      whileThisRealmsSeatPlays(0, () =>
        botSeaStrike(
          input,
          c,
          b.must(G.world.provinces[b.X.id], 'the middle'),
          1000,
          { kingAttackMargin: 1.2, heroAttackMargin: 1.2, taxScoreWeight: 2, rivalBias: 1 },
          4,
        ),
      ),
  );
  // the provinces its steps lead through, walked by compass from where it stands
  const sailed: number[] = [];
  let at = b.must(G.world.provinces[b.X.id], 'the middle');
  for (const move of strike?.moves ?? []) {
    const next = b.must(
      botTheNeighbourOnTheMap(input, at, BOT_HEX_DIRS.indexOf(move.target.slice(4))),
      'where a step leads',
    );
    sailed.push(next.id);
    at = b.must(G.world.provinces[next.id], 'the province a step leads to');
  }
  return { sailed, theSeas: [first.id, second.id, third.id] };
}

describe('a fleet that sails for an open sea', () => {
  test('sails on into the open seas beside it, one a step', () => {
    const { sailed, theSeas } = theSeasItSailsInto({ theLastSeaShows: 'open water', sailsOn: 4 });
    expect(sailed).toEqual(theSeas);
  });
  test('sails into no sea that shows beasts', () => {
    const { sailed, theSeas } = theSeasItSailsInto({ theLastSeaShows: 'whales', sailsOn: 4 });
    expect(sailed).toEqual(theSeas.slice(0, 2));
  });
  test('stops at the first sea with the weight at 0', () => {
    const { sailed, theSeas } = theSeasItSailsInto({ theLastSeaShows: 'open water', sailsOn: 0 });
    expect(sailed).toEqual(theSeas.slice(0, 1));
  });
});
