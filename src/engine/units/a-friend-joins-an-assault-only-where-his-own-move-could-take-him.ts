import { SEA_TYPES } from '../rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { theMovePoolAStepSpends } from '../rules-on-plain-values/the-move-pools-a-column-marches-and-sails-by-and-the-pool-a-step-spends.ts';
import {
  aColumnLeadingShipsMayNotStepFromLandToLand,
  canEnterTerrain,
} from '../rules-on-plain-values/where-a-column-may-step-the-ground-a-neutral-realms-border-and-ships-over-land.ts';
import { areEnemies } from '../realms/relations-and-captures.ts';
import { actingThisPhase } from '../turn/phase-intents-and-dependency-ordering.ts';
import { getSeaCapability, refreshMovePool } from './movement-pools.ts';
import type { Character, Province } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';

// ── A FRIEND JOINS AN ASSAULT ONLY WHERE HIS OWN MOVE COULD TAKE HIM (R-549) ────
// A hero ordered to march on the province a friend attacks rolls to join the assault (the Move order's two joins). His
// step into it is a march like any other: he must be free to act, held by no battle, able to go by land or sea, and have
// a point of the kind the step spends, which it then spends. The border of a neutral realm, a neutral realm's host in the
// way and a blockade bar a realm's columns alike, so the friend who leads the assault has passed them for him already.

/** Whether a hero who leads companies is held where he stands by a battle left unresolved there: an armed foe (a host
 *  whose hero fell too, or a neutral's) or neutral defenders still stand in the province. A flag left by an enemy who has
 *  gone holds no one. */
export function isAHeroLockedInAnUnresolvedBattle(
  turnContext: TurnContext,
  hero: Pick<Character, 'id' | 'player' | 'armies'>,
  here: Province,
): boolean {
  if (!here._battleUnresolved || (asItsGuardReadsIt(hero.armies) ?? []).length === 0) return false;
  return (
    (asItsGuardReadsIt(turnContext.G.characters) ?? []).some(
      (x: Character | null | undefined) =>
        x &&
        (x.alive || x._leaderlessHost) &&
        x.id !== hero.id &&
        x.location === here.id &&
        (asItsGuardReadsIt(x.armies) ?? []).length > 0 &&
        (x.player == null || (x.player !== hero.player && areEnemies(turnContext, hero.player, x.player))),
    ) ||
    (here.owner !== hero.player && (asItsGuardReadsIt(here.neutralDefenders) ?? []).length > 0)
  );
}

/** The move points a friend's step into the province under assault spends (the sea's or the land's), or none where his
 *  own Move could not take him there now. */
export function theMovePointsAFriendsStepIntoAnAssaultSpends(
  turnContext: TurnContext,
  friend: Character,
  into: Province,
  ph: number,
): Partial<Record<number, number>> | null {
  const from = turnContext.G.world.provinces[friend.location];
  if (!from || !actingThisPhase(turnContext, ph).some((c) => c.id === friend.id)) return null;
  if (isAHeroLockedInAnUnresolvedBattle(turnContext, friend, from)) return null;
  if (!canEnterTerrain(friend, into.terrain, getSeaCapability(friend.armies, friend))) return null;
  const heLeadsShips = friend.armies.some((a) => SEA_TYPES.has(a.type));
  if (aColumnLeadingShipsMayNotStepFromLandToLand(heLeadsShips, from.terrain, into.terrain)) return null;
  refreshMovePool(turnContext, friend); // his points as his column stands now, as his own Move works them out
  const thePoints =
    theMovePoolAStepSpends(from.terrain, into.terrain) === 'sea' ? turnContext.seaMovePoints : turnContext.movePoints;
  return (thePoints[friend.id] ?? 0) > 0 ? thePoints : null;
}

/** A friend steps into the province under assault: off the list of the province he stood in, onto this one's, with the
 *  marks a march leaves on its hero, and one move point spent. */
export function aFriendStepsIntoAnAssault(
  turnContext: Pick<TurnContext, 'G'>,
  friend: Character,
  into: Province,
  thePoints: Partial<Record<number, number>>,
): void {
  const from = turnContext.G.world.provinces[friend.location];
  friend._attackedFrom = friend.location;
  friend._enteredProvThisPhase = into.id;
  if (from) from.characters = (asItsGuardReadsIt(from.characters) ?? []).filter((id) => id !== friend.id);
  into.characters = asItsGuardReadsIt(into.characters) ?? [];
  if (!into.characters.includes(friend.id)) into.characters.push(friend.id);
  friend.location = into.id;
  thePoints[friend.id] = (thePoints[friend.id] ?? 0) - 1;
}
