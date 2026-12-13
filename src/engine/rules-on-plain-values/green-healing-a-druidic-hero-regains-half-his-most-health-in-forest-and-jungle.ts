// ── GREEN HEALING: A DRUIDIC HERO REGAINS HALF HIS MOST HEALTH IN FOREST AND JUNGLE (B-09i item 9, R-360) ─────────────
// At the turn's end, each living hero of a realm of the row's alignment who stands in a forest or jungle province
// regains the row's share of his most health, rounded up, never past full. It adds to any other healing that turn (a
// Rest, Mass Healing, a vow). Read from its row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts);
// the turn's step after the phases asks it. It draws no die. The engine's rules of a hero, an army, an item, a level or a
// number, never the world, live in this folder: its files import only src/content and each other, so the player portal
// can share them (P1-11a).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** The HP Green healing gives a hero at the turn's end (0: none), never past his most. */
export function theHpGreenHealingGivesAHero(
  hisRealmsAlignment: string | null | undefined,
  theTerrainHeStandsIn: string | null | undefined,
  hisHp: number,
  hisMostHp: number,
): number {
  const theRow = ALIGNMENT_ABILITIES['green-healing'];
  if (hisRealmsAlignment !== theRow.alignment) return 0;
  if (theTerrainHeStandsIn !== 'forest' && theTerrainHeStandsIn !== 'jungle') return 0;
  const theHeal = Math.ceil(hisMostHp * theRow.theNumbers.theShareOfHisMostHpItHeals.value);
  return Math.max(0, Math.min(hisMostHp, hisHp + theHeal) - hisHp);
}
