// A Neutral realm's hired bands fight as condottieri (B-09k item 6, R-393): "condottieri", which the matrix's games
// show in none or few games (a company fights as condottieri only once a Neutral realm has hired a mercenary band, and
// the bots seldom do), staged so it can't miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name.
//
// The scene: two Human realms at war, realm 0 Neutral, realm 1 Good, neither with a discovery. Realm 0's hero leads 2
// Veteran Shieldwall Levies the League hired (each carrying its mark, as a hire by a Neutral realm leaves it), realm 1's
// hero 2 Veteran Shieldwall Levies; they stand in two land provinces side by side, each on his realm's own ground, with no
// other host armed. Realm 0's hero marches on realm 1's in Spring.
//
// Why it can't miss (src/engine/battle/the-battle-between-heroes/h0-to-h2-the-set-up-the-duel-and-the-sides-to-the-front.ts):
// a battle between two heroes' hosts tells, before the force rows, each side whose force holds a company the League
// hired ("a side's companies hired by the League fight as condottieri"), whatever the odds, and the matrix's count reads
// that line as the ability's use. No die decides it. The staging throws if the fight isn't fought in Spring, so a change
// to the march or the battle shows as "could not stage", never as luck.
import { order, plan, type Turn } from '../../lib/scenario.ts';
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
import type { Stats, TelemetryRow } from '../../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import { ABILITY_USED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import { HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';

/** The figure: the battles in which the Neutral realm's hired companies fight as condottieri, read as the matrix's
 *  count reads the ability's use, under the base the bots' statistics give its uses (with no slice: the scenario has
 *  one Neutral realm). */
export const CONDOTTIERI = `${ABILITY_USED}condottieri`;

// The figure reads the count's own rule (its lines' kinds), not its countATurn: that reads a vm turn (the lines with
// their facts), and a scenario has only the stored GM log, whose lines keep their kind but not their fact. Only the
// Neutral realm's companies carry the mark, so each such line is its own.
const THE_KINDS_OF_THE_ABILITYS_USE: ReadonlySet<unknown> = new Set(
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED.condottieri.lines.map((l) => l.kind),
);
const SPRING = 0;

interface Staged {
  attacker: Hero;
  field: Province;
}

/** The staging's own check: a battle in the field in Spring. */
function checkTheFightIsFought(turn: Turn<World, Staged>): void {
  const fought = (turn.events as TelemetryRow[]).some((r) =>
    r.outcomes.battles.list.some((b) => b.ph === SPRING && b.prov === turn.extra.field.id),
  );
  if (!fought) throw new Error('could not stage: the fight was not fought in Spring');
}

const scenario: Scenario = {
  title: 'A Neutral hero leads two companies the League hired against a Good host: they fight as condottieri',
  runs: 20,
  figures: [CONDOTTIERI],
  requires: [
    { figure: CONDOTTIERI, in: 'every run', what: "the Neutral realm's hired companies fight as condottieri" },
  ],
  async play(sc) {
    const turn = await sc.turn<World, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Neutral', 'Good'],
      prepare(S, W) {
        atWar(S, 0, 1);
        for (const realm of S.players) realm.discoveries = [];
        const around = (p: Province) =>
          (W.getNeighborsP(p, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).filter(
            (q): q is Province => q != null && q.id !== p.id,
          );
        const start = S.world.provinces.find(
          (p) =>
            p.terrain !== 'sea' && p.owner == null && around(p).some((q) => q.terrain !== 'sea' && q.owner == null),
        );
        const field = start && around(start).find((q) => q.terrain !== 'sea' && q.owner == null);
        if (!start || !field) throw new Error('could not stage: no two free land provinces side by side');
        // Everyone else unarmed: no other host can join the fight or start one.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        const attacker = heroOf(S, 0);
        const defender = heroOf(S, 1);
        own(S, start, 0);
        own(S, field, 1);
        place(S, attacker, start);
        place(S, defender, field);
        for (const h of [attacker, defender]) {
          h.items = [];
          h.skills = { melee: 1, tactical: 1 };
          h.encounterPlan = { tactics: [], duelStance: 'refuse' };
          h.armies = companies('Shieldwall Levies', 'Veteran', 2, 'Human');
        }
        attacker.armies = companies('Shieldwall Levies', 'Veteran', 2, 'Human').map((a) => ({
          ...a,
          hiredByTheLeague: true,
        }));
        return { attacker, field };
      },
      orders: (_S, x) => ({ [x.attacker.id]: plan(order('move', x.field.id)) }),
    });
    checkTheFightIsFought(turn);
    const stats: Stats = measure(turn);
    stats[CONDOTTIERI] = [turn.log.filter((e) => THE_KINDS_OF_THE_ABILITYS_USE.has(e['kind'])).length, 1];
    return stats;
  },
};
export default scenario;
