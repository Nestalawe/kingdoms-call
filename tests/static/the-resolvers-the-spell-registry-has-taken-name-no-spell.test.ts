// The resolvers the spells' registry has taken name no spell: each function
// the registry's rows have taken holds no string naming a spell (a key of SPELL_DEFS_P) or its `fn`
// (`'white_resurrect'`), whatever the code does with it (compared, switched on, passed to a helper, held in a list, or
// in a function nested inside). Its effects find a spell's row by the name the battle or the order holds, in
// src/engine/rules/. Each row of the family adds the functions it takes. With them, the ratchet's count of the engine's
// checks of a spell outside the registry (tools/the-ratchet/ratchet.ts's spellChecksInEngine, by its helper spellChecksByFunction:
// a string of the vocabulary compared, switched on, or passed to has, includes, indexOf or get), so that count only
// falls: the helper counts each such check planted, and none in src/engine/rules/ or a page's code.
//
// Red on each row's base by design (applyPreBattleMagic held 8 checks, combatVsNPC 16 and battleSpellUseful 6; the two
// functions that take pcCastCombatSpell's 7 cases of the spells that harm weren't there; pcCastCombatSpell held its
// other 5 cases, pcAct its check of Invisibility, and writeTheLineOfACombatSpell wasn't there; blessWardNegates named
// none, and resolveCastSpellOrder held its 30 spells' branches and a fizzled Charm's check: 31), as the unit-name and
// item-effect tests are: the one exception to refactor-only's rule that new tests pass before and after.
// Level 0 (static): the files' syntax trees and the content's spells as written; nothing runs.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { expect, test } from 'vitest';
import { ROOT } from '../../tools/building-the-site/build.ts';
import {
  compare,
  readBaseline,
  SPELL_VOCABULARY,
  spellChecksByFunction,
  spellChecksInEngine,
  theCodeFiles,
} from '../../tools/the-ratchet/ratchet.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

/** Each planted case counts over every file of src/ twice: the tree as it is, then with the plant. */
const EACH_COUNTS_THE_TREE_TWICE = timeLimitForTheWork({ everyFileReads: 2 });

