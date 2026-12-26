import { kcRng } from '../rng.ts';
import { getNeighborsP } from '../world/map-helpers.ts';
import { noteEntered } from '../world/province-bookkeeping-and-rallied-garrisons.ts';
import { relocateChar } from '../battle/best-commander.ts';
import { preferDryGround } from '../units/sea-lift-stranding-and-retreats.ts';
import { getSeaCapability } from '../units/movement-pools.ts';
import {
  areAllied,
  relationBetween,
  theNeutralRealmWhoseHostStandsInTheWay,
} from '../realms/relations-and-captures.ts';
import {
  aColumnIsTurnedBackAtANeutralRealmsBorder,
  aColumnIsTurnedBackWhereANeutralRealmsHostStands,
  canEnterTerrain,
} from '../rules-on-plain-values/where-a-column-may-step-the-ground-a-neutral-realms-border-and-ships-over-land.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { emit, THE_PHASE_THE_LINE_IS_WRITTEN_IN } from '../turn/events-and-their-audiences.ts';
import type { Character, Province } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';

// ── A HERO WHO FLEES A FIGHT WITH ANOTHER HERO RUNS NEXT DOOR (R-483, R-484) ────
// A hero who breaks away from a fight with another hero outside an army battle (the chase and Encounter, the Defend
// ambush, a caught thief's brawl, a Charm turned to blows: resolveCharVsChar's callers), or who begs for his life there
// and is spared, moves at once to a neighbouring province, and the companies he leads go with him (they ride on his
// record). Where to: a province his own realm holds, at random; else an ally's, at random; else any land he can enter
// (as a march could: never the sea, never flooded ground, R-084; never a neutral realm's border or host while he leads
// companies, R-250), at random; else he stays. A hero of no realm takes any land he can enter. The die is kcRng(), on
// the neighbours in map order. The flight costs no movement, and his later orders run from where he now stands (a Move
// re-routes as a displaced column's does). A spared coward still goes home to his king's seat at the end of the turn.
// The duel before an army battle (battle/pre-battle-duels.ts) never calls it: there the runner stays to lead his host.

/** The province a hero who fled a fight in `from` runs to (R-483), or null where he stays: at sea, or with no land
 *  beside him he can enter. Draws one die whenever there is a province to run to (even only one), none when he stays. */
export function theProvinceAHeroWhoFledRunsTo(
  turnContext: TurnContext,
  runner: Character,
  from: Province,
): Province | null {
  const { G } = turnContext;
  if (from.terrain === 'sea') return null; // a hero at sea stays aboard
  const armies = asItsGuardReadsIt(runner.armies) ?? [];
  const sc = getSeaCapability(armies, runner);
  const companies = armies.length;
  const realm = runner.player;
  const land = preferDryGround(
    getNeighborsP(from, G.world.cols, G.world.rows, G.world.provinces).filter(
      (p: Province | null | undefined): p is Province =>
        !!p && p.id !== from.id && p.terrain !== 'sea' && canEnterTerrain({ armies }, p.terrain, sc),
    ),
  ).filter((p) => {
    // as a march is turned back (R-250): at a neutral realm's border, and where a neutral realm's host stands
    const theNeutralHostsRealm = theNeutralRealmWhoseHostStandsInTheWay(turnContext, realm, p);
    return !(
      (p.owner != null &&
        aColumnIsTurnedBackAtANeutralRealmsBorder(
          realm,
          p.owner,
          companies,
          relationBetween(turnContext, realm, p.owner),
        )) ||
      (theNeutralHostsRealm != null &&
        aColumnIsTurnedBackWhereANeutralRealmsHostStands(
          realm,
          p.owner,
          companies,
          relationBetween(turnContext, realm, p.owner),
          [relationBetween(turnContext, realm, theNeutralHostsRealm)],
        ))
    );
  });
  const hisRealms = realm == null ? [] : land.filter((p) => p.owner === realm);
  const anAllys =
    realm == null
      ? []
      : land.filter((p) => p.owner != null && p.owner !== realm && areAllied(turnContext, realm, p.owner));
  const theList = hisRealms.length ? hisRealms : anAllys.length ? anAllys : land;
  if (!theList.length) return null;
  return theList[Math.floor(kcRng() * theList.length)] ?? null;
}

/** Sends the hero `fledId` names, who fled a fight with another hero in `from`, next door (R-483, R-484): moved on his
 *  real record with the companies he leads, the province marked as his realm's visited and entered this phase, and his
 *  realm told where he went (his foe's realm reads only that he broke away: where he went is his own realm's to know).
 *  A dead hero, or none, goes nowhere. Returns the province he ran to, or null where he stays. */
export function aHeroWhoFledAFightWithAnotherHeroRunsNextDoor(
  turnContext: TurnContext,
  fledId: Character['id'] | null,
  from: Province,
): Province | null {
  const { G } = turnContext;
  if (fledId == null) return null;
  // the real record: a fight may run on a copy (the world's heroes, read as the guard reads them)
  const theHeroes: readonly (Character | null | undefined)[] = asItsGuardReadsIt(G.characters) ?? [];
  const runner = theHeroes.find((h) => h?.id === fledId);
  if (!runner || asItsGuardReadsIt(runner.alive) === false || runner.location !== from.id) return null;
  // he goes to ground for the rest of the turn (R-533), with a road out or with none: his chase and his watch end
  runner._fledAFightTurn = G.turn;
  if (runner._pursuit) runner._pursuit.active = false;
  delete runner._defend;
  delete runner._defendReactedPhase;
  const to = theProvinceAHeroWhoFledRunsTo(turnContext, runner, from);
  const realm = runner.player;
  if (!to) {
    if (realm != null)
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a hero who fled a fight with another hero finds no way out and stays',
          heroName: runner.name,
          provinceName: from.name,
        },
        audience: { actor: realm, realms: [realm] },
        hero: runner.id,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: from.id,
      });
    return null;
  }
  relocateChar(turnContext, runner, to.id);
  if (realm != null) {
    to.visitedBy = asItsGuardReadsIt(to.visitedBy) ?? [];
    if (!to.visitedBy.includes(realm)) to.visitedBy.push(realm);
    noteEntered(turnContext, realm, to.id);
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: 'a hero who fled a fight with another hero runs to a neighbouring province',
        heroName: runner.name,
        fromProvinceName: from.name,
        destinationName: to.name,
        companies: (asItsGuardReadsIt(runner.armies) ?? []).length,
      },
      audience: { actor: realm, realms: [realm] },
      hero: runner.id,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: to.id,
    });
  }
  return to;
}
