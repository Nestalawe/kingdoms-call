// ── THE GRAVES SEEDED IN EVERY HUMANOID PROVINCE AT THE WORLD'S MAKING (B-09h item 10, R-350) ──────────────────────────
// Every humanoid province of a new world (land, of a people, not the wild's; capitals too) holds none, one or two
// graves, by its shares (THE_GRAVES_SEEDED, the world's making's numbers): one die for the count, then one a grave for
// its kind, drawn by lot from those the province recruits (garrisons and fleets left out, as a barrow's dead), of the
// row's quality and the province's race, named as a battle's dead are. Every world, with an Undead realm or none; they
// rot as any grave. The dice are handed in (the world's kcRng, in S17).
import { THE_GRAVES_SEEDED } from '../../content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { KC_UNIT_CLASS } from '../../content/kingdoms-call-data.ts';
import { armyUnitName } from '../dice-and-army-names.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';

/** A grave as the seeding lays it: a battle's dead's shape. */
export interface AGraveAsTheSeedingLaysIt {
  type: string;
  quality: string;
  race: string;
  unitName: string;
}

/** A province as the seeding reads it: its ground, its people and the kinds it recruits. */
export interface AProvinceAsTheGravesAreSeeded {
  readonly terrain: string;
  readonly race?: string | null | undefined;
  readonly armyTypes?: readonly string[] | null | undefined;
  battleGraves?: AGraveAsTheSeedingLaysIt[] | undefined;
}

/** How many graves a province holds on its die: under the share of none, none; under the shares of none and one, one;
 *  else two. */
export function theGravesAProvinceIsGiven(theDie: number): number {
  const [none, one] = THE_GRAVES_SEEDED.theShareThatHoldNoneOneAndTwo;
  return theDie < none ? 0 : theDie < none + one ? 1 : 2;
}

/** Seeds the graves of every humanoid province, in place, in the provinces' order, drawing from `dice`; returns how
 *  many it laid. */
export function theGravesSeededInEveryHumanoidProvince(
  provinces: readonly (AProvinceAsTheGravesAreSeeded | null | undefined)[],
  dice: () => number,
): number {
  const garrisons: readonly string[] = KC_UNIT_CLASS.garrison;
  const fleets: readonly string[] = KC_UNIT_CLASS.sea;
  let laid = 0;
  for (const p of provinces) {
    if (!p || p.terrain === 'sea' || !p.race || isTheRaceTheWildsOrOneOfItsSubRaces(p.race)) continue;
    const kinds = (p.armyTypes ?? []).filter((t) => !garrisons.includes(t) && !fleets.includes(t));
    if (kinds.length === 0) continue;
    const theCount = theGravesAProvinceIsGiven(dice());
    for (let i = 0; i < theCount; i++) {
      const type = kinds[Math.floor(dice() * kinds.length)] ?? kinds[0] ?? '';
      (p.battleGraves ??= []).push({
        type,
        quality: THE_GRAVES_SEEDED.theQualityOfTheirDead,
        race: p.race,
        unitName: armyUnitName(type) ?? type,
      });
      laid++;
    }
  }
  return laid;
}