/** Each function the spells' registry has taken, by its file, from the row that took it. */
const TAKEN: readonly (readonly [file: string, fn: string, row: string])[] = [
  [
    'src/engine/battle/the-battle-between-heroes/h3-both-sides-pre-battle-magic-and-army-spells.ts',
    'applyPreBattleMagic',
    'P1-19u, battle magic between heroes',
  ],
  [
    'src/engine/battle/battles-against-province-defenders.ts',
    'combatVsNPC',
    "P1-19u, battle magic against the guards and the guards' commander's",
  ],
  [
    'src/engine/battle/the-battle-against-the-defenders/n0-to-n2-the-set-up-the-duel-and-the-sides-to-the-home-ground.ts',
    'theSetUpTheDuelAndTheSidesOfTheBattleAgainstTheDefenders',
    "P1-19u, battle magic against the guards and the guards' commander's (B-06az: combatVsNPC's set-up, duel and sides, moved)",
  ],
  [
    'src/engine/battle/the-battle-against-the-defenders/n3-to-n4-the-attackers-pre-battle-magic-army-spells-archery-flak-and-breach.ts',
    'theAttackersPreBattlePhasesInTheBattleAgainstTheDefenders',
    "P1-19u, battle magic against the guards and the guards' commander's (B-06ba: combatVsNPC's attacker's pre-battle phases, moved)",
  ],
  [
    'src/engine/battle/the-battle-against-the-defenders/n5-to-n7-the-defenders-pre-battle-magic-archery-and-army-spells.ts',
    'theDefendersPreBattlePhasesInTheBattleAgainstTheDefenders',
    "P1-19u, battle magic against the guards and the guards' commander's (B-06bb: combatVsNPC's defenders' pre-battle phases, moved)",
  ],
  [
    'src/engine/battle/the-battle-against-the-defenders/n8-to-n10-the-grounds-notes-the-lines-fortune-and-the-result.ts',
    'theGroundsNotesTheLinesTheFortuneAndTheResultOfTheBattleAgainstTheDefenders',
    "P1-19u, battle magic against the guards and the guards' commander's (B-06bc: combatVsNPC's lines, fortune and result, moved)",
  ],
  [
    'src/engine/battle/the-battle-against-the-defenders/n11-to-n13-the-casualties-the-rout-and-the-end.ts',
    'theCasualtiesTheRoutAndTheEndOfTheBattleAgainstTheDefenders',
    "P1-19u, battle magic against the guards and the guards' commander's (B-06bd: combatVsNPC's casualties, rout and end, moved)",
  ],
  [
    'src/engine/battle/the-battle-between-heroes/h3-both-sides-pre-battle-magic-and-army-spells.ts',
    'bothSidesPreBattleMagicAndArmySpellsInTheBattleBetweenHeroes',
    "P1-19u, battle magic between heroes (B-06bg: combatVsChar's magic and army spells, moved)",
  ],
  [
    'src/engine/battle/the-battle-between-heroes/h4-both-sides-archery-flak-and-breach.ts',
    'bothSidesArcheryFlakAndBreachInTheBattleBetweenHeroes',
    "P1-19u, battle magic between heroes (B-06bh: combatVsChar's archery, Flak and Breach, moved)",
  ],
  [
    'src/engine/battle/the-battle-between-heroes/h5-to-h7-sanctuary-the-mastery-orders-the-lines-fortune-and-the-result.ts',
    'sanctuaryTheMasteryOrdersTheLinesTheFortuneAndTheResultOfTheBattleBetweenHeroes',
    "P1-19u, battle magic between heroes (B-06bi: combatVsChar's Sanctuary, mastery orders, lines, fortune and result, moved)",
  ],
  [
    'src/engine/battle/the-battle-between-heroes/h8-to-h10-the-casualties-the-rout-and-the-end.ts',
    'theCasualtiesTheRoutAndTheEndOfTheBattleBetweenHeroes',
    "P1-19u, battle magic between heroes (B-06bj: combatVsChar's casualties, rout and end, moved)",
  ],
  [
    'src/engine/magic/pre-battle-spell-choice.ts',
    'battleSpellUseful',
    'P1-19u, a battle spell has something to strike',
  ],
  [
    'src/engine/personal-combat/combat-spells-and-guardian-abilities.ts',
    'applyTheStepsOfACombatSpell',
    'P1-19w, the steps of the combat spells that harm; P1-19x, the others',
  ],
  [
    'src/engine/personal-combat/combat-spells-and-guardian-abilities.ts',
    'writeTheLineOfACombatSpellsHit',
    "P1-19w, a combat spell's hit's line",
  ],
  [
    'src/engine/personal-combat/combat-spells-and-guardian-abilities.ts',
    'pcCastCombatSpell',
    'P1-19x, a combat spell takes hold (its switch gone)',
  ],
  [
    'src/engine/personal-combat/combat-spells-and-guardian-abilities.ts',
    'writeTheLineOfACombatSpell',
    "P1-19x, the other combat spells' lines",
  ],
  [
    'src/engine/personal-combat/tactics-combat-items-and-actions.ts',
    'pcAct',
    "P1-19x, a fighter's spell adds to his steal",
  ],
  [
    'src/engine/personal-combat/resolve-personal-combat.ts',
    'resolvePersonalCombat',
    'P1-19x, a mirror image is disbelieved',
  ],
  ['src/engine/magic/plague-and-bless-ward.ts', 'blessWardNegates', 'P1-19y, a Bless ward may turn it aside'],
  [
    'src/engine/orders/cast-spell-order-white-psychic-illusory-elemental-and-necromancy-spells.ts',
    'resolveCastSpellOrder',
    "P1-19z, the order's spells by slug (its chain and a fizzled Charm's check gone)",
  ],
];

/** A function's or a method's declaration, or a variable's arrow or function, and its name (as the ratchet's helper
 *  finds a function). */
function aFunctionsName(node: ts.Node): string | null {
  if ((ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node)) && node.name) return node.name.getText();
  return ts.isVariableDeclaration(node) &&
    ts.isIdentifier(node.name) &&
    node.initializer !== undefined &&
    (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))
    ? node.name.text
    : null;
}

/** In the function named: every string naming a spell or its `fn`, in the order written (a function nested inside
 *  counts); null if the file doesn't declare the function. */
function everySpellWordIn(file: string, text: string, fn: string): string[] | null {
  let found: string[] | null = null;
  const collect = (node: ts.Node, into: string[]): void => {
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && SPELL_VOCABULARY.has(node.text))
      into.push(node.text);
    ts.forEachChild(node, (child) => {
      collect(child, into);
    });
  };
  const visit = (node: ts.Node): void => {
    if (aFunctionsName(node) === fn) {
      found ??= [];
      collect(node, found);
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true));
  return found;
}

