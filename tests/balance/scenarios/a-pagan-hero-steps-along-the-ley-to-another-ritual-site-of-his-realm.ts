// A Pagan hero steps along the ley to another ritual site of his realm (B-09j item 9, R-380, R-381): the Rite of the
// Ley, which the matrix's games seldom show (it needs two woken ritual sites sacred to one realm, and a hero at one of
// them with somewhere to go), staged so it can't miss, and required by every `npm run balance` (run.ts): the ability
// check (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name.
//
// The scene: two Human realms at peace, realm 0 Pagan. Realm 0 holds two land provinces that are no realm's capital,
// each with a ritual site woken and sacred to it; a hero of realm 0 stands in the first, unarmed. His first order is
// Perform Rite, the Rite of the Ley to the second.
//
// Why it can't miss (perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts): his realm's rites are open
// (a woken site is sacred to it), the site he stands at is sacred to it in a province it holds, no rite has been
// performed there this turn, and the ley's end is a site sacred to his realm in its own land, so no border turns him
// back. No die touches the rite: every hero is unarmed, and the realms are at peace. The figure reads the matrix's own
// count of the ability (its line). The staging throws if realm 0 isn't Pagan, so a change to the creeds shows as "could
// not stage", never as luck.
import { order, plan } from '../../lib/scenario.ts';
import {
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
import { THE_ALIGNMENT_ORDERS } from '../../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** The figure: the steps realm 0's hero takes along the ley, read as the matrix's count reads the ability's use. */
export const A_STEP_ALONG_THE_LEY = `${ABILITY_USED}the-rite-of-the-ley`;

/** The line kinds the matrix's count reads the ability's use from. */
const THE_KINDS_OF_THE_ABILITYS_USE: ReadonlySet<unknown> = new Set(
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['the-rite-of-the-ley'].lines.map((l) => l.kind),
);

/** The world as the staging reads it: each realm's alignment too. */
interface TheWorld extends World {
  players: (World['players'][number] & { alignment?: string })[];
}

interface Staged {
  hero: Hero;
  elderHowe: Province;
}

/** A ritual site woken and sacred to realm 0, found by both realms. */
const aRitualSiteSacredToRealm0 = (name: string) => ({
  name,
  ritualSite: true,
  sacredTo: 0,
  monster: null,
  discovered: true,
  cleared: false,
  treasure: 0,
  discoveredBy: [0, 1],
});

const scenario: Scenario = {
  title: "A Pagan realm's hero steps along the ley from one of its woken ritual sites to another",
  runs: 20,
  figures: [A_STEP_ALONG_THE_LEY],
  requires: [{ figure: A_STEP_ALONG_THE_LEY, in: 'every run', what: 'the hero steps along the ley' }],
  async play(sc) {
    const turn = await sc.turn<TheWorld, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Pagan', 'Good'],
      prepare(S) {
        const hollowmere = S.players[0];
        if (!hollowmere) throw new Error('could not stage: the world has no realm');
        if (hollowmere.alignment !== 'Pagan')
          throw new Error(`could not stage: realm 0 is ${String(hollowmere.alignment)}, not Pagan`);
        const capitals = new Set(S.players.map((p) => p.homeProvinceId));
        const [greyRing, elderHowe] = S.world.provinces.filter((p) => p.terrain !== 'sea' && !capitals.has(p.id));
        if (!greyRing || !elderHowe) throw new Error('could not stage: no two land provinces that are no capital');
        own(S, greyRing, 0);
        own(S, elderHowe, 0);
        Object.assign(greyRing, { features: [aRitualSiteSacredToRealm0('Circle of the Old Gods')] });
        Object.assign(elderHowe, { features: [aRitualSiteSacredToRealm0('Blood Altar')] });
        // Everyone unarmed: no host can start a fight.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        const hero = heroOf(S, 0);
        place(S, hero, greyRing);
        return { hero, elderHowe };
      },
      orders: (_S, x) => ({
        [x.hero.id]: plan(order(THE_ALIGNMENT_ORDERS['perform-rite'].key, `Ley:${String(x.elderHowe.id)}`)),
      }),
    });
    if (turn.S2 == null) throw new Error('could not stage: the turn was not saved');
    const stats: Stats = measure(turn);
    stats[A_STEP_ALONG_THE_LEY] = [turn.log.filter((e) => THE_KINDS_OF_THE_ABILITYS_USE.has(e['kind'])).length, 1];
    return stats;
  },
};
export default scenario;
