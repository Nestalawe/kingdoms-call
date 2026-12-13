// ── LICHDOM: AN UNDEAD KING WHO FALLS RISES AT THE NEAREST BARROW HIS REALM HOLDS (B-09h item 7, R-342, R-343) ────────
// A king of a realm of the row's alignment who falls is not succeeded while he waits: at the start of the next turn he
// rises at the barrow his realm holds nearest where he fell (a tie: the first in the world's order), at the row's share
// of his most health, without companies or items, still king; if his realm holds no barrow then, the heir is crowned.
// Read from its row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the hero's death and both
// parts of the new turn ask it. It draws no die. The engine's rules of a hero, an army, an item, a level or a number,
// never the world, live in this folder: its files import only src/content and each other, so the player portal can
// share them (P1-11a).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

const theRow = () => ALIGNMENT_ABILITIES.lichdom;

/** Whether a fallen king of a realm of this alignment waits to rise at a barrow: it is the row's. */
export const doesAKingOfThisAlignmentRiseByLichdom = (theAlignment: unknown): boolean =>
  theAlignment === theRow().alignment;

/** The rise the row gives: the turns after the one he fell in, at whose start he rises, and his share of health. */
export const theRiseLichdomGives = (): { theTurnsUntilTheRise: number; theShareOfHealth: number } => ({
  theTurnsUntilTheRise: theRow().theNumbers.theTurnsUntilTheRise.value,
  theShareOfHealth: theRow().theNumbers.theShareOfHealthHeRisesWith.value,
});

/** The health he rises with: the row's share of his most, rounded down, never below 1. */
export const theHealthALichRisesWith = (theMostHealth: number): number =>
  Math.max(1, Math.floor(theMostHealth * theRiseLichdomGives().theShareOfHealth));

/** The barrow he rises at (R-342): of the barrows his realm holds, the nearest where he fell by the distance given; a
 *  tie goes to the first in the world's order (the lowest id); none held, none. */
export function theBarrowAKingRisesAt<TheProvince extends { readonly id: number }>(
  theBarrowsHeld: readonly TheProvince[],
  theDistanceTo: (p: TheProvince) => number,
): TheProvince | null {
  let best: TheProvince | null = null;
  let bestDistance = Infinity;
  for (const p of [...theBarrowsHeld].sort((a, b) => a.id - b.id)) {
    const d = theDistanceTo(p);
    if (d < bestDistance) {
      best = p;
      bestDistance = d;
    }
  }
  return best;
}
