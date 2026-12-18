// A summoned or bound company that dies leaves no grave and rises for no one (R-254): a summoned elemental, an Awakened
// Grove's Ents and a Wild Hunt's beasts return where they came from when they die.
//   • recordBattleGraves, the one writer of a battle's graves (every battle, the ships sunk before one, a garrison
//     overrun, a Blood Offering), leaves none for them, so Skeletal Armies, Death's Dominion, Raise Wraiths and Harvest
//     the Field, which raise only from graves, find none; a company of the turn of any other kind (a `_temporary` mark
//     on a Shieldwall Levies) and a recruited Forest Ents company still leave theirs;
//   • the Iron Throne of Skulls, which raises a won battle's slain foes directly, raises none of them;
//   • the battle's line says where each went: "The Fire Elemental is banished back to its plane.", "The Ents return to
//     the forest.", "They slip back into the wild." (rollUnitFates' death, and the words of a company cut down with no
//     escape, in the rout or not);
//   • the rule on plain values (whereACompanyThatLeavesNoGraveReturns) tells the three from their marks.
// Level 1 (unit): each is a function called on values made in the test, the dice fixed; a scenario would only add a
// battle's luck to reach the same calls, and a static check can't run them.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { recordBattleGraves } from '../../src/engine/graves.ts';
import { ironThroneRaise } from '../../src/engine/battle/blood-harvest-and-iron-throne.ts';
import { rollUnitFates } from '../../src/engine/battle/fates.ts';
import type { ArmyInABattle } from '../../src/engine/army-tables.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import type { TheFactOfOneOfABattlesSentences } from '../../src/engine/battle/the-facts-a-battles-lines-record.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';
import { whereACompanyThatLeavesNoGraveReturns } from '../../src/engine/rules-on-plain-values/a-company-that-leaves-no-grave-a-summoned-elemental-a-groves-ents-or-a-wild-hunts-beast.ts';

/** The companies, as each is made where it is summoned or bound (workElementalSummon, Awaken Grove, the Wild Hunt). */
const anElemental = (): ArmyInABattle => ({
  type: 'Fire Elemental',
  quality: 'Veteran',
  race: 'Elemental',
  unitName: 'the Living Conflagration',
  _temporary: true,
});
const aGrove = (): ArmyInABattle => ({
  type: 'Forest Ents',
  quality: 'Veteran',
  race: 'Forest Ent',
  unitName: 'an awakened Grove',
  _temporary: true,
});
const aWildHuntsBeast = (): ArmyInABattle => ({
  type: 'Great Bears',
  quality: 'Veteran',
  race: 'Primal',
  unitName: 'the Mossback Sleuth',
  _wildHuntUntilTurn: 3,
});
/** Companies that still leave graves: a levy, a recruited Forest Ents company, and a company marked for the turn that
 *  is neither summoned nor bound. */
const aLevy = (): ArmyInABattle => ({
  type: 'Shieldwall Levies',
  quality: 'Average',
  race: 'Human',
  unitName: 'the Fenwick Levy',
});
const recruitedEnts = (): ArmyInABattle => ({
  type: 'Forest Ents',
  quality: 'Average',
  race: 'Forest Ent',
  unitName: 'the Old Oaks',
});
const aBandOfTheTurn = (): ArmyInABattle => ({
  type: 'Shieldwall Levies',
  quality: 'Green',
  race: 'Human',
  unitName: 'the Hired Pikes',
  _temporary: true,
});

/** Runs `fn` with the dice fixed at `value`. */
function withDice<T>(value: number, fn: () => T): T {
  const was = kcRng.use(() => value);
  try {
    return fn();
  } finally {
    kcRng.use(was);
  }
}

