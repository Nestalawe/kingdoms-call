// The Encounter catch chance: a hero with an Encounter Character order stands in
// the same province as an enemy hero, both without armies or items, and rolls each season to corner them until the
// roll succeeds. The rule (#82, item 11): 70%, +5% per level of the hunter's Spy, −5% per level of the quarry's
// (tests/encounter-seventy.test.js). The runs take four Spy pairings in turn, so each is a slice of 100 runs; every roll
// counts as a case. The hunter serves a Good realm and the quarry an Evil one: neither creed's rules raise Spy, so each
// hero's level counts as it is written.
import { order, plan } from '../../lib/scenario.ts';
import { atWar, heroOf, measure, own, place, type Scenario, type World } from '../../../tools/balance/scenario.ts';
import type { Stats } from '../../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';

/** [hunter's Spy, quarry's Spy]: by the rule, 70%, 85%, 55% and 70%. */
const PAIRS: readonly (readonly [number, number])[] = [
  [0, 0],
  [3, 0],
  [0, 3],
  [3, 3],
];
/** The hunter's realm's creed, and the quarry's. */
const CREEDS: readonly [string, string] = ['Good', 'Evil'];
const slice = ([h, q]: readonly [number, number]) => `chases: caught | by Spy: ${String(h)} against ${String(q)}`;

const scenario: Scenario = {
  title: 'A hero corners an enemy hero in the same province (Encounter Character), by Spy levels',
  runs: 400,
  figures: ['chases: caught', ...PAIRS.map(slice)],
  async play(sc, run) {
    const pair = PAIRS[(run - 1) % PAIRS.length] ?? [0, 0];
    const turn = await sc.turn<World, { hunter: number; quarry: number }>({
      realms: 2,
      seaPct: 10,
      alignments: [...CREEDS],
      prepare(S, W) {
        atWar(S, 0, 1);
        const ground = S.world.provinces.find((p) => p.terrain !== 'sea' && p.owner == null);
        if (!ground) throw new Error('could not stage: no land province without an owner');
        own(S, ground, 0);
        const hunter = heroOf(S, 0);
        const quarry = heroOf(S, 1);
        for (const [c, spy, creed] of [
          [hunter, pair[0], CREEDS[0]],
          [quarry, pair[1], CREEDS[1]],
        ] as const) {
          place(S, c, ground);
          c.items = [];
          c.armies = [];
          c.skills = { ...c.skills, spy };
          const counts = W.effSkillOf(c, 'spy', S.characters, creed);
          if (counts !== spy) throw new Error(`could not stage: Spy ${String(spy)} counts as ${String(counts)}`);
        }
        return { hunter: hunter.id, quarry: quarry.id };
      },
      orders: (_S, x) => ({ [x.hunter]: plan(order('encounter', x.quarry)) }),
    });
    const stats: Stats = measure(turn);
    stats[slice(pair)] = stats['chases: caught'] ?? [0, 0];
    return stats;
  },
};
export default scenario;
