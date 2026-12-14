// ── The deserters a Neutral victory turns mercenary (B-09k item 8, R-386) ────
// When the victor's realm's alignment turns the beaten deserters mercenary (the registry's "fate: a realm's alignment
// turns the beaten deserters mercenary": Neutral's deserters turn mercenary), each beaten company that disbands in the
// beaten side's fates (a Green company that would drop a tier further) becomes a mercenary band in the battle's
// province, at Green, for any realm to hire, and a line says so. The victor is a hero's realm, or a realm's garrison
// with no hero (R-164); a province's neutral defenders, or a hero of no realm, hold none. A skeletal company never
// becomes a band (R-215): the fates hand none on, and this checks again. Both battles call it for the beaten side.
import { KC_UNIT_CLASS } from '../../content/kingdoms-call-data.ts';
import type { Province } from '../../schemas/saved-game-state.ts';
import type { ArmyInABattle } from '../army-tables.ts';
import { doesARealmsAlignmentTurnTheBeatenDesertersMercenary } from '../rules/the-registry-of-alignment-abilities.ts';
import type { TurnContext } from '../turn/context.ts';
import { narrate, type NarrativeLine } from '../turn/events-and-their-audiences.ts';
import { newMercId } from '../turn/mercenary-ids-and-battle-records.ts';

/** A battle's province as the deserters read it. */
type TheFieldTheDesertersStandIn = Pick<Province, 'id' | 'name'>;

/** What the beaten side's fates hand each company that disbands (rollUnitFates' aDeserterJoinsTheBands), or nothing
 *  when the victor's realm doesn't turn them mercenary (they vanish, as before). */
export function theWayTheDesertersOfABattleJoinTheBands(
  turnContext: TurnContext,
  theVictorsRealm: number | null | undefined,
  theField: TheFieldTheDesertersStandIn,
  narrative: NarrativeLine[],
): ((theCompany: ArmyInABattle) => void) | null {
  const { G } = turnContext;
  if (theVictorsRealm == null) return null;
  if (!doesARealmsAlignmentTurnTheBeatenDesertersMercenary(G.players[theVictorsRealm]?.alignment)) return null;
  const theShipsTypes: ReadonlySet<string> = new Set(KC_UNIT_CLASS.sea);
  return (theCompany) => {
    if (theCompany._isSkeletal) return;
    G.mercenaries.push({
      type: theCompany.type,
      quality: 'Green',
      race: theCompany.race || 'Unknown',
      unitName: theCompany.unitName,
      location: theField.id,
      isSea: theShipsTypes.has(theCompany.type),
      id: newMercId(turnContext),
    });
    narrate(narrative, {
      kind: 'a beaten company deserts to the mercenary bands',
      unitName: theCompany.unitName,
      unitType: theCompany.type,
      provName: theField.name,
      theVictorsRealm,
    });
  };
}
