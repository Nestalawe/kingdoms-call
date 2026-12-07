// R-247 (batch 2026-12-07, item 3): in a personal fight Control Undead holds an undead foe helpless for 1 round, and 1
// more for each 2 levels of Necromancy (counted to 5): 1 at Necromancy 1, 2 at 2 and 3, 3 at 4 and 5. Against a
// guardian weak to Necromancy the rounds are doubled, as Psychic Blast's are against one weak to Psychic; the
// Dreamstone's extra round stays Psychic Blast's alone. The report's line says "1 round", not "1 rounds".
// Level 1 (unit): pcCastCombatSpell called directly on the engine's modules (tests/lib/personal-combat.ts), the cast
// pinned to take hold; the line's words through the views (wordsOf). A static check can't cast the spell.
import { expect, test } from 'vitest';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { clone, personalCombatEngine, type Combatant } from '../lib/personal-combat.ts';

const { call, base, MON, pinned, wordsOf } = await personalCombatEngine();
const { ALL_MAGIC_ITEMS_P } = await import('../../src/content/kingdoms-call-data.ts');
const stone = (ALL_MAGIC_ITEMS_P as { name: string }[]).find((i) => i.name === 'Dreamstone');
const st = () => ({ fledBy: null, parley: false, stoleBy: null, range: 'melee', mirror: null, feature: null });

/** A hero of the Necromancy given, carrying the Dreamstone or nothing. */
const aNecromancer = (necromancy: number, withStone = false) => {
  const h = call('pcCharCombatant', {
    ...clone(base),
    items: withStone ? [{ ...stone, equipped: true }] : [],
    skills: { ...base.skills, necromancy },
    encounterPlan: { tactics: ['ME'], duelStance: 'accept' },
  }) as Combatant;
  h.hp = h.maxHp = 40;
  return h;
};
/** An undead Owlbear of 500 HP with no ward, weak to Necromancy or to nothing. */
const anUndeadGuardian = (weakToNecromancy: boolean) => {
  const m = MON.find((x) => x.name === 'Owlbear');
  if (!m) throw new Error('no Owlbear in the guardian table');
  const g = call('pcMonsterCombatant', { ...clone(m), _hpFull: m.hp }) as Combatant;
  g.arm = null;
  Object.assign(g, { isUndead: true });
  g.weak = weakToNecromancy ? { kind: 'school', key: 'necromancy' } : null;
  g.hp = g.maxHp = 500;
  return g;
};
/** The rounds the grip holds the guardian, and the report's line of it. */
const grip = (h: Combatant, weak: boolean) => {
  const g = anUndeadGuardian(weak);
  const narrative: NarrativeLine[] = [];
  pinned(0.01, () => call('pcCastCombatSpell', h, g, 'Control Undead', narrative, st()));
  return { rounds: g.status.stun, line: wordsOf(narrative).find((l) => l.includes('seizes the undead')) };
};

test('the Dreamstone was read', () => {
  expect(stone).toBeTruthy();
});

test.for([
  [1, 1, 2],
  [2, 2, 4],
  [3, 2, 4],
  [4, 3, 6],
  [5, 3, 6],
  [8, 3, 6],
] as const)('Necromancy %i: %i rounds, %i against a guardian weak to Necromancy', ([level, rounds, doubled]) => {
  expect(grip(aNecromancer(level), false).rounds).toBe(rounds);
  expect(grip(aNecromancer(level), true).rounds).toBe(doubled);
});

test("the Dreamstone adds no round to Control Undead's grip", () => {
  expect(grip(aNecromancer(4, true), false).rounds).toBe(3);
  expect(grip(aNecromancer(4, true), true).rounds).toBe(6);
});

test('the line says "1 round" at one round, and "3 rounds" at three', () => {
  expect(grip(aNecromancer(1), false).line).toMatch(/helpless for 1 round\.$/);
  expect(grip(aNecromancer(5), false).line).toMatch(/helpless for 3 rounds\.$/);
});
