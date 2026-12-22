// A hero who dies under an enemy's Charm is buried as his own realm's (B-09d item 10): the grave `recordHeroGrave` writes for
// a Pagan realm's hero, charmed that turn by a Divine realm's caster (his command seized for the rest of the turn: the
// Charm's `_charmTempControl`, his own realm in `_charmOriginalPlayer`), names the Pagan realm and leaves the Divine
// charmer out of the realms he served, so the Divine grace the next turn reads in his grave's realm (its row:
// `theReturnARealmsAlignmentGivesItsFallen`) gives him no return. Staged from a new world of the matrix's game
// scripted-05, made on its own seed: its realm 1's first hero.
// Level 1 (unit): the grave is written by one function on plain values, and the grace read by another; a whole turn
// would need a Charm that lands and a death in the same turn, which no seed promises. Red on its base: the grave named
// the charmer's realm, and served him.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { recordHeroGrave } from '../../src/engine/graves.ts';
import { theReturnARealmsAlignmentGivesItsFallen } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import { RealmIndexSchema } from '../../src/schemas/ids-of-provinces-heroes-and-realms.ts';
import { CharacterSchema, type Character, type Grave } from '../../src/schemas/saved-game-state.ts';
import { MAP_SIZES } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { GAME, SETUPS } from '../lib/matrix-game.ts';

const copyOf = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** Realm 1's first hero, who is not its king, of a new world. */
function aHeroOfRealmOne(): Character {
  kcRng.seed(GAME.seed);
  const g = generateNewGame(
    copyOf(SETUPS) as Parameters<typeof generateNewGame>[0],
    copyOf(MAP_SIZES[GAME.realms]) as Parameters<typeof generateNewGame>[1],
    0,
    { seaPct: GAME.seaPct },
  );
  return CharacterSchema.parse(g.characters.find((c) => c.player === 1 && !c.isKing));
}

test("a Pagan hero who dies under a Divine realm's Charm is buried as the Pagan realm's, and the Divine grace never raises him", () => {
  const theAlignments = ['Divine', 'Pagan'];
  const hero = aHeroOfRealmOne();
  delete hero._servedRealms;
  // the Charm seized his command for the rest of the turn: he serves realm 0 until the season turns
  hero.player = RealmIndexSchema.parse(0);
  hero._charmOriginalPlayer = RealmIndexSchema.parse(1);
  hero._charmTempControl = true;
  const G: { heroGraveyard: Grave[]; turn: number } = { heroGraveyard: [], turn: 3 };
  recordHeroGrave({ G }, hero);
  const grave = G.heroGraveyard[0];
  if (!grave) throw new Error('recordHeroGrave wrote no grave');
  expect({
    realm: grave.player,
    served: grave.served,
    raised: theReturnARealmsAlignmentGivesItsFallen(theAlignments[grave.player ?? -1]) !== null,
  }).toEqual({ realm: 1, served: [1], raised: false });
});
