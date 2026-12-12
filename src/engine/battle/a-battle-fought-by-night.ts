// A battle fought by night (B-09f item 6, R-314): an Evil king's Night Attack marks the province it falls on with the
// turn, the phase and his realm (`_nightAttack`, the save's), and the battle his realm's host opens there in that phase
// is fought by night: the defenders loose no volley before it (both battles' archery stages), and the commander of the
// side it falls on counts the row's share of his Tactical, rounded down, wherever the battle reads it (each battle's
// defending commander, and the choice of a pooled host's commander there); the king's own counts whole (the
// maintainer's correction of 12 December 2026). No host on Defend rides out to the province in that phase (the Defend
// passes, units/defend-ride-outs-ambushes-and-reinforcements.ts). The same province in another phase, or a battle by
// another realm's host, is fought by day.
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { Province } from '../../schemas/saved-game-state.ts';

/** The turn as the night reads it: its number, and the phase being resolved. */
interface TheTurnAsTheNightReadsIt {
  readonly G: { readonly turn: number };
  readonly _currentPhase?: number | null | undefined;
}
/** A province as the night reads it: the mark a Night Attack left on it. */
type AProvinceAsTheNightReadsIt = Pick<Province, '_nightAttack'>;

/** The share of his Tactical the enemy's commander counts in a battle by night (R-314): the row's. */
const THE_SHARE_OF_THE_ENEMY_COMMANDERS_TACTICAL_BY_NIGHT =
  ALIGNMENT_ABILITIES['night-attack'].theNumbers.theShareOfTheEnemyCommandersTacticalByNight;

/** Marks `prov` as struck by night by `theRealm`'s king, in this turn and the phase `ph`. */
export function theNightFallsOn(
  turnContext: TheTurnAsTheNightReadsIt,
  prov: AProvinceAsTheNightReadsIt,
  theRealm: number,
  ph: number,
): void {
  prov._nightAttack = { turn: turnContext.G.turn, ph, by: theRealm };
}

/** Whether `prov` is struck by night in the phase being resolved (by any realm). */
export function isTheProvinceStruckByNightInThisPhase(
  turnContext: TheTurnAsTheNightReadsIt,
  prov: AProvinceAsTheNightReadsIt | null | undefined,
  ph: number,
): boolean {
  const theMark = prov?._nightAttack;
  return theMark?.turn === turnContext.G.turn && theMark.ph === ph;
}

/** Whether a battle in `prov`, attacked by `theAttackersRealm`'s host in the phase being resolved, is fought by night. */
export function isTheBattleFoughtByNight(
  turnContext: TheTurnAsTheNightReadsIt,
  prov: AProvinceAsTheNightReadsIt | null | undefined,
  theAttackersRealm: number | null | undefined,
): boolean {
  const ph = turnContext._currentPhase;
  return (
    ph !== null &&
    ph !== undefined &&
    theAttackersRealm !== null &&
    theAttackersRealm !== undefined &&
    isTheProvinceStruckByNightInThisPhase(turnContext, prov, ph) &&
    prov?._nightAttack?.by === theAttackersRealm
  );
}

/** The share of a defending commander's Tactical `level` the battle counts: the row's share, rounded down. Also read
 *  when a Curse picks the skill it withers (R-319: Tactical only if it is still his highest after the night). */
export const theHalfOf = (level: number): number =>
  Math.floor(level * THE_SHARE_OF_THE_ENEMY_COMMANDERS_TACTICAL_BY_NIGHT.value);

/** The Tactical level the defending commander counts in a battle in `prov` attacked by `theAttackersRealm`'s host: his
 *  `level`, but in a battle fought there by night the row's share of it, rounded down. */
export function theTacticalTheDefendingCommanderCountsByNight(
  turnContext: TheTurnAsTheNightReadsIt,
  prov: AProvinceAsTheNightReadsIt | null | undefined,
  theAttackersRealm: number | null | undefined,
  level: number,
): number {
  return isTheBattleFoughtByNight(turnContext, prov, theAttackersRealm) ? theHalfOf(level) : level;
}

/** The Tactical level a hero counts as a defending host's commander in `prov` (the choice of a pooled host's
 *  commander, which names no attacker): his `level`, but the row's share of it, rounded down, where a realm not his
 *  strikes the province by night in the phase being resolved. */
export function theTacticalADefendingHostsCommanderCountsByNight(
  turnContext: TheTurnAsTheNightReadsIt,
  hero: { readonly player: number | null },
  prov: AProvinceAsTheNightReadsIt | null | undefined,
  level: number,
): number {
  const theStriker = prov?._nightAttack?.by;
  return theStriker !== undefined &&
    theStriker !== hero.player &&
    isTheBattleFoughtByNight(turnContext, prov, theStriker)
    ? theHalfOf(level)
    : level;
}
