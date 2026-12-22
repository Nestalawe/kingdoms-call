// A Good general on Defend rides out to his ally's province and fights there (B-09c2 items 10 and 11, R-277): "a good
// realm and its ally defend each other's land" and "a good realm and its ally fight harder defending each other's
// land", which the matrix's games show in none or few games (a bot's Good general must stand on Defend beside his
// ally's land as a realm at war with both marches into it), staged so they can't miss, and required by every
// `npm run balance` (run.ts): the ability check (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists
// both as shown by this scenario, by its name.
//
// The scene: four Human realms (alliances need more than three), realm 0 Good, the rest Neutral, all held by people.
// Realms 0 and 1 are allied, and realm 2 is at war with both. Three provinces of land: the field, realm 1's, with no
// host in it; beside it, realm 0's, where its king stands on Defend; and beside it, realm 2's. Realm 2's king marches
// into the field in Spring. Each king leads 6 Veteran Shieldwall Levies; every other hero of a realm leads none.
//
// Why it can't miss: a host on Defend rides out by rule, with no die (R-264, R-277), with the line "a defender rides out
// to his ally's province under attack"; and as the sides are set up, before any die, the battle writes "the defender's
// host defends its ally's ground". Both kings refuse a duel. The staging throws if realm 0 isn't Good or no such land
// stands free, so a change to the creeds or the map shows as "could not stage", never as luck.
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

const THE_TWO_ABILITIES = [
  'a-good-realm-and-its-ally-defend-each-others-land',
  'a-good-realm-and-its-ally-fight-harder-defending-each-others-land',
] as const;
type AnAbilityShown = (typeof THE_TWO_ABILITIES)[number];

/** The figure of each: the lines of its use, under the base the bots' statistics give its uses (with no slice: the
 *  scenario has one Good realm). */
const theFigureOf = (key: AnAbilityShown): string => `${ABILITY_USED}${key}`;

// The figures read the count's own rules (their lines' kinds), not its countATurn: that reads a vm turn (the lines with
// their facts), and a scenario has only the stored GM log, whose lines keep their kind but not their fact. The one fight
// is the Good realm's, so every line of these kinds is its own.
const theKindsOf = (key: AnAbilityShown): ReadonlySet<unknown> =>
  new Set(HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED[key].lines.map((l) => l.kind));

/** The world as the staging reads it: each realm's alignment and the realms it has met too. */
interface TheWorld extends World {
  relations: Record<string, string>;
  players: (World['players'][number] & { alignment?: string; _encountered?: number[] })[];
}

interface Staged {
  defender: Hero;
  attacker: Hero;
  field: Province;
}

const scenario: Scenario = {
  title: "A Good general on Defend rides out to his ally's province and fights there",
  runs: 20,
  figures: THE_TWO_ABILITIES.map(theFigureOf),
  requires: [
    {
      figure: theFigureOf('a-good-realm-and-its-ally-defend-each-others-land'),
      in: 'every run',
      what: "the Good general rides out to his ally's province",
    },
    {
      figure: theFigureOf('a-good-realm-and-its-ally-fight-harder-defending-each-others-land'),
      in: 'every run',
      what: "his host fights harder on his ally's land",
    },
  ],
  async play(sc) {
    const turn = await sc.turn<TheWorld, Staged>({
      realms: 4,
      seaPct: 10,
      races: ['Human', 'Human', 'Human', 'Human'],
      alignments: ['Good', 'Neutral', 'Neutral', 'Neutral'],
      prepare(S, W) {
        if (S.players[0]?.alignment !== 'Good')
          throw new Error(`could not stage: realm 0 is ${String(S.players[0]?.alignment)}, not Good`);
        S.players.forEach((p, i) => {
          p._encountered = S.players.map((_, j) => j).filter((j) => j !== i);
          p.discoveries = [];
        });
        atWar(S, 0, 2);
        atWar(S, 1, 2);
        S.relations = { ...S.relations, '0-1': 'allied' };
        const landAbout = (p: Province) =>
          (W.getNeighborsP(p, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).filter(
            (q): q is Province => q != null && q.id !== p.id && q.terrain !== 'sea',
          );
        const field = S.world.provinces.find((p) => p.terrain !== 'sea' && landAbout(p).length >= 2);
        const [home, start] = field ? landAbout(field) : [];
        if (!field || !home || !start) throw new Error('could not stage: no land with land on two sides');
        // Everyone else unarmed: no other host can join the fight or start one.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        own(S, field, 1);
        own(S, home, 0);
        own(S, start, 2);
        field.garrisonArmies = [];
        const [defender, attacker] = [heroOf(S, 0), heroOf(S, 2)];
        place(S, defender, home);
        place(S, attacker, start);
        for (const h of [defender, attacker]) {
          h.items = [];
          h.skills = { melee: 1, tactical: 1 };
          h.encounterPlan = { tactics: [], duelStance: 'refuse' };
          h.armies = companies('Shieldwall Levies', 'Veteran', 6, 'Human');
        }
        return { defender, attacker, field };
      },
      orders: (_S, x) => ({
        [x.defender.id]: plan(order('defend')),
        [x.attacker.id]: plan(order('move', x.field.id)),
      }),
    });
    const stats: Stats = measure(turn);
    for (const key of THE_TWO_ABILITIES) {
      const kinds = theKindsOf(key);
      stats[theFigureOf(key)] = [turn.log.filter((e) => kinds.has(e['kind'])).length, 1];
    }
    return stats;
  },
};
export default scenario;
