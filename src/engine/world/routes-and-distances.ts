import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { SEA_TYPES } from '../rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import { getNeighborsP } from './map-helpers.ts';
import { relationBetween, theNeutralRealmWhoseHostStandsInTheWay } from '../realms/relations-and-captures.ts';
import {
  aProvinceIsSafePassageForARealmsColumn,
  theFirstStepOfAShortestRouteAColumnMayTake,
  theStepAColumnTakesTowardAFarProvince,
} from '../rules-on-plain-values/the-first-step-of-a-shortest-route-a-column-may-take.ts';
import type { Character, Province } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';

// ── ROUTES AND DISTANCES ────
// How many provinces apart two provinces are (provDistance, kept for the turn in the context's _distCache), and the first
// step of a passable route toward a province (stepToward, stepTowardPath; stepTowardPreferSafe takes a route over safe
// ground when it is no longer, provSafePassageFor). They take the turn's context first (src/engine/turn/context.ts).
// Breadth-first province distance (hex grid, wraps E/W like the rest of the map code).
export function provDistance(
  turnContext: TurnContext,
  fromId: number | null | undefined,
  toId: number | null | undefined,
) {
  const { _distCache, G } = turnContext;
  if (fromId == null || toId == null) return Infinity;
  if (fromId === toId) return 0;
  const key = `${String(fromId)}:${String(toId)}`;
  if (_distCache.has(key)) return _distCache.get(key);
  const seen = new Set([fromId]);
  let frontier = [G.world.provinces[fromId]],
    d = 0;
  while (frontier.length && d < 40) {
    d++;
    const next = [];
    for (const p of frontier) {
      if (!p) continue;
      for (const nb of getNeighborsP(p, G.world.cols, G.world.rows, G.world.provinces)) {
        if (seen.has(nb.id)) continue;
        seen.add(nb.id);
        if (nb.id === toId) {
          _distCache.set(key, d);
          return d;
        }
        next.push(nb);
      }
    }
    frontier = next;
  }
  _distCache.set(key, Infinity);
  return Infinity;
}

// First step of a legal path from the character's current province toward a destination. Respects
// the terrain the character's armies can actually cross. Returns null if no route. A province a
// player's column can pass THROUGH without starting a fight or being turned back: their own land,
// an ally's, or unowned ground with no live armed neutral guard and no defenders holding it with no
// commander (R-521: a sea's, the wild's, or a fallen guard's).
export function provSafePassageFor(turnContext: TurnContext, p: Province | null | undefined, pi: number | null) {
  const { G } = turnContext;
  if (!p) return false;
  const { owner } = p;
  // (the rule on the province's values: src/engine/rules-on-plain-values/)
  return aProvinceIsSafePassageForARealmsColumn(
    pi,
    owner,
    () => relationBetween(turnContext, pi, owner),
    () =>
      (asItsGuardReadsIt(G.characters) ?? []).some(
        (g) =>
          g.alive &&
          g.player === null &&
          g._isNeutralGuard &&
          g.location === p.id &&
          (asItsGuardReadsIt(g.armies) ?? []).length > 0,
      ) ||
      (p._leaderlessDefenders === true && p.neutralDefenders.length > 0),
    () => theNeutralRealmWhoseHostStandsInTheWay(turnContext, pi, p) != null,
  );
}
// prov:-move detour: prefer a route whose INTERMEDIATE provinces are all safe passage (the final
// target itself may be hostile — that is the player's chosen destination). Falls back to the
// plain shortest route when no safe one exists, so the column still makes progress. 2026-09-17:
// THE SHORTEST ROUTE ALWAYS WINS. The unrestricted BFS sets the distance, and the safe route
// is only preferred when it is NO LONGER than it — an equal-length detour onto friendly ground,
// never a longer one. If the only short road runs through a rival's province, the column takes
// it. It is a Move order's road (and the phase intents' mirror of it): the last step may land
// from the sea on the target, ships alone too, as a march next door lands (R-174).
export function stepTowardPreferSafe(turnContext: TurnContext, c: Character, toId: number | null | undefined) {
  // (the preference on the routes' values: src/engine/rules-on-plain-values/)
  return theStepAColumnTakesTowardAFarProvince(
    (extraFilter?: (p: Province) => boolean) => stepTowardPath(turnContext, c, toId, extraFilter, true),
    toId,
    c.player != null,
    (p) => provSafePassageFor(turnContext, p, c.player),
  );
}
export function stepToward(
  turnContext: TurnContext,
  c: Character,
  toId: number | null | undefined,
  extraFilter?: (p: Province) => boolean,
) {
  const r = stepTowardPath(turnContext, c, toId, extraFilter);
  return r ? r.first : null;
}
// BFS from the character's province toward `toId`. Returns {first, depth} — the first step of a
// shortest passable path and how many steps that path takes — or null if no route exists.
// `itIsAMarchsRoad`: a Move order's, whose last step may land from the sea on the target (R-174).
export function stepTowardPath(
  turnContext: TurnContext,
  c: Character,
  toId: number | null | undefined,
  extraFilter?: (p: Province) => boolean,
  itIsAMarchsRoad = false,
) {
  const { G, seaCap } = turnContext;
  const from = G.world.provinces[c.location];
  if (!from || toId == null || c.location === toId) return null;
  const sc = seaCap[c.id] ?? 'land';
  // 2026-09-26 (a maintainer's decision): a column that leads ANY naval unit (fleet or sea-beast) cannot
  // march land→land — the move handler refuses it ("cannot march overland while leading naval
  // units"). Were the search to take that edge, a displaced admiral in a coastal province would pick the
  // adjacent coastal LAND province as his first step, be refused, and hold all phase. Every
  // land→land edge is closed to such a column: from land it must put out to an adjacent sea
  // province first, and it may land again only from the sea.
  const _naval = (asItsGuardReadsIt(c.armies) ?? []).some((a) => SEA_TYPES.has(a.type));
  // The search itself, on the map's values: src/engine/rules-on-plain-values/.
  return theFirstStepOfAShortestRouteAColumnMayTake(c, sc, _naval, G.world, from, toId, extraFilter, itIsAMarchsRoad);
}
