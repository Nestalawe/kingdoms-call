// ── HEALERS' FEES: A DRUIDIC HERO'S GOLD FROM THE HUMANOID PROVINCE HE ENDS THE TURN IN (B-09i item 8) ──────────────
// Each Early Winter, each hero of a realm of the row's alignment who stands in a humanoid province (any land of a
// people: neither the wild's nor the sea, R-350's reading), whoever holds it, earns his realm gold: his Druid as it
// counts (R-356: the creed's level included, up to 9) over the row's levels, rounded up. One fee for each hero. None in
// a consecrated province, one under any Terror, or a blighted one. Read from its row
// (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the turn's Early Winter and the realm's
// report ask it. It draws no die. The engine's rules of a hero, an army, an item, a level or a number, never the world,
// live in this folder: its files import only src/content and each other, so the player portal can share them (P1-11a).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { theDruidAMasteryReads } from './beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from './whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';

/** The province a hero stands in as Healers' fees read it: its ground, its people and the three marks that bar a fee. */
export interface AProvinceAsHealersFeesReadIt {
  readonly terrain?: string | null | undefined;
  readonly race?: string | null | undefined;
  readonly isItConsecrated: boolean;
  readonly isItUnderTerror: boolean;
  readonly isItBlighted: boolean;
}

/** The fee a hero earns his realm in the province he stands in (0: none), his Druid as trained. */
export function theHealersFeeAHeroEarns(
  hisRealmsAlignment: string | null | undefined,
  hisTrainedDruid: number,
  theProvince: AProvinceAsHealersFeesReadIt | null | undefined,
): number {
  const theRow = ALIGNMENT_ABILITIES['healers-fees'];
  if (hisRealmsAlignment !== theRow.alignment || !theProvince) return 0;
  if (theProvince.terrain === 'sea' || isTheRaceTheWildsOrOneOfItsSubRaces(theProvince.race)) return 0;
  if (theProvince.isItConsecrated || theProvince.isItUnderTerror || theProvince.isItBlighted) return 0;
  return Math.ceil(
    theDruidAMasteryReads(hisTrainedDruid, hisRealmsAlignment) / theRow.theNumbers.theDruidLevelsOfAGoldPiece.value,
  );
}
