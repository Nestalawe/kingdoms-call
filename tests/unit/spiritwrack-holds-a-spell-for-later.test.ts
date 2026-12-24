// R-478 and R-479 (batch D item 13, 2026-12-21): a hero or guardian bound by Spiritwrack keeps his spells, powers and
// bow shots for later. While he is bound, his plan stands still: each bound turn he makes a plain attack at half
// strength, and the spell, power or shot he reached for waits; once free he takes it, and the rest of his plan follows
// in order. A plain attack he reaches while bound he makes as usual. Only Spiritwrack holds: a scroll or bell that
// binds a foe's powers keeps the other rule (the action is lost, and he attacks instead). The binding counts his own
// turns, not the round's start, so a one-round wrack always takes his next action, however fast he is; a Powerful or
// Legendary guardian rolls to tear free after each bound turn but the last.
// Level 1 (unit): pcAct and pcRoundStart called directly on the engine's modules (tests/lib/personal-combat.ts), the
// dice pinned. A static check can't run a fight's turn; a whole fight would leave which turn held what to the dice.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// a hero's spell and bow shot, and a guardian's power and his once-a-fight heal at his plan's end, wait while he is
// wracked and are used once he is free; a plain attack reached while wracked is used; a scroll's binding still spends
// the power; a one-round wrack survives the round's start and takes the next turn; the shrug is rolled after a bound
// turn, not at the round's start.
import { expect, test } from 'vitest';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { clone, personalCombatEngine, type Combatant } from '../lib/personal-combat.ts';

const { call, base, MON, pinned, wordsOf } = await personalCombatEngine();
const st = () => ({ fledBy: null, parley: false, stoleBy: null, range: 'melee', mirror: null, feature: null });
const hero = (tactics: string[]) => {
  const h = call('pcCharCombatant', {
    ...clone(base),
    items: [],
    skills: { ...base.skills, melee: 3, archery: 3, psychic: 3 },
    encounterPlan: { tactics, duelStance: 'accept' },
  }) as Combatant;
  h.hp = h.maxHp = 40;
  return h;
};
const caster = MON.find((m) => (m.spells ?? []).length && m.power === 'Moderate');
if (!caster?.spells?.[0]) throw new Error('no Moderate guardian with a special');
const special = caster.spells[0].name;
const guardian = (m = caster, tactics?: string[]) => {
  const g = call('pcMonsterCombatant', { ...clone(m), _hpFull: m.hp }) as Combatant;
  if (tactics) g.tactics = tactics;
  g.tacIdx = 0;
  g.arm = null;
  return g;
};
const wrack = (c: Combatant, rounds: number, shrug = 0) => {
  c.status['wrackRounds'] = rounds;
  c.status.meleeHalvedRounds = rounds;
  c.status['_swShrugPct'] = shrug;
};
const act = (a: Combatant, f: Combatant, r: number) => {
  const n: NarrativeLine[] = [];
  pinned(r, () => call('pcAct', a, f, n, st()));
  return wordsOf(n).join('\n');
};
const roundStarts = (c: Combatant, r: number) => {
  const n: NarrativeLine[] = [];
  pinned(r, () => call('pcRoundStart', c, n));
  return wordsOf(n).join('\n');
};
const swung = (t: string, who: string) => new RegExp(`${who.replace(/[()]/g, '.')} attacks \\(`).test(t);

test('a hero wracked for 2 turns holds his Psychic Blast, attacks twice, then casts it, and the rest of his plan follows', () => {
  const h = hero(['CA:Psychic Blast', 'ME']);
  wrack(h, 2);
  const g = guardian();
  g.hp = g.maxHp = 500;
  for (const turn of [1, 2]) {
    const t = act(h, g, 0.5);
    expect(t, `turn ${String(turn)}: he holds the spell`).toMatch(/holds Psychic Blast for later/);
    expect(swung(t, h.name), `turn ${String(turn)}: and attacks instead`).toBe(true);
    expect(h.tacIdx, `turn ${String(turn)}: the spell is still the next step of his plan`).toBe(0);
  }
  expect([h.status['wrackRounds'], h.status.meleeHalvedRounds], 'two turns spent the binding').toEqual([0, 0]);
  const t = act(h, g, 0.01);
  expect(t, 'free, he casts it').not.toMatch(/holds/);
  expect(h['castSpells'], 'the cast counts to the fight’s limits').toContain('Psychic Blast');
  expect(h.tacIdx, 'and the plan moves on to his attack').toBe(1);
});

