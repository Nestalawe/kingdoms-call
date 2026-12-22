// A Neutral realm wins on many fronts and the beaten deserters turn mercenary (B-09k item 8, R-386): "deserters turn
// mercenary", which the matrix's games show in none or few games (it needs a Neutral side's victory over a company
// already Green that then loses a step, and the bots seldom lead Green companies into a lost battle), staged so it
// can't miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name.
//
// The scene: two Human realms at war, realm 0 Neutral, realm 1 Good, neither with a discovery. Each realm has 64 heroes
// (its king, its two heroes, and copies of one of them), no items, Melee 1, Tactical 1 and the duel stance "refuse".
// Each of realm 0's leads 6 Elite Shieldwall Levies, each of realm 1's 6 Green Shieldwall Levies. They stand in 64 pairs of
// land provinces side by side, a hero of each realm in each pair, on its own realm's ground; no province of a pair is
// beside another pair's, so each fight is its own. Each of realm 0's heroes marches on the Good hero beside him in
// Spring.
//
// Why it can't miss (src/engine/battle/fates.ts, src/engine/battle/the-deserters-a-neutral-victory-turns-mercenary.ts):
// - Each beaten company rolls to die, then, if it lives, to lose a step; a Green company that loses a step disbands,
//   and under a Neutral victor it joins the mercenary bands instead, with the line "a beaten company deserts to the
//   mercenary bands", which the matrix's count reads as the ability's use. Whatever the battle's margin, a beaten
//   company lives and loses its step with a chance of at least 4 in 100 (the narrowest band: 88% to live, 5% to drop;
//   every wider band gives more). Neither realm holds a discovery, and no hero a mastery, that spares a beaten company.
// - The staging throws if realm 0 isn't Neutral, if any of the 64 fights isn't fought in Spring, or if realm 0 wins
//   fewer than 48 of them, so a change to the creed, the march or the battle shows as "could not stage", never as luck.
// - The fates are dice, so one company can miss; 48 fights' 288 beaten companies can't, but by overwhelming odds, as
//   tests/README.md asks: all miss with a chance of at most 0.96^288, under 1 in 100,000 a run, so a set of 20 runs
//   misses with a chance under 1 in 1,000, whatever the seeds.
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

/** The figure: the beaten companies that desert to the mercenary bands under the Neutral realm's victories, read as the
 *  matrix's count reads the ability's use, under the base the bots' statistics give its uses (with no slice: the
 *  scenario has one Neutral realm). */
export const DESERTERS_TURN_MERCENARY = `${ABILITY_USED}deserters-turn-mercenary`;

// The figure reads the kind of the line the count's rule reads, not its countATurn: that reads a vm turn (the lines
// with their facts), and a scenario has only the stored GM log, whose lines keep their kind but not their fact. Only
// the Neutral realm can win such a line: the Good realm's victory turns no deserter mercenary.
const THE_KIND_OF_THE_ABILITYS_USE = 'a beaten company deserts to the mercenary bands';

/** The fights staged, and the fewest the Neutral realm must win for the bound to hold. */
const FIGHTS = 64;
const THE_FEWEST_WON = 48;
const SPRING = 0;

/** The world as the staging reads it: each realm's alignment too. */
interface TheWorld extends World {
  players: (World['players'][number] & { alignment?: string })[];
}

interface Staged {
  fights: { attacker: Hero; field: Province }[];
}

/** The staging's own check: a battle in each of the fights' provinces in Spring, the attacker the victor of enough. */
function checkEveryFightIsFought(turn: Turn<TheWorld, Staged>): void {
  const theBattles = (turn.events as TelemetryRow[]).flatMap((r) =>
    r.outcomes.battles.list.filter((b) => b.ph === SPRING),
  );
  const fought = new Set(theBattles.map((b) => b.prov));
  const missed = turn.extra.fights.filter((f) => !fought.has(f.field.id)).length;
  if (missed > 0)
    throw new Error(`could not stage: ${String(missed)} of the ${String(FIGHTS)} fights were not fought in Spring`);
  const won = theBattles.filter((b) => b.won).length;
  if (won < THE_FEWEST_WON)
    throw new Error(
      `could not stage: the Neutral realm won ${String(won)} fights, fewer than ${String(THE_FEWEST_WON)}`,
    );
}

