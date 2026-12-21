// ── THE MERCENARY BANDS SEEDED IN EVERY HUMANOID PROVINCE AT THE WORLD'S MAKING (batch E item 14, R-498, R-499) ──────
// Every humanoid province of a new world (land, of a people, not the wild's), but every realm's home, holds no band or
// one, by its shares (THE_MERCENARY_BANDS_SEEDED, the world's making's numbers): one die for the count, then one for
// the band's kind, drawn by lot from those the province recruits (garrisons and fleets left out: a band made on land
// is a land band), of the row's quality and the province's race, named as any company. Each band stands in its
// province for any realm to hire, and carries nothing a band made in play doesn't, so from turn 1 it retires and
// marches as any band (R-390). Its id is `merc_t0_<n>`, the turn-0 form of a turn's `merc_t<turn>_<n>`, counted from 1.
// The provinces are read in their order; the dice are handed in (the world's kcRng, in S17, after the graves).
import { THE_MERCENARY_BANDS_SEEDED } from '../../content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { KC_UNIT_CLASS } from '../../content/kingdoms-call-data.ts';
import { armyUnitName } from '../dice-and-army-names.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';

/** A band as the seeding makes it: any band's shape. */
export interface ABandAsTheSeedingMakesIt {
  type: string;
  quality: string;
  race: string;
  unitName: string;
  location: number;
  isSea: boolean;
  id: string;
}

/** A province as the seeding reads it: its id, its ground, its people and the kinds it recruits. */
export interface AProvinceAsTheBandsAreSeeded {
  readonly id: number;
  readonly terrain: string;
  readonly race?: string | null | undefined;
  readonly armyTypes?: readonly string[] | null | undefined;
}

/** How many bands a province holds on its die: under the share of none, none; else one. */
export function theBandsAProvinceIsGiven(theDie: number): number {
  const [none] = THE_MERCENARY_BANDS_SEEDED.theShareThatHoldNoneAndOne;
  return theDie < none ? 0 : 1;
}

/** The bands of every humanoid province but the homes, in the provinces' order, drawing from `dice`. */
export function theMercenaryBandsSeededInEveryHumanoidProvince(
  provinces: readonly (AProvinceAsTheBandsAreSeeded | null | undefined)[],
  theHomes: readonly number[],
  dice: () => number,
): ABandAsTheSeedingMakesIt[] {
  const garrisons: readonly string[] = KC_UNIT_CLASS.garrison;
  const fleets: readonly string[] = KC_UNIT_CLASS.sea;
  const bands: ABandAsTheSeedingMakesIt[] = [];
  for (const p of provinces) {
    if (!p || p.terrain === 'sea' || !p.race || isTheRaceTheWildsOrOneOfItsSubRaces(p.race)) continue;
    if (theHomes.includes(p.id)) continue;
    const kinds = (p.armyTypes ?? []).filter((t) => !garrisons.includes(t) && !fleets.includes(t));
    if (kinds.length === 0) continue;
    if (theBandsAProvinceIsGiven(dice()) === 0) continue;
    const type = kinds[Math.floor(dice() * kinds.length)] ?? kinds[0] ?? '';
    bands.push({
      type,
      quality: THE_MERCENARY_BANDS_SEEDED.theQualityOfTheBands,
      race: p.race,
      unitName: armyUnitName(type) ?? type,
      location: p.id,
      isSea: false,
      id: `merc_t0_${String(bands.length + 1)}`,
    });
  }
  return bands;
}