test('a hero wracked holds his bow shot for later', () => {
  const h = hero(['FI', 'ME']);
  wrack(h, 1);
  const t = act(h, guardian(), 0.5);
  expect(t).toMatch(/holds their bow shot for later/);
  expect(h.tacIdx).toBe(0);
});

test('a plain attack he reaches while wracked he makes, as before', () => {
  const h = hero(['ME', 'CA:Psychic Blast']);
  wrack(h, 2);
  const t = act(h, guardian(), 0.5);
  expect(t).not.toMatch(/holds/);
  expect(swung(t, h.name)).toBe(true);
  expect(h.tacIdx).toBe(1);
});

test('a guardian wracked holds his power for later, then uses it', () => {
  const g = guardian(caster, ['MS:' + special, 'ME']);
  wrack(g, 1);
  const h = hero(['ME']);
  h.hp = h.maxHp = 500;
  const t = act(g, h, 0.5);
  expect(t).toMatch(new RegExp(`holds ${special} for later`));
  expect(swung(t, g.name)).toBe(true);
  expect(g.tacIdx).toBe(0);
  act(g, h, 0.01);
  expect(g.tacIdx, 'free, he reaches for the power and the plan moves on').toBe(1);
});

test("a guardian's once-a-fight heal at his plan's end is not lost to the binding", () => {
  const healer = MON.find((m) => (m.spells ?? []).some((s) => call('pcSpecialHealsSelf', s) === true));
  if (!healer) throw new Error('no guardian with a heal');
  const g = guardian(healer);
  const last = g.tactics.length - 1;
  expect(g.tactics[last], 'his heal is the last step of his plan').toMatch(/^MS:/);
  g.tacIdx = last;
  g.hp = Math.floor(g.maxHp / 3);
  wrack(g, 1);
  const h = hero(['ME']);
  h.hp = h.maxHp = 500;
  const t = act(g, h, 0.5);
  expect(t).toMatch(/for later/);
  expect(g.tacIdx, 'the heal waits').toBe(last);
  act(g, h, 0.01);
  expect(g.tacIdx, 'free, he reaches for it').toBe(last + 1);
});

test("a scroll's binding still spends the power: the guardian attacks and his plan moves on (R-478 keeps it)", () => {
  const g = guardian(caster, ['MS:' + special, 'ME']);
  g.status.silenceRounds = 2;
  const t = act(g, hero(['ME']), 0.5);
  expect(t).not.toMatch(/for later/);
  expect(swung(t, g.name)).toBe(true);
  expect(g.tacIdx).toBe(1);
});

test("a one-round wrack outlasts the round's start and takes his next turn (R-479)", () => {
  const g = guardian(caster, ['MS:' + special, 'ME']);
  wrack(g, 1);
  roundStarts(g, 0.5);
  expect(g.status['wrackRounds'], "the round's start does not count it").toBe(1);
  const t = act(g, hero(['ME']), 0.5);
  expect(t).toMatch(/for later/);
  expect([g.status['wrackRounds'], g.status.meleeHalvedRounds], 'his turn spent it').toEqual([0, 0]);
});

test('a Powerful guardian rolls to tear free after a bound turn, not at the round’s start', () => {
  const free = guardian(caster, ['MS:' + special, 'ME']);
  wrack(free, 3, 50);
  expect(roundStarts(free, 0.1), "no roll at the round's start").not.toMatch(/tears free/);
  expect(free.status['wrackRounds']).toBe(3);
  const t = act(free, hero(['ME']), 0.1);
  expect(t, 'a roll of 11 against 50 after his bound turn').toMatch(/tears free/);
  expect([free.status['wrackRounds'], free.status.meleeHalvedRounds, free.status['_swShrugPct']]).toEqual([0, 0, 0]);

  const held = guardian(caster, ['MS:' + special, 'ME']);
  wrack(held, 3, 50);
  expect(act(held, hero(['ME']), 0.99)).not.toMatch(/tears free/);
  expect(held.status['wrackRounds']).toBe(2);

  const last = guardian(caster, ['MS:' + special, 'ME']);
  wrack(last, 1, 50);
  expect(act(last, hero(['ME']), 0.1), 'his last bound turn: nothing left to tear free of').not.toMatch(/tears free/);
  expect(last.status['_swShrugPct']).toBe(0);
});
