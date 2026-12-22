// An Undead king fights a duel before a battle (B-17au): "an undead hero is undead in personal combat", which the
// matrix's games show in only a few games (it hangs on two commanders both choosing single combat), staged so it can't
// miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name, so
// the check no longer hangs on the games' luck for it (a maintainer's answer of 1 December).
//
// The scene: two Human realms at war, realm 0 Undead, realm 1 Neutral. Realm 0's king, with 4 Veteran Shieldwall Levies,
// stands in a province of his own; realm 1's hero, with 4 Veteran Shieldwall Levies, holds the province beside it. The
// king marches on him in Spring. The king's duel stance is "challenge", the hero's "accept". No items; Melee 1,
// Tactical 1 for both; every other hero of the two realms unarmed.
//
// Why it can't miss (src/engine/battle/pre-battle-duels.ts): before a battle between two heroes' hosts, a commander
// who challenges and one who accepts always ride out to single combat, and the duel's line is written before any die
// is rolled for it. The count reads the ability's use from that line, for each Undead hero in it (the matrix's count,
// the-count-of-each-alignment-abilitys-use-by-its-key.ts). The staging throws if the king isn't Undead, so a change
// to who is undead shows as "could not stage", never as luck.
import { order, plan } from '../../lib/scenario.ts';
import {
  atWar,
  companies,
  heroOf,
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

/** The figure: the duels the Undead king fights, read as the matrix's count reads the ability's use, under the base the
 *  bots' statistics give its uses (with no slice: the scenario has one Undead realm). */
export const AN_UNDEAD_HERO_IN_A_DUEL = `${ABILITY_USED}an-undead-hero-is-undead-in-personal-combat`;

// The figure reads the count's own rule (its line's kind, and an Undead hero among the line's heroes), not its
// countATurn: that reads a vm turn (the lines with their facts), and a scenario has only the stored GM log, whose lines
// keep their kind and heroes but not their fact. Only the two commanders are armed, so the line's heroes are the two
// duellists the fact would name.
/** The line kind the matrix's count reads the ability's use from. */
const THE_KIND_OF_THE_ABILITYS_USE: unknown =
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['an-undead-hero-is-undead-in-personal-combat'].kind;

interface Staged {
  king: Hero;
  field: Province;
}

const scenario: Scenario = {
  title: 'An Undead king who challenges marches on an enemy hero who accepts: they duel before the battle',
  runs: 20,
  figures: [AN_UNDEAD_HERO_IN_A_DUEL],
  requires: [{ figure: AN_UNDEAD_HERO_IN_A_DUEL, in: 'every run', what: 'the Undead king fights the duel' }],
  async play(sc) {
    const turn = await sc.turn<World, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Undead', 'Neutral'],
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
        if (king.alignment !== 'Undead')
          throw new Error(`could not stage: realm 0's king is ${String(king.alignment)}, not Undead`);
        const foe = heroOf(S, 1);
        place(S, king, start);
        place(S, foe, field);
        for (const [h, duelStance] of [
          [king, 'challenge'],
          [foe, 'accept'],
        ] as const) {
          h.items = [];
          h.skills = { melee: 1, tactical: 1 };
          h.encounterPlan = { tactics: [], duelStance };
          h.armies = companies('Shieldwall Levies', 'Veteran', 4, 'Human');
        }
        return { king, field };
      },
      orders: (_S, x) => ({ [x.king.id]: plan(order('move', x.field.id)) }),
    });
    const stats: Stats = measure(turn);
    stats[AN_UNDEAD_HERO_IN_A_DUEL] = [
      turn.log.filter(
        (e) => e['kind'] === THE_KIND_OF_THE_ABILITYS_USE && (e.charIds ?? []).includes(turn.extra.king.id),
      ).length,
      1,
    ];
    return stats;
  },
};
export default scenario;
