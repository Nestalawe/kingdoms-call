// A Druidic realm with Thornwalls is attacked on many fronts in the woods (R-262, R-351, B-09i): "zeal of a druidic
// realm", which the matrix's games show in none or few games (a Druidic realm's own zeal is 0% since B-09i, so only a
// zeal discovery can stir it, and the bots seldom take one), staged so it can't miss, and required by every
// `npm run balance` (run.ts): the ability check (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists
// it as shown by this scenario, by its name, as Divine's zeal is shown by
// a-divine-realm-with-sacred-oaths-is-attacked-on-many-fronts.ts.
//
// The scene: two Human realms at war, realm 0 Neutral, realm 1 Druidic. Realm 1 holds Thornwalls (au19), realm 0 no
// discovery. Each realm has 64 heroes (its king, its two heroes, and copies of one of them), each with 4 Veteran Heavy
// Infantry, no items, Melee 1, Tactical 1 and the duel stance "refuse". They stand in 64 pairs of land provinces side
// by side, a hero of each realm in each pair, on its own realm's ground; each Druidic hero's province is forest, and no
// province of a pair is beside another pair's, so each fight is its own. Each of realm 0's heroes marches on the
// Druidic hero beside him in Spring.
//
// Why it can't miss (src/engine/battle/the-battle-between-heroes/h0-to-h2-the-set-up-the-duel-and-the-sides-to-the-front.ts):
// - Thornwalls' second effect is the whole of a Druidic defender's chance of zeal in forest or jungle (R-262): 20% each
//   battle. Both sides roll for zeal in every battle between heroes' hosts, whatever the odds, and a Druidic defender
//   seized by it has the line "the defender's forces fight with fanatical zeal", which the matrix's count reads as the
//   ability's use (the defender's realm: the line's second target). The staging throws if realm 1 isn't Druidic,
//   doesn't hold Thornwalls (the realm may hold it, by the discovery's own rule), or its chance of zeal when defending
//   in forest is below 20%, so a change to the creed or the discovery shows as "could not stage", never as luck; it
//   throws too if any of the 64 fights isn't fought in Spring.
// - Zeal is a die, so one battle can miss; 64 battles can't, but by overwhelming odds, as tests/README.md asks: all 64
//   of Spring's rolls miss with a chance of at most 0.8^64, under 1 in 1,000,000 a run, so a set of 20 runs misses with
//   a chance under 1 in 50,000, whatever the seeds. A fight still going in a later season rolls again, which only adds.
import { order, plan, type Turn } from '../../lib/scenario.ts';
import { ALIGNMENT_ABILITIES } from '../../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { SAGE_DISCOVERIES_P } from '../../../src/content/kingdoms-call-data.ts';
import { discEligible } from '../../../src/engine/discoveries.ts';
import { discFanaticApplies } from '../../../src/engine/rules/discoveries/a-realms-discoveries-in-its-armys-strength.ts';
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

/** The figure: the battles in which the Druidic realm's hosts are seized by zeal, read as the matrix's count reads the
 *  ability's use, under the base the bots' statistics give its uses (with no slice: the scenario has one Druidic
 *  realm). */
export const A_DRUIDIC_REALMS_ZEAL = `${ABILITY_USED}zeal-of-a-druidic-realm`;

// The figure reads the count's own rule (its lines' kinds, the defender's for the realm that defends), not its
// countATurn: that reads a vm turn (the lines with their facts), and a scenario has only the stored GM log, whose
// lines keep their kind but not their fact. Only the Druidic realm defends, so a defender's zeal line is its own.
const THE_LINES_OF_THE_ABILITYS_USE = HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['zeal-of-a-druidic-realm'];
/** The line kinds the matrix's count reads a defender's zeal from. */
const THE_KINDS_OF_A_DEFENDERS_ZEAL: ReadonlySet<unknown> = new Set(
  THE_LINES_OF_THE_ABILITYS_USE.lines.filter((l) => l.realm === 'its second target').map((l) => l.kind),
);

/** The fights staged, the ground each Druidic hero holds, and the least chance of zeal the bound is reckoned on. */
const FIGHTS = 64;
const THE_WOODS = 'forest';
const THE_LEAST_CHANCE = 0.2;
const SPRING = 0;

/** Thornwalls, as content holds it. */
function thornwalls() {
  const au19 = SAGE_DISCOVERIES_P.find((d) => d.id === 'au19');
  if (!au19) throw new Error('could not stage: there is no Thornwalls (au19)');
  return au19;
}

