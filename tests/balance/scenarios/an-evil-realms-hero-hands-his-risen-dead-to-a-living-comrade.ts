// An Evil realm's hero hands his risen dead to a living comrade (B-31's sweep): "the risen dead follow only the
// undead", which the matrix's games never show (only a realm that isn't Undead can meet it, and the computer realms
// strike such a hand-over out), staged so it can't miss, and required by every `npm run balance` (run.ts): the ability
// check (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name.
//
// The scene: two Human realms at peace, realm 0 Evil, realm 1 Neutral. Realm 0's king leads 2 skeletal companies in his
// realm's home; a hero of his realm, of the Evil alignment, stands beside him. In Spring the king hands all his
// companies to that hero. Every other hero of the two realms is unarmed.
//
// Why it can't miss (src/engine/orders/army-orders-hand-over-…): risen dead handed to a comrade who is not Undead and
// serves a realm that isn't go to their graves, and the hand-over writes its line before anything else is moved; no die
// is rolled. The figure reads the matrix's own count of the ability: its line's kind, for the giver's realm, whatever
// its alignment (the-count-of-each-alignment-abilitys-use-by-its-key.ts). The staging throws if realm 0 is Undead, so a
// change to the creeds shows as "could not stage", never as luck.
import { order, plan } from '../../lib/scenario.ts';
import {
  companies,
  heroOf,
  measure,
  place,
  type Hero,
  type Scenario,
  type World,
} from '../../../tools/balance/scenario.ts';
import type { Stats } from '../../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import { ABILITY_USED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import { HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';

/** The figure: the hand-overs the risen dead refuse, read as the matrix's count reads the ability's use, under the base
 *  the bots' statistics give its uses (with no slice: the scenario has one realm that hands them over). */
export const THE_RISEN_DEAD_REFUSE_A_LIVING_COMRADE = `${ABILITY_USED}the-risen-dead-follow-only-the-undead`;

// The figure reads the count's own rule (its line's kind, for the line's realm), not its countATurn: that reads a vm
// turn (the lines with their facts), and a scenario has only the stored GM log, whose lines keep their kind and hero but
// not their fact. The line's hero is the king whose order is resolving.
/** The line kind the matrix's count reads the ability's use from. */
const THE_KIND_OF_THE_ABILITYS_USE: unknown =
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['the-risen-dead-follow-only-the-undead'].lines[0].kind;

interface Staged {
  king: Hero;
  comrade: Hero;
}

const scenario: Scenario = {
  title: "An Evil realm's king hands his 2 skeletal companies to a living comrade: they refuse to follow him",
  runs: 20,
  figures: [THE_RISEN_DEAD_REFUSE_A_LIVING_COMRADE],
  requires: [
    { figure: THE_RISEN_DEAD_REFUSE_A_LIVING_COMRADE, in: 'every run', what: 'the risen dead refuse the comrade' },
  ],
  async play(sc) {
    const turn = await sc.turn<World, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Evil', 'Neutral'],
      prepare(S) {
        const king = S.characters.find((c) => c.alive && c.player === 0 && c.isKing);
        if (!king) throw new Error('could not stage: realm 0 has no king');
        if (king.alignment === 'Undead') throw new Error('could not stage: realm 0 is Undead');
        const home = S.world.provinces.find((p) => p.id === S.players[0]?.homeProvinceId);
        if (!home) throw new Error('could not stage: realm 0 has no home');
        const comrade = heroOf(S, 0);
        // a living comrade: of the Evil alignment, whatever the world dealt him (an Evil realm may have Undead heroes)
        comrade.alignment = 'Evil';
        // Everyone unarmed but the king, who leads the risen dead; the two stand together in the realm's home.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        place(S, king, home);
        place(S, comrade, home);
        king.armies = companies('Shieldwall Levies', 'Average', 2, 'Human').map((u) => ({ ...u, _isSkeletal: true }));
        return { king, comrade };
      },
      orders: (_S, x) => ({ [x.king.id]: plan(order('leave_army', 'all', x.comrade.id)) }),
    });
    const stats: Stats = measure(turn);
    stats[THE_RISEN_DEAD_REFUSE_A_LIVING_COMRADE] = [
      turn.log.filter((e) => e['kind'] === THE_KIND_OF_THE_ABILITYS_USE && e.charId === turn.extra.king.id).length,
      1,
    ];
    return stats;
  },
};
export default scenario;
