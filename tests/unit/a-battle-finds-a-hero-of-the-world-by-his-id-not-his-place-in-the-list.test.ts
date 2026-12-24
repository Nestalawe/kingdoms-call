// A battle finds a hero of the world by his id, not by his place in the world's list of heroes (KD-045). Phantasmal
// Armies' bonus lasts until the end of the next battle its hero fights, and both battles clear it on the world's own
// record of him as well as on the battle's copy; they found that record at the place in the list his id names, which
// is his own only while every id is its place. This stages realm 0's king attacking a free plain (against its
// defenders, then against realm 1's king), and swaps the king's place in the list with another hero's, who carries
// the bonus too and fights in no battle: the other hero keeps it, and the king's is cleared.
// Level 1 (unit): combatVsNPC and combatVsChar called directly (tests/lib/a-battle-called-directly.ts) on a world the
// engine makes from KC_SEED, the dice a seeded stream's. Not lower: the bonus is cleared inside the battle, on the
// world's heroes. No game reaches it: in every game each hero's id is his place in the list.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  aWorld,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
} from '../lib/a-battle-called-directly.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

/** Realm 0's king, with Phantasmal Armies' bonus, attacks a free plain (its defenders, or realm 1's king on it), his
 *  place in the list swapped with another hero's, who carries the bonus too and stands elsewhere. Whose bonus is left. */
function theBonusLeftAfter(battle: 'against the defenders' | 'between two hosts') {
  const G = aWorld(SEED);
  G.relations = { '0-1': 'enemy' };
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, battle === 'against the defenders' ? null : 1);
  const king = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const foe = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  const other = G.characters.find(
    (c) => c.alive && c !== king && c !== foe && c.location !== field.id && c.location !== from.id,
  );
  if (!king || !foe || !other) throw new Error('the world has no king in realm 0 or 1, or no other hero');
  for (const c of [king, foe]) Object.assign(c, { items: [], skills: {}, encounterPlan: MELEE_AND_NO_DUEL() });
  king.armies = companies('Shieldwall Levies', 3, 'Average');
  attackFrom(G, king, from, field);
  king['_phantasmalBonus'] = 2;
  other['_phantasmalBonus'] = 2;
  // the king at the other hero's place, and the other at the king's: each id is no longer its place
  const [kingsPlace, othersPlace] = [G.characters.indexOf(king), G.characters.indexOf(other)];
  G.characters[kingsPlace] = other;
  G.characters[othersPlace] = king;
  const was = kcRng.use(kcRngStream(7));
  try {
    if (battle === 'between two hosts') {
      foe.armies = companies('Shieldwall Levies', 3, 'Average');
      place(G, foe, field);
      aBattleBetweenHeroes(theTurnsContext(G, 1), king, foe, field);
    } else {
      field.garrisonArmies = companies('Shieldwall Levies', 3, 'Average');
      field.neutralDefenders = field.garrisonArmies;
      aBattleAgainstTheProvince(theTurnsContext(G, 1), king, field, null);
    }
  } finally {
    kcRng.use(was);
  }
  return { theKing: king['_phantasmalBonus'] ?? null, theOther: other['_phantasmalBonus'] ?? null };
}

describe("Phantasmal Armies' bonus, cleared at the battle's end", () => {
  test.each(['against the defenders', 'between two hosts'] as const)(
    'in a battle %s: the king who fought loses it, the hero at the place his id names keeps it',
    (battle) => {
      expect(theBonusLeftAfter(battle)).toEqual({ theKing: null, theOther: 2 });
    },
  );
});
