// A beaten skeletal host with no road out stands its ground (B-17au): the Undead deathless march, which the matrix's
// games show in only a few games (it needs an Undead host of risen dead alone, beaten, with no friendly ground beside
// it), staged so it can't miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name, so
// the check no longer hangs on the games' luck for it (a maintainer's answer of 1 December).
//
// The scene: two Human realms at war, realm 0 Undead, realm 1 Neutral, neither with a discovery. Realm 0's hero, with
// 20 Green skeletal Shieldwall Levies (risen dead, as an Undead king's first company is made), holds a province of plain
// of realm 0's with no province of realm 0's beside it. Realm 1's king, with 20 Elite Men-at-Arms (foot, of his own
// race), stands in the province beside it and marches on him in Spring. No items; Melee 1, Tactical 1 for both; both
// duel stances "refuse"; every other hero of the two realms unarmed.
//
// Why it can't miss (src/engine/battle/the-battle-between-heroes/h8-to-h10-the-casualties-the-rout-and-the-end.ts,
// src/engine/battle/fates.ts):
// - The attack wins. The ground is pinned (plain) and neither realm has a discovery, so each company's strength is the
//   same in every run: the Men-at-Arms' host about 7.2 times the levies' (the king's kinship, the levies' fanaticism and their holder's position
//   counted). Only the front's width is rolled, and both sides line up the same 20 companies on the same front, so the
//   ratio holds whatever the front; the one other die, the Neutral realm's zeal, can only raise it (an Undead realm's
//   zeal is 0%). The fortune of battle moves the edge by at most four times, so the attack always wins. The staging
//   checks the attack is more than four to one, so a change to the battle's sums shows as "could not stage", never as
//   luck.
// - With no duel, no commander dies before the battle. A beaten host falls back only onto its own realm's or an ally's
//   ground beside it, and here there is none, so a beaten host of risen dead alone stands its ground in a deathless
//   march, if one company is left.
// - The bound: a beaten skeletal company only rolls to die (it is never demoted or disbanded), at most at the worst
//   band's chance, 60% (the opening clash: no carried-over round; no discovery; Tactical 1; foot winners, so no pursuit
//   adds to it). All 20 die in a run with a chance of at most 0.6^20, about 4 in 100,000, so a set of 20 runs misses
//   with a chance under 1 in 1,000, whatever the seeds. Over seeds 1 to 400, no run missed.
import { order, plan, type Turn } from '../../lib/scenario.ts';
import { THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS } from '../../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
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

/** The figure: the deathless marches the Undead hero's host makes, read as the matrix's count reads the ability's use,
 *  under the base the bots' statistics give its uses (with no slice: the scenario has one Undead realm). */
export const A_DEATHLESS_MARCH = `${ABILITY_USED}the-deathless-march`;

// The figure reads the count's own rule (its line's kind), not its countATurn: that reads a vm turn (the lines with
// their facts), and a scenario has only the stored GM log, whose lines keep their kind but not their fact. Only the
// two commanders are armed, so a line of the kind is the Undead host's.
/** The line kinds the matrix's count reads the ability's use from. */
const THE_KINDS_OF_THE_ABILITYS_USE: ReadonlySet<unknown> = new Set(
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['the-deathless-march'].lines.map((l) => l.kind),
);
/** A battle's strength line in the GM log: "  Attacker (…): 12 units — strength **…**". */
const STRENGTH = /^ {2}(Attacker|Defender) \(.*\): \d+ units? — strength \*\*(\d+)\*\*/;
const SPRING = 0;

interface Staged {
  holder: Hero;
  field: Province;
}

/** The staging's own check: Spring's battle has the attacker more than four times the stronger (the fortune of
 *  battle's bound), so the skeletal host can't win it. */
function checkTheAttackIsMoreThanFourToOne(turn: Turn<World, Staged>): void {
  const firstOfEach = new Map<string, number>();
  for (const e of turn.log) {
    if (e.phase !== SPRING || typeof e.text !== 'string') continue;
    const m = STRENGTH.exec(e.text);
    if (m?.[1] && !firstOfEach.has(m[1])) firstOfEach.set(m[1], Number(m[2]));
  }
  const attacker = firstOfEach.get('Attacker') ?? 0;
  const defender = firstOfEach.get('Defender') ?? 0;
  if (!(defender > 0 && attacker > 4 * defender))
    throw new Error(
      `could not stage: the attack is not more than four to one in Spring (attacker ${String(attacker)}, defender ${String(defender)})`,
    );
}

const scenario: Scenario = {
  title: 'An Undead hero holding ground with no road out, with risen dead alone, is beaten: his host stands its ground',
  runs: 20,
  figures: [A_DEATHLESS_MARCH],
  requires: [{ figure: A_DEATHLESS_MARCH, in: 'every run', what: 'the beaten skeletal host stands its ground' }],
  async play(sc) {
    const turn = await sc.turn<World, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Undead', 'Neutral'],
      prepare(S, W) {
        atWar(S, 0, 1);
        const around = (p: Province) =>
          (W.getNeighborsP(p, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).filter(
            (q): q is Province => q != null && q.id !== p.id,
          );
        const land = (p: Province) => around(p).filter((q) => q.terrain !== 'sea');
        // a province none of whose neighbours is realm 0's, with land beside it
        const field = S.world.provinces.find(
          (p) => p.terrain !== 'sea' && p.owner == null && land(p).length >= 1 && around(p).every((q) => q.owner !== 0),
        );
        const start = field ? land(field)[0] : undefined;
        if (!field || !start) throw new Error('could not stage: no unowned land province away from realm 0');
        field.terrain = 'plain';
        own(S, field, 0);
        own(S, start, 1);
        for (const realm of S.players) realm.discoveries = [];
        // Everyone else unarmed: no other host can join a fight or start one.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        const king = S.characters.find((c) => c.alive && c.player === 1 && c.isKing);
        if (!king) throw new Error('could not stage: realm 1 has no king');
        const holder = heroOf(S, 0);
        place(S, king, start);
        place(S, holder, field);
        for (const h of [king, holder]) {
          h.items = [];
          h.skills = { melee: 1, tactical: 1 };
          h.encounterPlan = { tactics: [], duelStance: 'refuse' };
        }
        king.armies = companies('Men-at-Arms', 'Elite', 20, 'Human');
        holder.armies = companies('Shieldwall Levies', 'Green', 20, THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS).map((u) => ({
          ...u,
          _isSkeletal: true,
        }));
        return { holder, field };
      },
      orders: (S, x) => {
        const king = S.characters.find((c) => c.alive && c.player === 1 && c.isKing);
        return king ? { [king.id]: plan(order('move', x.field.id)) } : {};
      },
    });
    checkTheAttackIsMoreThanFourToOne(turn);
    const stats: Stats = measure(turn);
    stats[A_DEATHLESS_MARCH] = [turn.log.filter((e) => THE_KINDS_OF_THE_ABILITYS_USE.has(e['kind'])).length, 1];
    return stats;
  },
};
export default scenario;
