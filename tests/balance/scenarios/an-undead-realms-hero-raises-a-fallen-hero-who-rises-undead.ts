// An Undead realm's hero raises a fallen hero, who rises Undead (batch C item 8, R-489): "the fallen rise Undead", which
// the matrix's games show in few or none (it needs an Undead realm's mage to stand over a body it may raise), staged so
// it doesn't miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name.
//
// The scene: two Human realms, realm 0 Undead, realm 1 Good, neither holding a discovery. A Good hero of realm 1 lies
// dead in realm 0's capital, fallen the turn before. Realm 0's king and both its heroes stand there, each with White
// Magic 5 and no companies or items, and each casts Resurrect on his body in each of the first three seasons (White 5
// allows three action spells a turn). Every other hero of the two realms is unarmed.
//
// Why it doesn't miss (src/engine/orders/spells/white-magic-spells-the-cast-spell-order-works.ts): a body lying where
// the caster stands is known to him; a hero who isn't a king, whose soul no realm binds, may be raised by any realm
// (R-485); a Good hero is no Undead hero barred to a Divine realm (R-490). Each cast lands at 80% (30% and 10% a level
// of White Magic), and nine casts all fail one run in about two million: the first that lands raises him, Undead, with
// the line "a fallen hero rises to serve the realm", which the matrix's count reads as the ability's use (its actor's
// realm); the casts after it find no body. The staging throws if realm 0 isn't Undead or realm 1 Good, if the fallen
// rise Undead isn't the Undead creed's, or if realm 0 has fewer than three casters, so a change to any of them shows as
// "could not stage", never as luck; the figure counts the raising only if he rose Undead.
import { order, plan } from '../../lib/scenario.ts';
import { doesAHeroOfARealmOfThisAlignmentRaiseTheFallenInItsCreed } from '../../../src/engine/rules-on-plain-values/the-fallen-rise-undead-a-hero-of-an-undead-realm-raises-the-fallen-in-its-creed.ts';
import { measure, place, type Hero, type Scenario, type World } from '../../../tools/balance/scenario.ts';
import type { Stats } from '../../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import { ABILITY_USED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import { HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';

/** The figure: the fallen the Undead realm's heroes raise Undead, read as the matrix's count reads the ability's use,
 *  under the base the bots' statistics give its uses (with no slice: the scenario has one Undead realm). */
export const THE_FALLEN_RISE_UNDEAD = `${ABILITY_USED}the-fallen-rise-undead`;

// The figure reads the count's own rule (its line's kind, for its actor's realm), not its countATurn: that reads a vm
// turn (the lines with their facts), and a scenario has only the stored GM log, whose lines keep their kind but not
// their fact. Only realm 0 casts, so the line is its own.
/** The line kinds the matrix's count reads the ability's use from. */
const THE_KINDS_OF_THE_ABILITYS_USE: ReadonlySet<unknown> = new Set(
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['the-fallen-rise-undead'].lines.map((l) => l.kind),
);
/** The casts of Resurrect each caster makes: White 5's action spells a turn. */
const THE_CASTS_EACH_CASTER_MAKES = 3;
/** The casters realm 0 needs: its king and its two heroes. */
const THE_CASTERS_IT_NEEDS = 3;

/** A hero as the staging reads and writes him: his race and temper too, for his grave. */
type AHero = Hero & { race?: string; temper?: string };
/** The world as the staging reads it: each realm's alignment, the turn and the graveyard too. */
interface TheWorld extends World {
  turn: number;
  players: (World['players'][number] & { alignment?: string })[];
  characters: AHero[];
  heroGraveyard?: unknown[];
}

interface Staged {
  fallen: AHero;
  casters: AHero[];
}

const scenario: Scenario = {
  title: "An Undead realm's hero raises a fallen hero: he rises Undead",
  runs: 20,
  figures: [THE_FALLEN_RISE_UNDEAD],
  requires: [{ figure: THE_FALLEN_RISE_UNDEAD, in: 'every run', what: 'the Good hero rises Undead' }],
  async play(sc) {
    const turn = await sc.turn<TheWorld, Staged>({
      realms: 2,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Undead', 'Good'],
      prepare(S) {
        const [undead, good] = [S.players[0], S.players[1]];
        if (!undead || !good) throw new Error('could not stage: the world has fewer than two realms');
        if (undead.alignment !== 'Undead')
          throw new Error(`could not stage: realm 0 is ${String(undead.alignment)}, not Undead`);
        if (good.alignment !== 'Good')
          throw new Error(`could not stage: realm 1 is ${String(good.alignment)}, not Good`);
        if (!doesAHeroOfARealmOfThisAlignmentRaiseTheFallenInItsCreed(undead.alignment))
          throw new Error("could not stage: the fallen rise Undead isn't the Undead creed's");
        undead.discoveries = [];
        good.discoveries = [];
        const capital = S.world.provinces.find((p) => p.id === undead.homeProvinceId);
        if (!capital) throw new Error("could not stage: realm 0's capital isn't on the map");
        // Everyone unarmed: no host can start a fight.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        const casters = S.characters.filter((c) => c.alive && c.player === 0);
        if (casters.length < THE_CASTERS_IT_NEEDS)
          throw new Error(
            `could not stage: realm 0 has ${String(casters.length)} casters, not ${String(THE_CASTERS_IT_NEEDS)}`,
          );
        for (const c of casters) {
          place(S, c, capital);
          c.items = [];
          c.skills = { white: 5 };
        }
        const fallen = S.characters.find((c) => c.alive && c.player === 1 && !c.isKing);
        if (!fallen) throw new Error('could not stage: realm 1 has no hero');
        place(S, fallen, capital);
        capital.characters = (capital.characters ?? []).filter((id) => id !== fallen.id);
        Object.assign(fallen, { alive: false, hp: 0, alignment: 'Good', items: [] });
        S.heroGraveyard = [
          ...(S.heroGraveyard ?? []),
          {
            id: fallen.id,
            name: fallen.name,
            player: 1,
            race: fallen.race ?? 'Human',
            alignment: 'Good',
            temper: fallen.temper ?? 'Brave',
            skills: { ...fallen.skills },
            maxHp: fallen.maxHp ?? 20,
            isKing: false,
            killedOnTurn: S.turn - 1,
            location: capital.id,
            served: [1],
            _releasedBy: null,
          },
        ];
        return { fallen, casters };
      },
      orders: (_S, x) =>
        Object.fromEntries(
          x.casters.map((c) => [
            c.id,
            plan(
              ...Array.from({ length: THE_CASTS_EACH_CASTER_MAKES }, () =>
                order('cast_spell', 'Resurrect', x.fallen.id),
              ),
            ),
          ]),
        ),
    });
    if (turn.S2 == null) throw new Error('could not stage: the turn was not saved');
    const after = turn.S2 as TheWorld;
    const heRoseUndead = after.characters.some(
      (c) => c.id === turn.extra.fallen.id && c.alive && c.alignment === 'Undead',
    );
    const stats: Stats = measure(turn);
    stats[THE_FALLEN_RISE_UNDEAD] = [
      heRoseUndead ? turn.log.filter((e) => THE_KINDS_OF_THE_ABILITYS_USE.has(e['kind'])).length : 0,
      1,
    ];
    return stats;
  },
};
export default scenario;
