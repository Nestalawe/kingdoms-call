// The ride-out of a realm's host on the Defend order (B-09b, R-264): Shield of the Realm's reach ("movementCost: a
// realm's alignment lengthens a Defend's ride-out"), the provinces a host of a Good realm on Defend may ride out across
// to a province of its realm under attack. It reads its number from its row
// (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the runner
// (the-registry-of-alignment-abilities.ts) asks it of the realm whose alignment holds it. It draws no die.
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

type TheMovementStages = TheStagesOfEachHookPoint['movementCost'];

/** "movementCost: a realm's alignment lengthens a Defend's ride-out": Shield of the Realm's provinces. */
export const A_REALMS_ALIGNMENT_LENGTHENS_A_DEFENDS_RIDE_OUT = {
  'shield-of-the-realm': () => ALIGNMENT_ABILITIES['shield-of-the-realm'].theNumbers.theProvincesADefendRidesOut.value,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheMovementStages["a realm's alignment lengthens a Defend's ride-out"]>
>;