const scenario: Scenario = {
  title: 'A Neutral realm beats Green companies on 64 fronts: the beaten deserters turn mercenary',
  runs: 20,
  figures: [DESERTERS_TURN_MERCENARY],
  requires: [
    { figure: DESERTERS_TURN_MERCENARY, in: 'every run', what: 'a beaten company deserts to the mercenary bands' },
  ],
  async play(sc) {
    const turn = await sc.turn<TheWorld, Staged>({
      realms: 2,
      cols: 36,
      rows: 36,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Neutral', 'Good'],
      prepare(S, W) {
        atWar(S, 0, 1);
        const [attackers, defenders] = [S.players[0], S.players[1]];
        if (!attackers || !defenders) throw new Error('could not stage: the world has fewer than two realms');
        if (attackers.alignment !== 'Neutral')
          throw new Error(`could not stage: realm 0 is ${String(attackers.alignment)}, not Neutral`);
        for (const realm of S.players) realm.discoveries = [];
        const around = (p: Province) =>
          (W.getNeighborsP(p, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).filter(
            (q): q is Province => q != null && q.id !== p.id,
          );
        // The pairs: land side by side, no province of one beside another's.
        const taken = new Set<number>();
        const pairs: [start: Province, field: Province][] = [];
        for (const p of S.world.provinces) {
          if (pairs.length === FIGHTS) break;
          if (p.terrain === 'sea' || taken.has(p.id)) continue;
          const q = around(p).find((n) => n.terrain !== 'sea' && !taken.has(n.id));
          if (!q) continue;
          pairs.push([p, q]);
          for (const r of [p, q, ...around(p), ...around(q)]) taken.add(r.id);
        }
        if (pairs.length < FIGHTS)
          throw new Error(`could not stage: only ${String(pairs.length)} pairs of land provinces apart from the rest`);
        // Everyone else unarmed: no other host can join a fight or start one.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        let nextId = Math.max(...S.characters.map((c) => c.id)) + 1;
        /** `n` heroes of realm `pi`: its own, then copies of one of them. */
        const heroesOf = (pi: number, n: number): Hero[] => {
          const own = S.characters.filter((c) => c.alive && c.player === pi);
          const model = heroOf(S, pi);
          const copies = Array.from({ length: Math.max(0, n - own.length) }, (_, i) => {
            const copy: Hero = { ...structuredClone(model), id: nextId++, name: `${model.name} ${String(i + 2)}` };
            S.characters.push(copy);
            return copy;
          });
          return [...own, ...copies].slice(0, n);
        };
        const [theirs, ours] = [heroesOf(0, FIGHTS), heroesOf(1, FIGHTS)];
        const fights = pairs.map(([start, field], i) => {
          const attacker = theirs[i];
          const defender = ours[i];
          if (!attacker || !defender) throw new Error('could not stage: too few heroes');
          own(S, start, 0);
          own(S, field, 1);
          place(S, attacker, start);
          place(S, defender, field);
          for (const h of [attacker, defender]) {
            h.items = [];
            h.skills = { melee: 1, tactical: 1 };
            h.encounterPlan = { tactics: [], duelStance: 'refuse' };
          }
          attacker.armies = companies('Shieldwall Levies', 'Elite', 6, 'Human');
          defender.armies = companies('Shieldwall Levies', 'Green', 6, 'Human');
          return { attacker, field };
        });
        return { fights };
      },
      orders: (_S, x) =>
        Object.fromEntries(x.fights.map((f) => [f.attacker.id, plan(order('move', f.field.id))] as const)),
    });
    checkEveryFightIsFought(turn);
    const stats: Stats = measure(turn);
    stats[DESERTERS_TURN_MERCENARY] = [turn.log.filter((e) => e['kind'] === THE_KIND_OF_THE_ABILITYS_USE).length, 1];
    return stats;
  },
};
export default scenario;
