// An Undead realm's skeletons garrison a barrow it holds (B-09h, R-341): "the standing dead", which the matrix's games
// never show (the computer realms never leave skeletons to garrison a barrow or blighted province), staged so it can't
// miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name.
//
// The scene: two Human realms at peace, realm 0 Undead, realm 1 Neutral. Realm 0 holds a land province that is no
// realm's capital, with a barrow in it and a garrison of 2 skeletal companies; no hero stands there. No orders are
// given; every hero of the two realms is unarmed.
//
// Why it can't miss (src/engine/turn/after-the-phases-…): after the phases, skeletal companies with no necromancer
// crumble, but not in a barrow or blighted province their Undead realm holds. No die touches the garrison: no host can
// reach it, and the realms are at peace. The figure reads the matrix's own count of the ability (its rule on the world
// as the turn ends, the-count-of-each-alignment-abilitys-use-by-its-key.ts). The staging throws if realm 0 isn't
// Undead, so a change to the creeds shows as "could not stage", never as luck.
import { companies, measure, own, type Province, type Scenario, type World } from '../../../tools/balance/scenario.ts';
import type { Stats } from '../../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import { ABILITY_USED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import {
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED,
  type TheWorldAsTheCountReadsIt,
} from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';

/** The figure: the skeletal companies that stand in the barrow as the turn ends, read as the matrix's count reads the
 *  ability's use, under the base the bots' statistics give its uses (with no slice: the scenario has one Undead realm). */
export const THE_STANDING_DEAD_IN_A_BARROW = `${ABILITY_USED}the-standing-dead`;

/** The matrix's count of the ability, by the world as the turn ends. */
const theCount = HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['the-standing-dead'];

interface Staged {
  barrow: Province;
}

const scenario: Scenario = {
  title: "An Undead realm's 2 skeletal companies garrison a barrow it holds, with no necromancer: they stand",
  runs: 20,
  figures: [THE_STANDING_DEAD_IN_A_BARROW],
  requires: [{ figure: THE_STANDING_DEAD_IN_A_BARROW, in: 'every run', what: 'the skeletons stand in the barrow' }],
  async play(sc) {
    const turn = await sc.turn<World, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Undead', 'Neutral'],
      prepare(S) {
        const capitals = new Set(S.players.map((p) => p.homeProvinceId));
        const barrow = S.world.provinces.find((p) => p.terrain !== 'sea' && !capitals.has(p.id));
        if (!barrow) throw new Error('could not stage: no land province that is no capital');
        const king = S.characters.find((c) => c.alive && c.player === 0 && c.isKing);
        if (!king) throw new Error('could not stage: realm 0 has no king');
        if (king.alignment !== 'Undead')
          throw new Error(`could not stage: realm 0's king is ${String(king.alignment)}, not Undead`);
        own(S, barrow, 0);
        // Everyone unarmed, and no hero in the barrow: no host can reach it, and none leads the garrison.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        if (S.characters.some((c) => c.alive && c.location === barrow.id))
          throw new Error('could not stage: a hero stands in the barrow');
        Object.assign(barrow, {
          features: [
            {
              name: 'the Barrow of Grey Hollow',
              barrow: true,
              monster: null,
              discovered: true,
              cleared: false,
              treasure: 0,
              discoveredBy: [0],
            },
          ],
          garrisonArmies: companies('Shieldwall Levies', 'Average', 2, 'Human').map((u) => ({
            ...u,
            _isSkeletal: true,
          })),
        });
        return { barrow };
      },
      orders: () => ({}),
    });
    const stats: Stats = measure(turn);
    // A build that doesn't know barrows (main, before B-09h) stops the turn at its save check: nothing is saved.
    if (turn.S2 == null) throw new Error('could not stage: the turn was not saved');
    const after = turn.S2 as TheWorldAsTheCountReadsIt;
    stats[THE_STANDING_DEAD_IN_A_BARROW] = [theCount.uses({ before: after, after, lines: [] }, 0), 1];
    return stats;
  },
};
export default scenario;