test.for(TAKEN)('%s: %s names no spell (%s)', ([file, fn]) => {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const counts = spellChecksByFunction(file, text);
  expect(counts.has(fn), `${file} declares ${fn}`).toBe(true);
  expect(counts.get(fn), `${fn}'s checks of a spell (the ratchet's helper)`).toBe(0);
  expect(everySpellWordIn(file, text, fn), `every string in ${fn} naming a spell or its fn`).toEqual([]);
});

test("the vocabulary holds every spell's name and fn, and no school or other word", () => {
  for (const word of ['Fireball', 'Holy Symbol', 'Bless Province', 'elemental_fireball', 'white_resurrect'])
    expect(SPELL_VOCABULARY.has(word), word).toBe(true);
  for (const word of ['fireball', 'elemental', 'white', 'Breath of Fire', 'battle'])
    expect(SPELL_VOCABULARY.has(word), word).toBe(false);
});

// The helper finds what it counts: each kind of check planted in one function (an arrow with no name inside it counts
// for it, a named one for itself), and none of the strings that aren't a check or aren't in the vocabulary.
test("the ratchet's helper counts each check of a spell by its name or fn, and nothing else", () => {
  const planted = `
    export function planted(sp, set, list, map) {
      if (sp === 'Fireball' || 'Curse' !== sp || sp == 'Lightning Bolt' || sp != 'elemental_fireball') return 1;
      switch (sp) { case 'Holy Symbol': return 2; case 'white_resurrect': return 3; }
      const x = set.has('Spiritwrack') + list.includes('Charm') + list.indexOf('Flood') + map.get('Plague');
      const y = has('Invisibility') + includes('Oratory');
      const inside = [sp].some((s) => s === 'Earthquake'), nested = () => sp === 'Resurrect';
      const notChecks = ['Psychic Blast', 'Curse'], label = 'Fireball', other = helper('Control Undead');
      const notAWord = sp === 'fireball' || sp === 'elemental' || other || label || notChecks || set.add('Veil');
      return x + y + inside + nested() + notAWord;
    }
    const nestedNamed = function named() { return sp === 'Dominate'; };`;
  expect(Object.fromEntries(spellChecksByFunction('planted.ts', planted))).toEqual({
    planted: 13,
    nested: 1,
    nestedNamed: 1,
  });
});

test('every string naming a spell or its fn in a function is found, a nested one too', () => {
  const planted = `
    const before = 'Fireball';
    export function planted(sp) {
      const a = helper('Holy Symbol') + [\`Curse\`].length + (sp === 'white_spiritwrack');
      const inside = () => 'Spiritwrack', notAWord = sp === 'fireball' || 'elemental';
      return a + inside() + notAWord;
    }
    const after = 'Lightning Bolt';`;
  expect(everySpellWordIn('planted.ts', planted, 'planted')).toEqual([
    'Holy Symbol',
    'Curse',
    'white_spiritwrack',
    'Spiritwrack',
  ]);
  expect(everySpellWordIn('planted.ts', planted, 'absent')).toBeNull();
});

// A check planted in a file of src/engine/ raises spellChecksInEngine by one, and the ratchet fails on it; one in
// src/engine/rules/ (the registries' effects, which find a spell's effect by its row) or in a page's code isn't counted.
test.for([
  ['src/engine/battle/x.ts', 1],
  ['src/engine/rules/x.ts', 0],
  ['src/ui/gm/x.ts', 0],
] as const)(
  'a spell check planted in %s raises spellChecksInEngine by %i',
  EACH_COUNTS_THE_TREE_TWICE,
  ([file, rise]) => {
    const files = theCodeFiles();
    const asTheyAre = { ...readBaseline(), spellChecksInEngine: spellChecksInEngine(files) };
    expect(asTheyAre.spellChecksInEngine).toBe(readBaseline()['spellChecksInEngine']);
    const planted = {
      ...asTheyAre,
      spellChecksInEngine: spellChecksInEngine([
        ...files,
        [file, "export const planted = (spell: string): boolean => spell === 'Fireball';\n"],
      ]),
    };
    expect(planted.spellChecksInEngine).toBe(asTheyAre.spellChecksInEngine + rise);
    const { rose } = compare(asTheyAre, planted);
    expect(rose).toHaveLength(rise);
    expect(rose.filter((r) => /^spellChecksInEngine rose from \d+ to \d+\./.test(r))).toEqual(rose);
  },
);
