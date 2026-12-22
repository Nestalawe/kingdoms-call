// An Evil king strikes a neighbour by night (B-09f item 6, R-314): "night-attack", which the matrix's games never show
// (the computer realms never give it, R-312), staged so it can't miss, and required by every `npm run balance`
// (run.ts): the ability check (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by
// this scenario, by its name.
//
// The scene: two Human realms at war, realm 0 Evil, realm 1 Neutral. Realm 0's king, with 4 Veteran Shieldwall Levies,
// stands in a province of his own; the province beside it is realm 1's, empty. The king gives Night Attack on it in
// Spring; every other hero of the two realms is unarmed.
//
// Why it can't miss (src/engine/orders/alignment/night-attack-…): a king of an Evil realm who names a neighbour strikes
// by night, and the order's line is written before the march and before any die. The count reads the ability's use
// from that line (the matrix's count, the-count-of-each-alignment-abilitys-use-by-its-key.ts). The staging throws if
// realm 0 isn't Evil, so a change to the creeds shows as "could not stage", never as luck.
import { order, plan } from '../../lib/scenario.ts';
import {
  atWar,
  companies,
  measure,
  own,
  place,
  type Hero,
  type Province,
  type Scenario,
  type World,
} from '../../../tools/balance/scenario.ts';
import type { Stats } from '../../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import { ABILITY_USED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import { HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';

/** The figure: the Night Attacks the Evil king makes, read as the matrix's count reads the order taking effect, under
 *  the base the bots' statistics give its uses (with no slice: the scenario has one Evil realm). */
export const AN_EVIL_KINGS_NIGHT_ATTACK = `${ABILITY_USED}night-attack`;

// The figure reads the count's own rule (the kind of the line the order writes when it takes effect), not its
// countATurn: that reads a vm turn (the lines with their facts), and a scenario has only the stored GM log, whose lines
// keep their kind and hero but not their fact.
/** The line kinds the matrix's count reads the order taking effect from. */
const THE_KINDS_OF_THE_ORDERS_USE: ReadonlySet<unknown> = new Set(
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['night-attack'].takesEffectIn.map((l) => l.kind),
);

interface Staged {
  king: Hero;
  field: Province;
}

const scenario: Scenario = {
  title: 'An Evil king strikes the enemy province beside his own by night',
  runs: 20,
  figures: [AN_EVIL_KINGS_NIGHT_ATTACK],
  requires: [{ figure: AN_EVIL_KINGS_NIGHT_ATTACK, in: 'every run', what: 'the Evil king strikes by night' }],
  async play(sc) {
    const turn = await sc.turn<World, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Evil', 'Neutral'],
      prepare(S, W) {
        atWar(S, 0, 1);
        const land = (p: Province) =>
          (W.getNeighborsP(p, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).filter(
            (q): q is Province => q != null && q.terrain !== 'sea',
          );
        const start = S.world.provinces.find((p) => p.terrain !== 'sea' && land(p).length >= 1);
        const field = start ? land(start)[0] : undefined;
        if (!start || !field) throw new Error('could not stage: no two land provinces side by side');
        own(S, start, 0);
        own(S, field, 1);
        // Everyone else unarmed: no other host can join a fight or start one.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        const king = S.characters.find((c) => c.alive && c.player === 0 && c.isKing);
        if (!king) throw new Error('could not stage: realm 0 has no king');
        if (king.alignment !== 'Evil')
          throw new Error(`could not stage: realm 0's king is ${String(king.alignment)}, not Evil`);
        place(S, king, start);
        king.armies = companies('Shieldwall Levies', 'Veteran', 4, 'Human');
        return { king, field };
      },
      orders: (_S, x) => ({ [x.king.id]: plan(order('night_attack', x.field.id)) }),
    });
    const stats: Stats = measure(turn);
    stats[AN_EVIL_KINGS_NIGHT_ATTACK] = [
      turn.log.filter((e) => THE_KINDS_OF_THE_ORDERS_USE.has(e['kind']) && e.charId === turn.extra.king.id).length,
      1,
    ];
    return stats;
  },
};
export default scenario;
