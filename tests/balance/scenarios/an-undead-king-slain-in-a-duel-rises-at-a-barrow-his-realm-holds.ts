// An Undead king slain in a duel rises at a barrow his realm holds (B-09h, R-342, R-343): "lichdom", which the matrix's
// games show in none or few games (it needs an Undead king slain while his realm holds a barrow), staged so it can't
// miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name.
//
// The scene: two Human realms at war, realm 0 Undead, realm 1 Neutral, neither holding a discovery. Realm 0 holds a
// land province where its king stands, and another, apart from the fight, with a barrow in it. Realm 1's hero holds
// the province beside the king's. Each has 4 Veteran Shieldwall Levies, no items, Melee 1 and Tactical 1; the king's duel
// stance is "accept", the hero's "challenge"; the king is Brave and enters the turn at 0 HP. Every other hero of the
// two realms is unarmed. Realm 1's hero marches on the king in Spring; the king practises Spy all turn (a Rest, every
// unordered hero's, would heal him before the fight).
//
// Why it can't miss (src/engine/battle/pre-battle-duels.ts, src/engine/personal-combat/resolve-personal-combat.ts,
// src/engine/heroes/hero-death-and-leaderless-hosts.ts, and the new turn's part two):
// - before a battle between two heroes' hosts, a commander who challenges and one who accepts always ride out to single
//   combat. A fighter who starts it at 0 HP loses it before its first round, and a Brave one never begs for mercy: no
//   die decides who falls. His realm holds no discovery, so no surgeon saves him, and an Undead realm's creed carries no
//   hero off the field;
// - an Undead king who falls while his realm holds land waits to rise, and at the next turn's start, which the turn
//   plays before it is saved, he rises at the barrow his realm holds, with the line "an Undead king rises at a barrow",
//   which the matrix's count reads as the ability's use (its actor's realm).
// The staging throws if realm 0 or its king isn't Undead, if Lichdom isn't the Undead creed's, if the Brave temper
// begs for mercy or rages, or if the king isn't slain in the duel, so a change to any of them shows as "could not
// stage", never as luck.
import { order, plan } from '../../lib/scenario.ts';
import { doesAKingOfThisAlignmentRiseByLichdom } from '../../../src/engine/rules-on-plain-values/lichdom-an-undead-king-who-falls-rises-at-the-nearest-barrow-his-realm-holds.ts';
import { temperOf } from '../../../src/engine/world/tables.ts';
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

/** The figure: the Undead king's rises at a barrow, read as the matrix's count reads the ability's use, under the base
 *  the bots' statistics give its uses (with no slice: the scenario has one Undead realm). */
export const LICHDOM = `${ABILITY_USED}lichdom`;

// The figure reads the count's own rule (its line's kind, for its actor's realm), not its countATurn: that reads a vm
// turn (the lines with their facts), and a scenario has only the stored GM log, whose lines keep their kind but not
// their fact. Only realm 0 has a king who can rise, so the line is its own.
/** The line kinds the matrix's count reads the ability's use from. */
const THE_KINDS_OF_THE_ABILITYS_USE: ReadonlySet<unknown> = new Set(
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED.lichdom.lines.map((l) => l.kind),
);
/** The line the duel writes when its loser is slain. */
const THE_DUELS_LOSER_IS_SLAIN = "the duel's loser is slain";
/** The king's temper: one that never begs for mercy, nor rages for more HP. */
const THE_KINGS_TEMPER = 'Brave';

/** The world as the staging reads it: each realm's alignment too. */
interface TheWorld extends World {
  players: (World['players'][number] & { alignment?: string })[];
}

interface Staged {
  king: Hero;
  foe: Hero;
  start: Province;
  barrow: Province;
}

