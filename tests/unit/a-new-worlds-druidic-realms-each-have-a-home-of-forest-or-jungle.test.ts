// B-09a, item 3 (the sheet of the new alignment abilities, "Other changes"): in a newly made world every Druidic
// realm's home province is forest or jungle.
// Checked over 4 worlds a size (12 under KC_FULL), from 2 realms to the largest size, half the realms Druidic and half
// of another creed, the dice seeded from KC_SEED. A world that breaks it is an engine defect, repeatable from its seed:
// never a seed that passes instead.
//
// It can't pass by luck before the change: a home was dealt one of the five land terrains, so the 50-odd Druidic homes of
// the default run all fall in forest or jungle with a chance under 0.4^50.
//
// Level 1 (unit): generateNewGame called directly on the engine's modules, no turn played; the terrain is dealt in the
// world's making (its S2), which only a whole world shows. The books' words are
// tests/static/the-books-say-a-druidic-realms-home-is-forest-or-jungle.test.ts.
import '../lib/the-whole-engine.ts';
import { expect, test, vi } from 'vitest';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { timeLimitForPropertyRuns } from '../lib/time-limits.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const WORLDS_A_SIZE = process.env['KC_FULL'] === '1' ? 12 : 4;
/** Realms, columns and rows: from 2 realms to the largest size. */
const SIZES = [
  [2, 8, 5],
  [3, 8, 7],
  [4, 9, 7],
  [6, 16, 10],
  [10, 20, 12],
] as const;
/** The other creeds a world's realms take in turn beside the Druidic ones (one Divine and one Undead a game at most,
 *  as the join form allows: so neither is dealt here). */
const THE_OTHER_CREEDS = ['Good', 'Neutral', 'Pagan', 'Evil'] as const;

interface TheWorldAsTheTestReadsIt {
  players: { alignment: string; homeProvinceId: number }[];
  world: { provinces: { id: number; name: string; terrain: string }[] };
}

test(
  "every Druidic realm's home is forest or jungle",
  timeLimitForPropertyRuns(SIZES.length * WORLDS_A_SIZE, 750),
  () => {
    const notForest: string[] = [];
    let druidicHomes = 0;
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      kcRng.seed(SEED);
      for (const [realms, cols, rows] of SIZES)
        for (let k = 0; k < WORLDS_A_SIZE; k++) {
          const setup = generateBotSetups([], realms, 0).map((b, i) => ({
            ...b,
            alignment: (i + k) % 2 ? (THE_OTHER_CREEDS[(i + k) % THE_OTHER_CREEDS.length] ?? 'Good') : 'Druidic',
            gamePlayerId: 'gp' + String(b.id),
            name: b.kingdomName,
          }));
          const S = generateNewGame(setup, { cols, rows }, 999, { seaPct: 25 }) as unknown as TheWorldAsTheTestReadsIt;
          for (const realm of S.players) {
            const home = S.world.provinces[realm.homeProvinceId];
            if (!home) throw new Error(`a realm's home ${String(realm.homeProvinceId)} is not on the map`);
            if (realm.alignment !== 'Druidic') continue;
            druidicHomes++;
            if (home.terrain !== 'forest' && home.terrain !== 'jungle')
              notForest.push(`${String(realms)} realms, world ${String(k)}: ${home.name} is ${home.terrain}`);
          }
        }
    } finally {
      log.mockRestore();
      warn.mockRestore();
    }
    expect({ druidicHomesChecked: druidicHomes > 0, notForestOrJungle: notForest }).toEqual({
      druidicHomesChecked: true,
      notForestOrJungle: [],
    });
  },
);
