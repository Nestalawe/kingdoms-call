// An Undead hero slays a Divine hero in a duel and takes his soul (B-51, R-344): "the soul is taken", which the
// matrix's games show in none or few games (it needs an Undead realm's hero to slay a Divine realm's hero by his own
// blow or spell), staged so it can't miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name.
//
// The scene: two Human realms at war, realm 0 Undead, realm 1 Divine, neither holding a discovery. Realm 1 holds a
// land province where its hero stands; realm 0's hero holds the province beside it. Each has 4 Veteran Shieldwall Levies,
// no items, Melee 1 and Tactical 1; the Divine hero's duel stance is "accept", the Undead hero's "challenge"; the
// Divine hero is Brave and enters the turn at 0 HP. Every other hero of the two realms is unarmed. The Undead hero
// marches on the Divine hero in Spring; the Divine hero practises Spy all turn (a Rest, every unordered hero's, would
// heal him before the fight).
//
// Why it can't miss (src/engine/battle/pre-battle-duels.ts, src/engine/personal-combat/resolve-personal-combat.ts,
// src/engine/heroes/hero-death-and-leaderless-hosts.ts):
// - before a battle between two heroes' hosts, a commander who challenges and one who accepts always ride out to single
//   combat. A fighter who starts it at 0 HP loses it before its first round, and a Brave one never begs for mercy: no
//   die decides who falls. His realm holds no discovery, so no surgeon saves him, and a Divine realm's creed carries no
//   hero off the field;
// - a hero of a realm Divine Grace returns, slain by a hero of an Undead realm, has his soul bound, with the line "a
//   Divine hero's soul is taken by an Undead realm's hero", which the matrix's count reads as the ability's use (its
//   actor's realm).
// The staging throws if realm 0 isn't Undead or realm 1 Divine, if the soul taken isn't the Undead creed's, if the
// Brave temper begs for mercy or rages, or if the Divine hero isn't slain in the duel, so a change to any of them shows
// as "could not stage", never as luck.
import { order, plan } from '../../lib/scenario.ts';
import { doesAHeroOfThisAlignmentTakeTheSoulsHeSlays } from '../../../src/engine/rules-on-plain-values/the-soul-is-taken-a-divine-hero-an-undead-hero-slays-is-bound-until-the-undead-king-falls.ts';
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

/** The figure: the souls the Undead hero takes, read as the matrix's count reads the ability's use, under the base the
 *  bots' statistics give its uses (with no slice: the scenario has one Undead realm). */
export const THE_SOUL_IS_TAKEN = `${ABILITY_USED}the-soul-is-taken`;

// The figure reads the count's own rule (its line's kind, for its actor's realm), not its countATurn: that reads a vm
// turn (the lines with their facts), and a scenario has only the stored GM log, whose lines keep their kind but not
// their fact. Only realm 0 is Undead, so the line is its own.
/** The line kinds the matrix's count reads the ability's use from. */
const THE_KINDS_OF_THE_ABILITYS_USE: ReadonlySet<unknown> = new Set(
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['the-soul-is-taken'].lines.map((l) => l.kind),
);
/** The line the duel writes when its loser is slain. */
const THE_DUELS_LOSER_IS_SLAIN = "the duel's loser is slain";
/** The Divine hero's temper: one that never begs for mercy, nor rages for more HP. */
const THE_FALLENS_TEMPER = 'Brave';

/** The world as the staging reads it: each realm's alignment too. */
interface TheWorld extends World {
  players: (World['players'][number] & { alignment?: string })[];
}

interface Staged {
  slayer: Hero;
  fallen: Hero;
  field: Province;
}

const scenario: Scenario = {
  title: 'An Undead hero slays a Divine hero in a duel: the soul is taken',
  runs: 20,
  figures: [THE_SOUL_IS_TAKEN],
  requires: [{ figure: THE_SOUL_IS_TAKEN, in: 'every run', what: "the Undead hero takes the Divine hero's soul" }],
  async play(sc) {
    const turn = await sc.turn<TheWorld, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Undead', 'Divine'],
      prepare(S, W) {
        atWar(S, 0, 1);
        const [undead, divine] = [S.players[0], S.players[1]];
        if (!undead || !divine) throw new Error('could not stage: the world has fewer than two realms');
        if (undead.alignment !== 'Undead')
          throw new Error(`could not stage: realm 0 is ${String(undead.alignment)}, not Undead`);
        if (divine.alignment !== 'Divine')
          throw new Error(`could not stage: realm 1 is ${String(divine.alignment)}, not Divine`);
        if (!doesAHeroOfThisAlignmentTakeTheSoulsHeSlays(undead.alignment))
          throw new Error("could not stage: the soul taken isn't the Undead creed's");
        const theTemper = temperOf(THE_FALLENS_TEMPER);
        if (theTemper.mercy || theTemper.rageHp)
          throw new Error(`could not stage: the ${THE_FALLENS_TEMPER} temper begs for mercy or rages`);
        undead.discoveries = [];
        divine.discoveries = [];
        const capitals = new Set(S.players.map((p) => p.homeProvinceId));
        const around = (p: Province) =>
          (W.getNeighborsP(p, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).filter(
            (q): q is Province => q != null && q.id !== p.id,
          );
        const free = (p: Province) => p.terrain !== 'sea' && !capitals.has(p.id);
        const field = S.world.provinces.find((p) => free(p) && around(p).some(free));
        const start = field ? around(field).find(free) : undefined;
        if (!start || !field)
          throw new Error('could not stage: no two land provinces side by side that are no capital');
        own(S, start, 0);
        own(S, field, 1);
        // Everyone else unarmed: no other host can join the fight or start one.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        const slayer = heroOf(S, 0);
        const fallen = heroOf(S, 1);
        place(S, slayer, start);
        place(S, fallen, field);
        for (const [h, duelStance] of [
          [fallen, 'accept'],
          [slayer, 'challenge'],
        ] as const) {
          h.items = [];
          h.skills = { melee: 1, tactical: 1 };
          h.encounterPlan = { tactics: [], duelStance };
          h.armies = companies('Shieldwall Levies', 'Veteran', 4, 'Human');
        }
        Object.assign(fallen, { temper: THE_FALLENS_TEMPER, hp: 0 });
        return { slayer, fallen, field };
      },
      orders: (_S, x) => ({
        [x.slayer.id]: plan(order('move', x.field.id)),
        [x.fallen.id]: [0, 1, 2, 3, 4].map(() => order('practice', 'spy')),
      }),
    });
    // The duel's line names both duellists, so the Divine hero is its loser only if the Undead hero lives on.
    if (turn.S2 == null) throw new Error('could not stage: the turn was not saved');
    const after = turn.S2 as TheWorld;
    const theSlayerLives = after.characters.some((c) => c.id === turn.extra.slayer.id && c.alive);
    if (!theSlayerLives || !turn.log.some((e) => e['kind'] === THE_DUELS_LOSER_IS_SLAIN))
      throw new Error('could not stage: the Divine hero was not slain in the duel');
    const stats: Stats = measure(turn);
    stats[THE_SOUL_IS_TAKEN] = [turn.log.filter((e) => THE_KINDS_OF_THE_ABILITYS_USE.has(e['kind'])).length, 1];
    return stats;
  },
};
export default scenario;