const scenario: Scenario = {
  title: 'An Undead king is slain in a duel while his realm holds a barrow: he rises there at the next turn',
  runs: 20,
  figures: [LICHDOM],
  requires: [{ figure: LICHDOM, in: 'every run', what: 'the Undead king rises at the barrow' }],
  async play(sc) {
    const turn = await sc.turn<TheWorld, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Undead', 'Neutral'],
      prepare(S, W) {
        atWar(S, 0, 1);
        const [undead, theirFoes] = [S.players[0], S.players[1]];
        if (!undead || !theirFoes) throw new Error('could not stage: the world has fewer than two realms');
        if (undead.alignment !== 'Undead')
          throw new Error(`could not stage: realm 0 is ${String(undead.alignment)}, not Undead`);
        if (!doesAKingOfThisAlignmentRiseByLichdom(undead.alignment))
          throw new Error("could not stage: Lichdom isn't the Undead creed's");
        const theTemper = temperOf(THE_KINGS_TEMPER);
        if (theTemper.mercy || theTemper.rageHp)
          throw new Error(`could not stage: the ${THE_KINGS_TEMPER} temper begs for mercy or rages`);
        undead.discoveries = [];
        theirFoes.discoveries = [];
        const capitals = new Set(S.players.map((p) => p.homeProvinceId));
        const around = (p: Province) =>
          (W.getNeighborsP(p, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).filter(
            (q): q is Province => q != null && q.id !== p.id,
          );
        const free = (p: Province) => p.terrain !== 'sea' && !capitals.has(p.id);
        const start = S.world.provinces.find((p) => free(p) && around(p).some(free));
        const field = start ? around(start).find(free) : undefined;
        if (!start || !field)
          throw new Error('could not stage: no two land provinces side by side that are no capital');
        const near = new Set([start, field, ...around(start), ...around(field)].map((p) => p.id));
        const barrow = S.world.provinces.find((p) => free(p) && !near.has(p.id));
        if (!barrow) throw new Error('could not stage: no land province apart from the fight for the barrow');
        own(S, start, 0);
        own(S, field, 1);
        own(S, barrow, 0);
        Object.assign(barrow, {
          features: [
            {
              name: 'the Barrow of Grey Hollow',
              barrow: true,
              monster: null,
              discovered: true,
              cleared: false,
              treasure: 0,
              discoveredBy: [0],
            },
          ],
        });
        // Everyone else unarmed: no other host can join the fight or start one.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        const king = S.characters.find((c) => c.alive && c.player === 0 && c.isKing);
        if (!king) throw new Error('could not stage: realm 0 has no king');
        if (king.alignment !== 'Undead')
          throw new Error(`could not stage: realm 0's king is ${String(king.alignment)}, not Undead`);
        const foe = heroOf(S, 1);
        place(S, king, start);
        place(S, foe, field);
        for (const [h, duelStance] of [
          [king, 'accept'],
          [foe, 'challenge'],
        ] as const) {
          h.items = [];
          h.skills = { melee: 1, tactical: 1 };
          h.encounterPlan = { tactics: [], duelStance };
          h.armies = companies('Shieldwall Levies', 'Veteran', 4, 'Human');
        }
        Object.assign(king, { temper: THE_KINGS_TEMPER, hp: 0 });
        return { king, foe, start, barrow };
      },
      orders: (_S, x) => ({
        [x.foe.id]: plan(order('move', x.start.id)),
        [x.king.id]: [0, 1, 2, 3, 4].map(() => order('practice', 'spy')),
      }),
    });
    // The duel's line names both duellists, so the king is its loser only if his foe lives on after the turn.
    // A build that doesn't know barrows (main, before B-09h) stops the turn at its save check: nothing is saved.
    if (turn.S2 == null) throw new Error('could not stage: the turn was not saved');
    const after = turn.S2 as TheWorld;
    const theFoeLives = after.characters.some((c) => c.id === turn.extra.foe.id && c.alive);
    if (!theFoeLives || !turn.log.some((e) => e['kind'] === THE_DUELS_LOSER_IS_SLAIN))
      throw new Error('could not stage: the Undead king was not slain in the duel');
    const stats: Stats = measure(turn);
    stats[LICHDOM] = [turn.log.filter((e) => THE_KINDS_OF_THE_ABILITYS_USE.has(e['kind'])).length, 1];
    return stats;
  },
};
export default scenario;
