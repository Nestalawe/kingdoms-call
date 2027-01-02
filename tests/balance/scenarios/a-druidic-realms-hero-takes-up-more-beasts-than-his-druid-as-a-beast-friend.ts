// A Druidic realm's hero takes up more beasts than his Druid, as a Beast-friend (R-357): the ability the matrix's
// games show in two of one set's 31 games and in none of the other's, staged so it
// can't miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name.
//
// The scene: two Human realms at peace, realm 0 Druidic, realm 1 Neutral. Realm 0's king leads 8 companies of a
// Creature in his realm's home; a hero of his realm with Druid 3 stands beside him, leading nothing. In Spring the
// king hands all his companies to that hero. Every other hero of the two realms is unarmed.
//
// Why it can't miss (src/engine/orders/army-orders-hand-over-…): a hand-over gives the comrade as many beasts as his
// beast command leaves room for, and the rest stay with the giver; no die is rolled. A Beast-friend's command is
// his Druid and the row's more (theMostBeastsALeaderLeads), so he ends the turn leading more beasts than his Druid,
// which is what the matrix's count reads as the ability's use. Without the row's more he would take only as many as
// his Druid, and the figure would be 0: so it is for a hero of Druid 3, whom the scene stages (at Druid 1 the count
// reads otherwise: KD-977). The staging throws if realm 0 is not Druidic, so a change to the creeds
// shows as "could not stage", never as luck.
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
import {
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED,
  type TheWorldAsTheCountReadsIt,
} from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';
import { ALIGNMENT_ABILITIES } from '../../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_UNIT_CLASS } from '../../../src/content/kingdoms-call-data.ts';

/** The figure: the heroes of the Druidic realm who end the turn leading more beasts than their Druid, read as the
 *  matrix's count reads the ability's use, under the base the bots' statistics give its uses (with no slice: the
 *  scenario has one Druidic realm). */
export const A_BEAST_FRIEND_LEADS_MORE_BEASTS_THAN_HIS_DRUID = `${ABILITY_USED}beast-friend`;

/** The creed whose realms' heroes are Beast-friends, as content names it. */
const THE_CREED_OF_THE_BEAST_FRIENDS = ALIGNMENT_ABILITIES['beast-friend'].alignment;
/** The beast the king leads: a Creature, as content classes it (the staging checks). */
const THE_BEAST = 'Forest Ents';
/** The beasts the king hands over: more than any Beast-friend of Druid 3 could take, so some always stay. */
const THE_BEASTS_THE_KING_HANDS_OVER = 8;

interface Staged {
  king: Hero;
  comrade: Hero;
}

const scenario: Scenario = {
  title:
    "A Druidic realm's king hands 8 beasts to a hero of Druid 3: as a Beast-friend he takes up more than his Druid",
  runs: 20,
  figures: [A_BEAST_FRIEND_LEADS_MORE_BEASTS_THAN_HIS_DRUID],
  requires: [
    {
      figure: A_BEAST_FRIEND_LEADS_MORE_BEASTS_THAN_HIS_DRUID,
      in: 'every run',
      what: 'the hero leads more beasts than his Druid',
    },
  ],
  async play(sc) {
    const turn = await sc.turn<World, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: [THE_CREED_OF_THE_BEAST_FRIENDS, 'Neutral'],
      prepare(S) {
        const king = S.characters.find((c) => c.alive && c.player === 0 && c.isKing);
        if (!king) throw new Error('could not stage: realm 0 has no king');
        if (king.alignment !== THE_CREED_OF_THE_BEAST_FRIENDS)
          throw new Error('could not stage: realm 0 is not of the creed of the Beast-friends');
        const home = S.world.provinces.find((p) => p.id === S.players[0]?.homeProvinceId);
        if (!home) throw new Error('could not stage: realm 0 has no home');
        if (!KC_UNIT_CLASS.creature.includes(THE_BEAST)) throw new Error('could not stage: the beast is no Creature');
        const comrade = heroOf(S, 0);
        // Everyone unarmed but the king, who leads the beasts; the two stand together in the realm's home.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        place(S, king, home);
        place(S, comrade, home);
        comrade.skills = { ...comrade.skills, druid: 3 };
        king.armies = companies(THE_BEAST, 'Average', THE_BEASTS_THE_KING_HANDS_OVER, 'Human');
        return { king, comrade };
      },
      orders: (_S, x) => ({ [x.king.id]: plan(order('leave_army', 'all', x.comrade.id)) }),
    });
    if (turn.S2 == null) throw new Error('could not stage: the turn was not saved');
    const after = turn.S2 as TheWorldAsTheCountReadsIt;
    // The count's own rule, on the world as the turn left it: the ability is counted from the state, not from a line.
    const theCount = HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['beast-friend'];
    const stats: Stats = measure(turn);
    stats[A_BEAST_FRIEND_LEADS_MORE_BEASTS_THAN_HIS_DRUID] = [
      theCount.uses({ before: after, after, lines: [] }, 0) > 0 ? 1 : 0,
      1,
    ];
    return stats;
  },
};
export default scenario;
