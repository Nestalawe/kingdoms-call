// A victory's verb follows what the beaten side lost: "destroy" only when it lost a company. The engine still draws
// the verb's die where it always did (so every later die is the one it was), and the battle's head line records,
// once the beaten side's casualties are rolled, whether it lost a company; the words choose from the verbs that result
// bears. A beaten side that holds the field after all is never told routed, scattered or destroyed.
// - In play: a realm's garrison (realm 1's field) beaten by a host five times its size loses companies, and its head
//   line records so; a line's record matches the death lines it heads. Since the review of batch 5, also a battle
//   between two heroes' hosts the attacker wins and seizes the field, the beaten defender falling back (where to,
//   stood in): his host losing one company, its head line records it; losing none (the battle's fates stood in, the
//   beaten keeping every company), it records that none fell.
// - In words: each of the five verbs the die can draw, with the beaten side losing a company and losing none.
// Level 1 (unit): combatVsNPC called directly (tests/lib/a-battle-called-directly.ts) on a world the engine makes from
// KC_SEED, and the words on plain facts; no turn is played. Not lower: the record is set inside the battle, once its
// casualties are rolled. Not higher: a whole turn adds orders and dice the record doesn't need.
import '../lib/the-whole-engine.ts';
import { afterEach, describe, expect, test, vi } from 'vitest';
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
import { theWordsOfABattlesLine } from '../../src/views/prose/the-words-of-a-battles-lines.ts';
import * as fates from '../../src/engine/battle/fates.ts';
import * as retreats from '../../src/engine/units/sea-lift-stranding-and-retreats.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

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

  /** Realm 0's king, at the head of forty companies, attacks realm 1's and his four on a free plain; the defender is
   *  beaten and falls back to the ground beside it, losing `lost` of his companies in the battle's fates (the winner
   *  none). The record of each head line that says the field was seized. */
  const theSeizedFieldsRecords = (lost: number) => {
    const G = aWorld(SEED);
    const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
    G.relations['0-1'] = 'enemy';
    const [atk, def] = [0, 1].map((p) => G.characters.find((c) => c.alive && c.player === p && c.isKing));
    if (!atk || !def) throw new Error('no king in realm 0 or 1');
    atk['_attackedFrom'] = from.id;
    for (const [c, armies] of [
      [atk, companies('Shieldwall Levies', 40, 'Elite')],
      [def, companies('Shieldwall Levies', 4, 'Green')],
    ] as const) {
      place(G, c, field);
      Object.assign(c, { items: [], skills: {}, armies, encounterPlan: MELEE_AND_NO_DUEL() });
    }
    vi.spyOn(retreats, 'retreatOptions').mockReturnValue([from] as unknown as ReturnType<
      typeof retreats.retreatOptions
    >);
    vi.spyOn(fates, 'rollUnitFates').mockImplementation((force, o) => {
      const theFallen = o.won ? [] : (force ?? []).slice(0, lost);
      for (const a of theFallen) if (a) a._died = true;
      const n = (force ?? []).length;
      return { survived: n - theFallen.length, died: theFallen.length, promoted: 0, demoted: 0, disbanded: 0, held: 0 };
    });
    const { narrative } = aBattleBetweenHeroes(theTurnsContext(G), atk, def, field);
    return narrative.flatMap((line) => {
      const fact = line as unknown as Parameters<typeof theWordsOfABattlesLine>[0];
      return fact.kind === 'a battle is decided' && fact.whatBecomesOfTheProvince === 'seized'
        ? [fact.theBeatenLostACompany]
        : [];
    });
  };
  test('between two hosts, the field seized: the head line records whether the beaten defender lost a company', () => {
    expect(theSeizedFieldsRecords(1)).toEqual([true]);
    expect(theSeizedFieldsRecords(0)).toEqual([false]);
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
