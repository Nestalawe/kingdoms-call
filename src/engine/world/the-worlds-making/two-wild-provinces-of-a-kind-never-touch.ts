// Two wild provinces of a kind never touch (R-253): a new world's Creature provinces never border each other, nor its
// Monster provinces (a Creature beside a Monster may). The province pass (S3) places its wild country so; the stages
// that make a province wild later (the creed's neighbour, S9; the wild country near the two crowns, S10) ask, before
// they choose a cell, whether a province of the kind there would touch one of its own. One exception to the choosing:
// where every free cell beside a Druidic or an Evil home would, the home takes one all the same and the
// province it would touch is made a people's, so the two still never touch. The rule itself has none: the ring's one
// wild province that S10 turns for a crown with no other way to its wild country asks nothing here, for a province of
// that kind beside it would lie within two provinces of the home already, and S10 would have turned nothing.
import { KC_UNIT_CLASS } from '../../../content/kingdoms-call-data.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';

/** A kind of the wild country: Creature or Monster. */
export type AKindOfTheWild = 'creature' | 'monster';

/** A province as these checks read it: its terrain, owner, race and army pool. */
interface AProvinceTheChecksRead {
  readonly terrain: string;
  readonly owner: number | null;
  readonly race: string | null;
  readonly armyTypes: readonly string[];
}

// the units of each kind, looked up by a type that may be missing
const THE_CREATURES: readonly (string | undefined)[] = KC_UNIT_CLASS.creature;
const THE_MONSTERS: readonly (string | undefined)[] = KC_UNIT_CLASS.monster;

/** The kind of a neutral wild land province, read from its beast's class; a sea, an owned province or a people's: none. */
export function theKindOfAWildLandProvince(p: AProvinceTheChecksRead): AKindOfTheWild | null {
  if (p.terrain === 'sea' || p.owner != null || !isTheRaceTheWildsOrOneOfItsSubRaces(p.race)) return null;
  const beast = p.armyTypes[0];
  return THE_CREATURES.includes(beast) ? 'creature' : THE_MONSTERS.includes(beast) ? 'monster' : null;
}

/** Would a wild province of `kind` touch one of its own kind, among the provinces beside it given? */
export function wouldItTouchItsOwnKind(beside: readonly AProvinceTheChecksRead[], kind: AKindOfTheWild): boolean {
  return beside.some((q) => theKindOfAWildLandProvince(q) === kind);
}
