// A Pagan realm supplants another Pagan realm's ritual site (B-09j item 3, R-371): the Rite of Supplanting, which the
// matrix's games seldom show (it needs two Pagan realms, and one of them holding a site the other woke), staged so it
// can't miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name.
//
// The scene: two Human realms at peace, both Pagan. Realm 0 holds a land province that is no realm's capital, with a
// ritual site woken and sacred to realm 1; a hero of realm 0 stands there, unarmed, and his realm holds 30g. His first
// order is Perform Rite, the Rite of Supplanting.
//
// Why it can't miss (perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts): his realm holds the
// province, the site is woken and sacred to a realm that is not its ally, no rite has been performed there this turn,
// and the treasury holds the price. No die touches the rite: every hero is unarmed, and the realms are at peace. The
// figure reads the matrix's own count of the ability (its line). The staging throws if either realm isn't Pagan, so a
// change to the creeds shows as "could not stage", never as luck.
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

/** The figure: the ritual sites realm 0's hero supplants, read as the matrix's count reads the ability's use. */
export const A_RITUAL_SITE_SUPPLANTED = `${ABILITY_USED}the-rite-of-supplanting`;

/** The line kinds the matrix's count reads the ability's use from. */
const THE_KINDS_OF_THE_ABILITYS_USE: ReadonlySet<unknown> = new Set(
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['the-rite-of-supplanting'].lines.map((l) => l.kind),
);

/** The world as the staging reads it: each realm's alignment too. */
interface TheWorld extends World {
  players: (World['players'][number] & { alignment?: string; gold?: number })[];
}

interface Staged {
  hero: Hero;
  greyRing: Province;
}

const scenario: Scenario = {
  title: "A Pagan realm's hero supplants another Pagan realm's woken ritual site in a province his realm holds",
  runs: 20,
  figures: [A_RITUAL_SITE_SUPPLANTED],
  requires: [{ figure: A_RITUAL_SITE_SUPPLANTED, in: 'every run', what: 'the ritual site is supplanted' }],
  async play(sc) {
    const turn = await sc.turn<TheWorld, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Pagan', 'Pagan'],
      prepare(S) {
        const [hollowmere, stonecrag] = [S.players[0], S.players[1]];
        if (!hollowmere || !stonecrag) throw new Error('could not stage: the world has fewer than two realms');
        for (const realm of [hollowmere, stonecrag])
          if (realm.alignment !== 'Pagan')
            throw new Error(`could not stage: a realm is ${String(realm.alignment)}, not Pagan`);
        hollowmere.gold = 30;
        const capitals = new Set(S.players.map((p) => p.homeProvinceId));
        const greyRing = S.world.provinces.find((p) => p.terrain !== 'sea' && !capitals.has(p.id));
        if (!greyRing) throw new Error('could not stage: no land province that is no capital');
        own(S, greyRing, 0);
        Object.assign(greyRing, {
          features: [
            {
              name: 'Circle of the Old Gods',
              ritualSite: true,
              sacredTo: 1,
              monster: null,
              discovered: true,
              cleared: false,
              treasure: 0,
              discoveredBy: [0, 1],
            },
          ],
        });
        // Everyone unarmed: no host can start a fight.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        const hero = heroOf(S, 0);
        place(S, hero, greyRing);
        return { hero, greyRing };
      },
      orders: (_S, x) => ({
        [x.hero.id]: plan(order(THE_ALIGNMENT_ORDERS['perform-rite'].key, 'Supplanting')),
      }),
    });
    // A build that doesn't know woken sites (main, before B-09j) stops the turn at its save check: nothing is saved.
    if (turn.S2 == null) throw new Error('could not stage: the turn was not saved');
    const stats: Stats = measure(turn);
    stats[A_RITUAL_SITE_SUPPLANTED] = [turn.log.filter((e) => THE_KINDS_OF_THE_ABILITYS_USE.has(e['kind'])).length, 1];
    return stats;
  },
};
export default scenario;