describe('a battle leaves no grave for a summoned or bound company', () => {
  test('the graves hold the levy, the recruited Ents and the band of the turn, never the three that return', () => {
    const prov: { terrain: string; battleGraves?: ArmyInABattle[] } = { terrain: 'forest' };
    const fallen = [anElemental(), aGrove(), aWildHuntsBeast(), aLevy(), recruitedEnts(), aBandOfTheTurn()];
    recordBattleGraves({ G: { players: [] }, _elvenEscapeQueue: [] }, prov, fallen, null);
    expect((prov.battleGraves ?? []).map((g) => g.unitName)).toEqual([
      'the Fenwick Levy',
      'the Old Oaks',
      'the Hired Pikes',
    ]);
  });

  test('the Iron Throne raises the levy and the recruited Ents, never the three that return', () => {
    const G: Record<string, unknown> = {
      turn: 2,
      players: [{ name: 'Varn', alignment: 'Evil', gold: 0, discoveries: [{ id: 'gd' }] }],
      characters: [],
    };
    const narrative: NarrativeLine[] = [];
    withDice(0, () => {
      ironThroneRaise(
        { G } as never,
        { player: 0, id: 4 },
        [anElemental(), aGrove(), aWildHuntsBeast(), aLevy(), recruitedEnts()],
        narrative,
        { areSaid: false },
      );
    });
    const rises = G['_pendingRises'] as { unit: { unitName: string } }[];
    expect(rises.map((r) => r.unit.unitName)).toEqual(['the Fenwick Levy (Skeletal)', 'the Old Oaks (Skeletal)']);
  });
});

describe("the battle's line says where each went", () => {
  /** Each company's death line, every die below the death chance. */
  const deathLines = (won: boolean): string[] => {
    const lines: string[] = [];
    const force = [anElemental(), aGrove(), aWildHuntsBeast(), aLevy()];
    const o = { owner: null, say: (l: TheFactOfOneOfABattlesSentences) => lines.push(theWordsOf(l)), rng: () => 0 };
    rollUnitFates(
      force,
      won
        ? { ...o, won: true, dieAt: () => 1, promoteTo: () => 0 }
        : { ...o, won: false, dieAt: () => 1, promoteTo: () => 0, demoteAt: () => 0, inTheRout: true },
    );
    return lines;
  };

  test('in the fighting', () => {
    expect(deathLines(true)).toEqual([
      '— the Living Conflagration (Fire Elemental, Veteran) were destroyed in the fighting. The Fire Elemental is banished back to its plane.',
      '— an awakened Grove (Forest Ents, Veteran) were destroyed in the fighting. The Ents return to the forest.',
      '— the Mossback Sleuth (Great Bears, Veteran) were destroyed in the fighting. They slip back into the wild.',
      '— the Fenwick Levy (Shieldwall Levies, Average) were destroyed in the fighting.',
    ]);
  });

  test('in the rout', () => {
    expect(deathLines(false)[0]).toBe(
      '— the Living Conflagration (Fire Elemental, Veteran) were annihilated in the rout! The Fire Elemental is banished back to its plane.',
    );
  });

  test('cut down with no escape, in the rout or not', () => {
    const theUnit = {
      kind: 'a unit named by its name or type alone',
      owner: null,
      unitName: 'an awakened Grove',
      type: 'Forest Ents',
      quality: 'Veteran',
    } as const;
    expect(
      theWordsOf({
        kind: "a unit's fate in the battle",
        itsSideWon: false,
        fate: 'is cut down with no escape',
        inTheRout: true,
        theUnit,
        itsBonesCrumble: false,
        itReturnsWhenceItCame: 'the forest',
      }),
    ).toBe('— an awakened Grove are cut down in the rout — no escape! The Ents return to the forest.');
    expect(
      theWordsOf({
        kind: "a unit's fate in the battle",
        itsSideWon: false,
        fate: 'is cut down with no escape',
        inTheRout: false,
        theUnit,
        itReturnsWhenceItCame: 'the forest',
      }),
    ).toBe('— an awakened Grove are cut down with no escape! The Ents return to the forest.');
  });
});

describe('the rule on plain values', () => {
  test('tells the three from their marks, and no other company', () => {
    expect(
      [anElemental(), aGrove(), aWildHuntsBeast(), aLevy(), recruitedEnts(), aBandOfTheTurn()].map(
        whereACompanyThatLeavesNoGraveReturns,
      ),
    ).toEqual(['its plane', 'the forest', 'the wild', null, null, null]);
  });
});
