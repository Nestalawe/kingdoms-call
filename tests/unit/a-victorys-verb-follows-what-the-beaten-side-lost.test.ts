// A victory's verb follows what the beaten side lost: "destroy" only when it lost a company. The engine still draws
// the verb's die where it always did (so every later die is the one it was), and the battle's head line records,
// once the beaten side's casualties are rolled, whether it lost a company; the words choose from the verbs that result
// bears. A beaten side that holds the field after all is never told routed, scattered or destroyed.
// - In play: a realm's garrison (realm 1's field) beaten by a host five times its size loses companies, and its head
//   line records so; a line's record matches the death lines it heads.
// - In words: each of the five verbs the die can draw, with the beaten side losing a company and losing none.
// Level 1 (unit): combatVsNPC called directly (tests/lib/a-battle-called-directly.ts) on a world the engine makes from
// KC_SEED, and the words on plain facts; no turn is played. Not lower: the record is set inside the battle, once its
// casualties are rolled. Not higher: a whole turn adds orders and dice the record doesn't need.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  aBattleAgainstTheProvince,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  aWorld,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  theTurnsContext,
} from '../lib/a-battle-called-directly.ts';
import { theWordsOfABattlesLine } from '../../src/views/prose/the-words-of-a-battles-lines.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

describe("a victory's verb follows what the beaten side lost", () => {
  test("a beaten garrison that loses companies: its battle's head line records it, and its words may say 'destroy'", () => {
    const G = aWorld(SEED);
    const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
    own(G, field, 1);
    const garrison = companies('Shieldwall Levies', 40, 'Green');
    field.neutralDefenders = garrison;
    field.garrisonArmies = garrison;
    const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
    if (!hero) throw new Error('realm 0 has no hero but its king');
    Object.assign(hero, {
      items: [],
      skills: {},
      hp: 40,
      maxHp: 40,
      armies: companies('Shieldwall Levies', 200, 'Elite'),
      encounterPlan: MELEE_AND_NO_DUEL(),
    });
    attackFrom(G, hero, from, field);
    const { narrative, won } = aBattleAgainstTheProvince(theTurnsContext(G), hero, field, null);
    expect(won).toBe(true);
    const heads = narrative.flatMap((line) => {
      const fact = line as unknown as Parameters<typeof theWordsOfABattlesLine>[0];
      return fact.kind === 'a battle is decided' && fact.whatBecomesOfTheProvince === 'the defenders are beaten'
        ? [fact.theBeatenLostACompany]
        : [];
    });
    expect(heads).toEqual([true]);
  });

  const theDefendersBeaten = (winVerbIndex: number, theBeatenLostACompany: boolean) =>
    theWordsOfABattlesLine({
      kind: 'a battle is decided',
      battle: "against a province's defenders",
      winnersRole: 'the attacker',
      whatBecomesOfTheProvince: 'the defenders are beaten',
      severity: 'clear',
      margRatio: 0.3,
      winVerbIndex,
      theBeatenLostACompany,
      attackersSide: { heroName: 'Sir Bren', leaderless: false },
      theDefenders: {
        kind: 'the defenders of a province with no guard to lead them',
        provName: 'Ashvale',
        capitalised: false,
      },
      provName: 'Ashvale',
    });
  test('"destroy" only when the beaten lost a company; the other verbs either way', () => {
    expect(theDefendersBeaten(4, true)).toContain("Sir Bren's forces destroy the defenders of Ashvale");
    expect(theDefendersBeaten(4, false)).toContain("Sir Bren's forces drive off the defenders of Ashvale");
    for (const i of [0, 1, 2, 3]) expect(theDefendersBeaten(i, false)).toBe(theDefendersBeaten(i, true));
  });
  test('a beaten host that holds the field is beaten, broken, overwhelmed, battered or outfought, never routed', () => {
    const held = (winVerbIndex: number) =>
      theWordsOfABattlesLine({
        kind: 'a battle is decided',
        battle: 'between two hosts',
        winnersRole: 'the attacker',
        whatBecomesOfTheProvince: "held by the defender's survivors",
        severity: 'narrow',
        winVerbIndex,
        theBeatenLostACompany: true,
        attackersSide: { heroName: 'Sir Bren', leaderless: false },
        defendersSide: { heroName: 'Lady Wren', leaderless: false },
        provName: 'Ashvale',
      });
    expect([0, 1, 2, 3, 4].map((i) => /Sir Bren's forces (\w+)/.exec(held(i))?.[1])).toEqual([
      'beat',
      'break',
      'overwhelm',
      'batter',
      'outfight',
    ]);
  });
});
