// R-246 (batch 2026-12-07, item 2): while a Mirror Image holds, its caster concentrates and takes no action of his own:
// no blow, no spell, no combat item, no flight; his foe fights the image, so he isn't struck either. When the image ends
// (its rounds run out, or the foe sees through it) he acts again at once, that same round if his turn in it is still to
// come. It undoes the rebuild that let the caster act freely while the image fought.
// Level 1 (unit): resolvePersonalCombat called directly on the engine's modules (tests/lib/personal-combat.ts), the dice
// pinned: at 0.5 a cast of Illusory 5 takes hold and a guardian never sees through the image (17% for the Owlbear); at
// 0.3 a hurt Cautious hero would break off by his temper (35%). No lower level runs a fight's rounds.
import { expect, test } from 'vitest';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { clone, personalCombatEngine, type Combatant } from '../lib/personal-combat.ts';

const { call, base, MON, pinned, wordsOf } = await personalCombatEngine();

/** A hero of Illusory 5 and Melee 3, of a Cautious temper, whose plan opens with Mirror Image, at the HP given. */
const aCaster = (hp: number) => {
  const h = call('pcCharCombatant', {
    ...clone(base),
    items: [],
    skills: { ...base.skills, melee: 3, illusory: 5 },
    encounterPlan: { tactics: ['CA:Mirror Image', 'ME', 'ME', 'ME', 'ME', 'ME'], duelStance: 'accept' },
  }) as Combatant;
  Object.assign(h, { temper: 'Cautious', maxHp: 400, hp });
  return h;
};
/** An Owlbear of 500 HP, with no special, perk or ward, of the Melee given. */
const anOwlbear = (melee: number) => {
  const m = MON.find((x) => x.name === 'Owlbear');
  if (!m) throw new Error('no Owlbear in the guardian table');
  const g = call('pcMonsterCombatant', { ...clone(m), _hpFull: m.hp }) as Combatant;
  g.arm = null;
  g.hp = g.maxHp = 500;
  Object.assign(g, { melee, tactics: ['ME'], spells: [], passives: [] });
  return g;
};
/** The fight's lines, as a report reads them, the dice pinned. */
const fight = (a: Combatant, b: Combatant, rounds: number, dice: number) => {
  const res = pinned(dice, () => call('resolvePersonalCombat', a, b, { maxRounds: rounds })) as {
    narrative: NarrativeLine[];
  };
  return wordsOf(res.narrative);
};
/** Whether a line tells of something the fighter does (it opens with his name). */
const byHim = (name: string) => (line: string) => line.trimStart().startsWith(name);
/** The index of the first line that says the words given (it must be there). */
const theLine = (lines: readonly string[], words: string) => {
  const i = lines.findIndex((l) => l.includes(words));
  expect(i, `a line says "${words}"`).toBeGreaterThanOrEqual(0);
  return i;
};

test('the caster with the initiative: after he conjures the image, he does nothing for its 3 rounds and is never struck', () => {
  const h = aCaster(400);
  const g = anOwlbear(4);
  const lines = fight(h, g, 3, 0.5);
  expect(lines.join('\n')).toContain(`${h.name} has the initiative`);
  const conjured = theLine(lines, 'conjures a phantom of');
  const thinned = theLine(lines, 'thins to nothing of its own accord');
  // his turn in the third round came while the image still held: the fight's 3 rounds end with no action of his
  expect(lines.slice(conjured + 1).filter(byHim(h.name))).toEqual([]);
  expect(lines.slice(conjured + 1, thinned).filter((l) => l.includes('concentrates'))).toHaveLength(3);
  expect(h.hp).toBe(400);
});

test('the caster without the initiative: he stands still while the image holds, and acts the moment it ends, that round', () => {
  const h = aCaster(400);
  const g = anOwlbear(9);
  const lines = fight(g, h, 4, 0.5);
  expect(lines.join('\n')).toContain(`${g.name} has the initiative`);
  const conjured = theLine(lines, 'conjures a phantom of');
  const thinned = theLine(lines, 'thins to nothing of its own accord');
  const hpOnceConjured = h.hp;
  expect(lines.slice(conjured + 1, thinned).filter(byHim(h.name))).toEqual([]);
  // the image thins in round 4, after the Owlbear's turn: the caster's turn is still to come, and he takes it
  expect(byHim(h.name)(lines[thinned + 1] ?? ''), lines.slice(thinned).join('\n')).toBe(true);
  expect(hpOnceConjured).toBe(h.hp);
});

test('a hurt caster does not break off by his temper while the image holds', () => {
  const h = aCaster(100); // a quarter of his health: a Cautious hero looks for a way out below 40%
  const g = anOwlbear(4);
  const lines = fight(h, g, 3, 0.3);
  const conjured = theLine(lines, 'conjures a phantom of');
  expect(lines.slice(conjured + 1).filter(byHim(h.name))).toEqual([]);
  expect(h.hp).toBe(100);
});
