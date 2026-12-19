// A skeletal company that dies in battle ends in one sentence, the rulebook's: "Their bones crumble to dust." (R-454),
// whichever side it fought on: a hero's host's, cut down or destroyed, and a province's defenders', which wrote no
// sentence at all before. On a free field realm 1 holds with a garrison of skeletal companies alone, realm 0's hero
// attacks with a host five times greater: the garrison is beaten and its companies die (forty of them roll: the odds
// that none dies are negligible). (A garrison that holds loses a company too rarely to stage without luck; its line
// is the same fact with the same flag.)
// Each company's death line is read from its fact and its words.
// Level 1 (unit): combatVsNPC called directly (tests/lib/a-battle-called-directly.ts) on a world the engine makes from
// KC_SEED; no turn is played. Not lower: the flag is set where the defenders' death roll is narrated, inside the battle.
// Not higher: a whole turn adds orders and dice, and no bot order stages a skeletal garrison alone.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  aBattleAgainstTheProvince,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  aWorld,
  type Company,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  theTurnsContext,
} from '../lib/a-battle-called-directly.ts';
import { theWordsOfABattlesLine } from '../../src/views/prose/the-words-of-a-battles-lines.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0's hero, leading `attackers`, attacks a field realm 1 (Undead) holds with a garrison of skeletal companies
 *  alone; the death lines of the garrison's companies, each as its fact and its words. */
function theGarrisonsDeathLines(garrison: Company[], attackers: Company[]) {
  const G = aWorld(SEED);
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, 1);
  const realm = G.players[1];
  if (!realm) throw new Error('no realm 1');
  realm.alignment = 'Undead';
  const skeletal = garrison.map((a) => ({ ...a, _isSkeletal: true }));
  field.neutralDefenders = skeletal;
  field.garrisonArmies = skeletal;
  const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  if (!hero) throw new Error('realm 0 has no hero but its king');
  Object.assign(hero, {
    items: [],
    skills: {},
    hp: 40,
    maxHp: 40,
    armies: attackers,
    encounterPlan: MELEE_AND_NO_DUEL(),
  });
  attackFrom(G, hero, from, field);
  const { narrative, won } = aBattleAgainstTheProvince(theTurnsContext(G), hero, field, null);
  const names = new Set(skeletal.map((a) => a.unitName));
  const deaths = narrative.flatMap((line) => {
    const fact = line as unknown as Parameters<typeof theWordsOfABattlesLine>[0];
    return fact.kind === "a unit's fate in the battle" &&
      fact.fate === 'dies' &&
      names.has(fact.theUnit.unitName) &&
      fact.theUnit.owner !== null &&
      'kind' in fact.theUnit.owner
      ? [{ itsBonesCrumble: fact.itsBonesCrumble, words: theWordsOfABattlesLine(fact) }]
      : [];
  });
  return { won, deaths };
}

describe("a skeletal company's end in battle", () => {
  test('a beaten skeletal garrison: each company that dies, its bones crumble to dust', () => {
    const { won, deaths } = theGarrisonsDeathLines(
      companies('Shieldwall Levies', 40, 'Green'),
      companies('Shieldwall Levies', 200, 'Elite'),
    );
    expect(won).toBe(true);
    expect(deaths.length).toBeGreaterThan(0);
    for (const d of deaths) {
      expect(d.itsBonesCrumble).toBe(true);
      expect(d.words).toMatch(/ Their bones crumble to dust\.$/);
    }
  });
  test('the words: one sentence, as the rulebook says, never "gone forever"', () => {
    expect(
      theWordsOfABattlesLine({
        kind: "a unit's fate in the battle",
        itsSideWon: false,
        fate: 'dies',
        theUnit: {
          kind: 'a unit named with its quality',
          owner: { heroName: 'Morwen', leaderless: false },
          unitName: 'Bone Company',
          type: 'Shieldwall Levies',
          quality: 'Average',
        },
        whomItFaced: null,
        inTheRout: false,
        itsBonesCrumble: true,
      }),
    ).toBe(
      "— Morwen's Bone Company (Shieldwall Levies, Average) were destroyed in the rout! Their bones crumble to dust.",
    );
  });
});
