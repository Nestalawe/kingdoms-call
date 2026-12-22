// An Orcish Neutral realm with War Chants attacks on many fronts (R-262, B-09k item 1): "zeal of a neutral realm",
// which the matrix's games show in none or few games (a Neutral realm's own zeal is 0% since B-09k, so only a zeal
// discovery can stir it: War Chants, an Orcish heritage's, when attacking, and the bots seldom take one), staged so it
// can't miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name, as
// a Divine realm's zeal is shown by a-divine-realm-with-sacred-oaths-is-attacked-on-many-fronts.ts.
//
// The scene: two realms at war, realm 0 Orcish and Neutral, realm 1 Human and Good. Realm 0 holds War Chants (ro07),
// realm 1 no discovery. Each realm has 64 heroes (its king, its two heroes, and copies of one of them), each with 4
// Veteran Shieldwall Levies, no items, Melee 1, Tactical 1 and the duel stance "refuse". They stand in 64 pairs of land
// provinces side by side, a hero of each realm in each pair, on its own realm's ground; no province of a pair is beside
// another pair's, so each fight is its own. Each of realm 0's heroes marches on the Good hero beside him in Spring.
//
// Why it can't miss (src/engine/battle/the-battle-between-heroes/h0-to-h2-the-set-up-the-duel-and-the-sides-to-the-front.ts):
// - War Chants' share is the whole of a Neutral attacker's chance of zeal (R-262): 15% each battle. Both sides roll for
//   zeal in every battle between heroes' hosts, whatever the odds, and a Neutral attacker seized by it has the line
//   "the attacker's forces fight with fanatical zeal", which the matrix's count reads as the ability's use (the
//   attacker's realm: the line's first target). The staging throws if realm 0 isn't Neutral, doesn't hold War Chants (the
//   realm may hold it, by the discovery's own rule), or its chance of zeal when attacking is below 15%, so a change to
//   the creed or the discovery shows as "could not stage", never as luck; it throws too if any of the 64 fights isn't
//   fought in Spring.
// - Zeal is a die, so one battle can miss; 64 battles can't, but by overwhelming odds, as tests/README.md asks: all 64
//   of Spring's rolls miss with a chance of at most 0.85^64, about 3 in 100,000 a run, so a set of 20 runs misses with
//   a chance under 1 in 1,000, whatever the seeds. A fight still going in a later season rolls again, which only adds.
import { order, plan, type Turn } from '../../lib/scenario.ts';
import { ALIGNMENT_ABILITIES } from '../../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { SAGE_DISCOVERIES_P } from '../../../src/content/kingdoms-call-data.ts';
import { discEligible } from '../../../src/engine/discoveries.ts';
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

/** The figure: the battles in which the Neutral realm's hosts are seized by zeal, read as the matrix's count reads the
 *  ability's use, under the base the bots' statistics give its uses (with no slice: the scenario has one Neutral realm). */
export const A_NEUTRAL_REALMS_ZEAL = `${ABILITY_USED}zeal-of-a-neutral-realm`;

// The figure reads the count's own rule (its lines' kinds, the defender's for the realm that defends), not its
// countATurn: that reads a vm turn (the lines with their facts), and a scenario has only the stored GM log, whose
// lines keep their kind but not their fact. Only the Neutral realm attacks, so an attacker's zeal line is its own.
const THE_LINES_OF_THE_ABILITYS_USE = HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['zeal-of-a-neutral-realm'];
/** The line kinds the matrix's count reads an attacker's zeal from. */
const THE_KINDS_OF_AN_ATTACKERS_ZEAL: ReadonlySet<unknown> = new Set(
  THE_LINES_OF_THE_ABILITYS_USE.lines.filter((l) => l.realm === 'its first target').map((l) => l.kind),
);

/** The fights staged, and the least chance of zeal the bound is reckoned on. */
const FIGHTS = 64;
const THE_LEAST_CHANCE = 0.15;
const SPRING = 0;

/** War Chants, as content holds it. */
function warChants() {
  const ro07 = SAGE_DISCOVERIES_P.find((d) => d.id === 'ro07');
  if (!ro07) throw new Error('could not stage: there is no War Chants (ro07)');
  return ro07;
}

/** A Neutral attacker's chance of zeal when holding only War Chants: its creed's own, and the discovery's share for an
 *  attacker (content's numbers, as the battle reads them). */
function aNeutralAttackersChanceOfZealWithWarChants(): number {
  const ro07 = warChants();
  const share = [ro07.effect, 'effect2' in ro07 ? ro07.effect2 : undefined].reduce(
    (sum, e) =>
      e?.kind === 'fanatic' && (!('side' in e) || e.side === 'atk') && !('terrain' in e) && !('withCls' in e)
        ? sum + (e.pct ?? 0)
        : sum,
    0,
  );
  return ALIGNMENT_ABILITIES['zeal-of-a-neutral-realm'].theNumbers.theChanceOfZeal.value / 100 + share;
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
  title: 'An Orcish Neutral realm holding War Chants attacks on 64 fronts: its hosts are seized by zeal',
  runs: 20,
  figures: [A_NEUTRAL_REALMS_ZEAL],
  requires: [{ figure: A_NEUTRAL_REALMS_ZEAL, in: 'every run', what: "the Neutral realm's hosts are seized by zeal" }],
  async play(sc) {
    const turn = await sc.turn<TheWorld, Staged>({
      realms: 2,
      cols: 36,
      rows: 36,
      seaPct: 10,
      races: ['Orcish', 'Human'],
      alignments: ['Neutral', 'Good'],
      prepare(S, W) {
        atWar(S, 0, 1);
        const [attackers, defenders] = [S.players[0], S.players[1]];
        if (!attackers || !defenders) throw new Error('could not stage: the world has fewer than two realms');
        if (attackers.alignment !== 'Neutral')
          throw new Error(`could not stage: realm 0 is ${String(attackers.alignment)}, not Neutral`);
        const ro07 = warChants();
        if (!discEligible(ro07, { race: 'Orcish', alignment: attackers.alignment }))
          throw new Error('could not stage: realm 0 may not hold War Chants (ro07)');
        defenders.discoveries = [];
        attackers.discoveries = [
          { id: ro07.id, name: ro07.name, category: ro07.category, desc: ro07.desc, turnDiscovered: 0 },
        ];
        const chance = aNeutralAttackersChanceOfZealWithWarChants();
        if (chance < THE_LEAST_CHANCE)
          throw new Error(
            `could not stage: a Neutral attacker's chance of zeal with War Chants is ${String(chance)}, below ${String(THE_LEAST_CHANCE)}`,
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
    stats[A_NEUTRAL_REALMS_ZEAL] = [turn.log.filter((e) => THE_KINDS_OF_AN_ATTACKERS_ZEAL.has(e['kind'])).length, 1];
    return stats;
  },
};
export default scenario;
