// ── THE BARROW DEAD: GRAVES THAT KEEP AND FILL IN A BARROW (R-336, R-337) ────
// Graves never rot in a province that holds a barrow, whoever holds it (R-337): the new turn's rot step asks
// doTheGravesOfAProvinceRot. And at that step, after the rot, each barrow a realm of the barrow dead's creed (its row,
// 'the-barrow-dead') holds tops its graves up to the row's count, a humanoid province's or a creature or monster one's,
// never taking any away (R-336): each new grave a company of the row's quality, of a kind drawn by lot from those its
// province recruits (garrisons and fleets left out: no barrow raises either), of the province's race, named as a
// battle's dead are. The dice are handed in (the turn's kcRng).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_UNIT_CLASS, THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS } from '../../content/kingdoms-call-data.ts';
import { armyUnitName } from '../dice-and-army-names.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';

const THE_BARROW_DEAD = ALIGNMENT_ABILITIES['the-barrow-dead'];

/** A grave as the barrow fills it: a battle's dead's shape. */
export interface AGraveAsTheBarrowFillsIt {
  type: string;
  quality: string;
  race: string;
  unitName: string;
}

/** A province as the barrow dead read it. */
export interface AProvinceAsTheBarrowDeadReadIt {
  readonly id: number;
  readonly race?: string | null | undefined;
  readonly owner?: number | null | undefined;
  readonly armyTypes?: readonly string[] | null | undefined;
  readonly features?:
    readonly ({ readonly barrow?: boolean | null | undefined } | null | undefined)[] | null | undefined;
  battleGraves?: AGraveAsTheBarrowFillsIt[] | undefined;
}

/** What a barrow's refill tells its holder: the province, the realm, and how many graves it gained. */
export interface ABarrowsGravesRefilled {
  readonly provinceId: number;
  readonly realm: number;
  readonly theGravesAdded: number;
}

const holdsABarrow = (p: AProvinceAsTheBarrowDeadReadIt): boolean => (p.features ?? []).some((f) => !!f?.barrow);

/** Whether the graves of a province rot at the new turn: not in one that holds a barrow (R-337). */
export function doTheGravesOfAProvinceRot(p: AProvinceAsTheBarrowDeadReadIt): boolean {
  return !holdsABarrow(p);
}

/** The kinds a barrow's dead are drawn from: those its province recruits, garrisons and fleets left out. */
function theKindsOfItsDead(p: AProvinceAsTheBarrowDeadReadIt): string[] {
  const garrisons: readonly string[] = KC_UNIT_CLASS.garrison;
  const fleets: readonly string[] = KC_UNIT_CLASS.sea;
  return (p.armyTypes ?? []).filter((t) => !garrisons.includes(t) && !fleets.includes(t));
}

/** Tops up the graves of each barrow a realm of the barrow dead's creed holds and has found (`hasItsHolderFoundIt`:
 *  the caller's answer; an unfound barrow fills no grave, R-532), in place, drawing kinds from `dice`; returns each
 *  barrow that gained graves, in the provinces' order. */
export function theGravesOfTheBarrowsRefilled<TheProvince extends AProvinceAsTheBarrowDeadReadIt>(
  provinces: readonly (TheProvince | null | undefined)[],
  realms: readonly ({ readonly alignment?: string | null | undefined } | null | undefined)[],
  dice: () => number,
  hasItsHolderFoundIt: (theProvince: TheProvince & { readonly owner: number }) => boolean,
): ABarrowsGravesRefilled[] {
  const told: ABarrowsGravesRefilled[] = [];
  for (const p of provinces) {
    if (p?.owner == null || !holdsABarrow(p)) continue;
    if (!hasItsHolderFoundIt({ ...p, owner: p.owner })) continue;
    if (realms[p.owner]?.alignment !== THE_BARROW_DEAD.alignment) continue;
    const kinds = theKindsOfItsDead(p);
    if (kinds.length === 0) continue;
    const theCount = isTheRaceTheWildsOrOneOfItsSubRaces(p.race)
      ? THE_BARROW_DEAD.theNumbers.theGravesOfAWildBarrow.value
      : THE_BARROW_DEAD.theNumbers.theGravesOfAHumanoidBarrow.value;
    const graves = (p.battleGraves ??= []);
    let added = 0;
    while (graves.length < theCount) {
      const type = kinds[Math.floor(dice() * kinds.length)] ?? kinds[0] ?? '';
      graves.push({
        type,
        quality: THE_BARROW_DEAD.theQualityOfItsDead,
        race: (p.race ?? '') || THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS,
        unitName: armyUnitName(type) ?? type,
      });
      added++;
    }
    if (added > 0) told.push({ provinceId: p.id, realm: p.owner, theGravesAdded: added });
  }
  return told;
}
