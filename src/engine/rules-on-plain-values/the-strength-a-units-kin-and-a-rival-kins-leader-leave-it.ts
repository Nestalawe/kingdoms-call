// ── The strength a unit's kin and a rival kin's leader leave it (plan P1-11c5) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a). The battle's armStr (src/engine/battle/terrain-and-unit-strength.ts) asks it after a Druid
// shortfall is taken off; the army card on the player's report (renderReportView, src/ui/player/report.ts) asks it
// through src/shared/, in the same order (R-122).
import {
  KC_HUMANOID_RACES,
  KC_RIVAL_RACE,
  KC_UNIT_CLASS,
  THE_FACTORS_OF_THE_KIN_RULE,
} from '../../content/kingdoms-call-data.ts';
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { theAlignmentARealmReadsAs } from './the-alignment-a-realm-reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts';

/** The realm a company serves, as Open ranks read it: its alignment (none: a realm of none, which reads as the content's
 *  constant); no realm at all (a province of no realm's guards) is none handed. */
export type ARealmAsOpenRanksReadIt = { readonly alignment?: string | null | undefined } | null | undefined;

/** OPEN RANKS (B-09k item 4, R-387, R-388): the factor a humanoid company of the realm fights at, in place of the kin
 *  rule, when the alignment it reads as is the row's; else none (and none for no realm). Read from its row here, not
 *  through the registry, since the player portal shares this file (as Beast mastery's). */
export function theFactorOpenRanksGiveAHumanoidCompany(theRealm: ARealmAsOpenRanksReadIt): number | null {
  if (!theRealm) return null;
  const theRow = ALIGNMENT_ABILITIES['open-ranks'];
  return theAlignmentARealmReadsAs(theRealm.alignment) === theRow.alignment
    ? theRow.theNumbers.theStrengthOfAHumanoidCompany.value
    : null;
}

/** Whether a company's race is a humanoid one (KC_HUMANOID_RACES): a Creature's, a Monster's or none is not. */
export function isACompanysRaceHumanoid(theUnitsRace: string | null | undefined): boolean {
  const theRaces: readonly string[] = KC_HUMANOID_RACES;
  return !!theUnitsRace && theRaces.includes(theUnitsRace);
}

/** The Creature and Monster types, which Open ranks never lead without their Druid, whatever race a company of them
 *  carries (a muster may tag one with its province's race). */
const THE_BEASTS: ReadonlySet<string> = new Set([...KC_UNIT_CLASS.creature, ...KC_UNIT_CLASS.monster]);

/** Whether a realm's commanders lead a company of this type and race with no Druid (R-387: Open ranks, for a humanoid
 *  company; never a Creature or a Monster). */
export function doOpenRanksLeadACompanyOfThisRaceWithNoDruid(
  theRealm: ARealmAsOpenRanksReadIt,
  theUnitsRace: string | null | undefined,
  theUnitsType: string,
): boolean {
  return (
    theFactorOpenRanksGiveAHumanoidCompany(theRealm) !== null &&
    isACompanysRaceHumanoid(theUnitsRace) &&
    !THE_BEASTS.has(theUnitsType)
  );
}

/** A unit's figure once its kin and a rival kin's leader have counted, and which of them did. */
export interface TheStrengthAUnitsKinAndARivalKinsLeaderLeaveIt {
  /** The figure handed in, ×1.2 if its king is of its kin, ×1.2 if its leader is, then ×0.8 if a leader of its rival
   *  kin leads it, each rounded to the nearest. */
  readonly strength: number;
  /** The unit's race is its realm's king's. */
  readonly itsKingIsOfItsKin: boolean;
  /** The unit's race is its leader's. */
  readonly itsLeaderIsOfItsKin: boolean;
  /** Its leader is of its race's rival kin (Elves and Dwarves, Humans and Orcs: KC_RIVAL_RACE). */
  readonly aLeaderOfItsRivalKinLeadsIt: boolean;
  /** Its realm's Open ranks counted in place of the three above (all false then): a humanoid company of a realm whose
   *  alignment holds them. */
  readonly itsRanksAreOpen: boolean;
}

/** HUMANOID RACE AFFINITY and RACIAL ANIMOSITY. Two independent, stacking ×1.2 boosts: a unit of its realm's king's
 *  race, and a unit led by a character (king or hero) of its race (a king leading his own race's troops: ×1.44). Then
 *  ×0.8 for a unit led by a commander of its rival kin. Each is rounded as it is taken. A unit, king or leader with no
 *  race is no one's kin: Creatures, Monsters and skeletons never match, since a character's race is always humanoid.
 *  `theRealm`: the realm the company serves (its leader's, or a garrison's owner's); where its alignment holds Open
 *  ranks, a humanoid company takes their factor instead (none handed: no realm, the kin rule alone). */
export function theStrengthAUnitsKinAndARivalKinsLeaderLeaveIt(
  strength: number,
  theUnitsRace: string | null | undefined,
  theKingsRace: string | null | undefined,
  theLeadersRace: string | null | undefined,
  theRealm?: ARealmAsOpenRanksReadIt,
): TheStrengthAUnitsKinAndARivalKinsLeaderLeaveIt {
  // Open ranks: the realm's factor in place of the kin and the rival kin, for a humanoid company (R-387, R-388)
  const theOpenRanks = theFactorOpenRanksGiveAHumanoidCompany(theRealm);
  if (theOpenRanks !== null && isACompanysRaceHumanoid(theUnitsRace))
    return {
      strength: Math.round(strength * theOpenRanks),
      itsKingIsOfItsKin: false,
      itsLeaderIsOfItsKin: false,
      aLeaderOfItsRivalKinLeadsIt: false,
      itsRanksAreOpen: true,
    };
  const rivalKin: Record<string, string | undefined> = { ...KC_RIVAL_RACE };
  const itsKingIsOfItsKin = !!theUnitsRace && !!theKingsRace && theUnitsRace === theKingsRace;
  const itsLeaderIsOfItsKin = !!theUnitsRace && !!theLeadersRace && theUnitsRace === theLeadersRace;
  const aLeaderOfItsRivalKinLeadsIt = !!theUnitsRace && !!theLeadersRace && rivalKin[theUnitsRace] === theLeadersRace;
  // the factors are content's (THE_FACTORS_OF_THE_KIN_RULE), each step rounded
  const theFactors = THE_FACTORS_OF_THE_KIN_RULE;
  let str = strength;
  if (itsKingIsOfItsKin) str = Math.round(str * theFactors.aUnitOfItsKingsRace);
  if (itsLeaderIsOfItsKin) str = Math.round(str * theFactors.aUnitLedByACommanderOfItsRace);
  if (aLeaderOfItsRivalKinLeadsIt) str = Math.round(str * theFactors.aUnitLedByACommanderOfItsRivalKin);
  return { strength: str, itsKingIsOfItsKin, itsLeaderIsOfItsKin, aLeaderOfItsRivalKinLeadsIt, itsRanksAreOpen: false };
}