/** A Druidic defender's chance of zeal in the woods when holding only Thornwalls: its creed's own, and the share of
 *  each of the discovery's zeal effects that applies to a defender there (content's numbers, as the battle reads
 *  them). */
function aDruidicDefendersChanceOfZealInTheWoodsWithThornwalls(): number {
  const au19 = thornwalls();
  const share = [au19.effect, 'effect2' in au19 ? au19.effect2 : undefined].reduce(
    (sum, e) => (e?.kind === 'fanatic' && discFanaticApplies(e, 'def', THE_WOODS, []) ? sum + (e.pct ?? 0) : sum),
    0,
  );
  return ALIGNMENT_ABILITIES['zeal-of-a-druidic-realm'].theNumbers.theChanceOfZeal.value / 100 + share;
}

/** The world as the staging reads it: each realm's alignment too. */
interface TheWorld extends World {
  players: (World['players'][number] & { alignment?: string })[];
}

interface Staged {
  fights: { attacker: Hero; field: Province }[];
}

/** The staging's own check: a battle in each of the fights' provinces in Spring. */
function checkEveryFightIsFought(turn: Turn<TheWorld, Staged>): void {
  const fought = new Set(
    (turn.events as TelemetryRow[]).flatMap((r) =>
      r.outcomes.battles.list.filter((b) => b.ph === SPRING).map((b) => b.prov),
    ),
  );
  const missed = turn.extra.fights.filter((f) => !fought.has(f.field.id)).length;
  if (missed > 0)
    throw new Error(`could not stage: ${String(missed)} of the ${String(FIGHTS)} fights were not fought in Spring`);
}

const scenario: Scenario = {
  title: 'A Druidic realm holding Thornwalls is attacked in the woods on 64 fronts: its hosts are seized by zeal',
  runs: 20,
  figures: [A_DRUIDIC_REALMS_ZEAL],
  requires: [{ figure: A_DRUIDIC_REALMS_ZEAL, in: 'every run', what: "the Druidic realm's hosts are seized by zeal" }],
  async play(sc) {
    const turn = await sc.turn<TheWorld, Staged>({
      realms: 2,
      cols: 36,
      rows: 36,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Neutral', 'Druidic'],
      prepare(S, W) {
        atWar(S, 0, 1);
        const [attackers, defenders] = [S.players[0], S.players[1]];
        if (!attackers || !defenders) throw new Error('could not stage: the world has fewer than two realms');
        if (defenders.alignment !== 'Druidic')
          throw new Error(`could not stage: realm 1 is ${String(defenders.alignment)}, not Druidic`);
        const au19 = thornwalls();
        if (!discEligible(au19, { race: 'Human', alignment: defenders.alignment }))
          throw new Error('could not stage: realm 1 may not hold Thornwalls (au19)');
        attackers.discoveries = [];
        defenders.discoveries = [
          { id: au19.id, name: au19.name, category: au19.category, desc: au19.desc, turnDiscovered: 0 },
        ];
        const chance = aDruidicDefendersChanceOfZealInTheWoodsWithThornwalls();
        if (chance < THE_LEAST_CHANCE)
          throw new Error(
            `could not stage: a Druidic defender's chance of zeal in the woods with Thornwalls is ${String(chance)}, below ${String(THE_LEAST_CHANCE)}`,
          );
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
          field.terrain = THE_WOODS;
          place(S, attacker, start);
          place(S, defender, field);
          for (const h of [attacker, defender]) {
            h.items = [];
            h.skills = { melee: 1, tactical: 1 };
            h.encounterPlan = { tactics: [], duelStance: 'refuse' };
            h.armies = companies('Shieldwall Levies', 'Veteran', 4, 'Human');
          }
          return { attacker, field };
        });
        return { fights };
      },
      orders: (_S, x) =>
        Object.fromEntries(x.fights.map((f) => [f.attacker.id, plan(order('move', f.field.id))] as const)),
    });
    checkEveryFightIsFought(turn);
    const stats: Stats = measure(turn);
    stats[A_DRUIDIC_REALMS_ZEAL] = [turn.log.filter((e) => THE_KINDS_OF_A_DEFENDERS_ZEAL.has(e['kind'])).length, 1];
    return stats;
  },
};
export default scenario;
