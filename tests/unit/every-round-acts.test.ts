// 2026-10-14 (batch item 1) — in a personal fight neither side loses its round to a power that fails.
// A guardian whose special slips away, or a hero whose spell fizzles (or who has already spent that
// spell, or reached the school's limit), makes an ordinary attack instead; so does anyone whose powers a scroll binds
// who reaches for a special, a spell or a bow, and anyone bound by Spiritwrack (at half strength, as Spiritwrack says),
// who since R-478 holds that step of his plan for later.
// Stuns still cost the round.
// Level 1 (unit): pcAct called directly on the engine's modules (tests/lib/personal-combat.ts; plan P1-08e: it was a script that
// took it from the "  // 4. Run all 5 phases" hook after a turn on the GM portal), the dice pinned.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// Item 1: in a personal fight no side loses its round to a failed power (`pcAct`, rolls pinned): a guardian's special
// that fails its roll, a hero's fizzled spell, a spell already cast or not castable, and a spell, special or bow
// reached for under a scroll's binding or Spiritwrack each become an ordinary attack (Spiritwrack holding the step for
// later, R-478); a stun still costs the round. (batch 2026-10-14).
// `unit/every-round-acts.test.ts`: `pcAct` called directly on the engine's modules (`lib/personal-combat.ts`; P1-08e:
// it was a code-anchor test that ran a turn on the GM portal first)
import { expect, test } from 'vitest';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { clone, personalCombatEngine, type Combatant } from '../lib/personal-combat.ts';

const { call, base, MON, pinned, wordsOf } = await personalCombatEngine();
const st = () => ({ fledBy: null, parley: false, stoleBy: null, range: 'melee', mirror: null, feature: null });
const hero = (tactics: string[], skills?: Record<string, number>) => {
  const h = call('pcCharCombatant', {
    ...clone(base),
    items: [],
    skills: { ...base.skills, melee: 3, archery: 3, psychic: 3, ...skills },
    encounterPlan: { tactics, duelStance: 'accept' },
  }) as Combatant;
  h.hp = h.maxHp = 40;
  return h;
};
const caster = MON.find((m) => (m.spells ?? []).length && m.power === 'Moderate');
if (!caster?.spells?.[0]) throw new Error('no Moderate guardian with a special');
const special = caster.spells[0].name;
const guardian = () => {
  const g = call('pcMonsterCombatant', { ...clone(caster), _hpFull: caster.hp }) as Combatant;
  g.tactics = ['MS:' + special];
  g.tacIdx = 0;
  return g;
};
const act = (a: Combatant, f: Combatant, r: number) => {
  const n: NarrativeLine[] = [];
  pinned(r, () => call('pcAct', a, f, n, st()));
  return wordsOf(n).join('\n');
};
const swung = (t: string, who: string) => new RegExp(`${who.replace(/[()]/g, '.')} attacks \\(`).test(t);

test("a guardian's special that fails its roll: it attacks instead of losing the round", () => {
  const g = guardian();
  const t = act(g, hero(['ME']), 0.99);
  expect(t, `${caster.name}'s special fails its roll (forced)`).toMatch(/slips away/);
  expect(swung(t, g.name), `…and ${caster.name} attacks instead of losing the round`).toBe(true);
  expect(t, '…the report no longer says the round is lost').not.toMatch(/round is lost/);
});

test('a guardian bound by Spiritwrack swings instead of standing idle', () => {
  const g = guardian();
  g.status['wrackRounds'] = 2;
  g.status.meleeHalvedRounds = 2;
  const t = act(g, hero(['ME']), 0.5);
  expect(swung(t, g.name), t.split('\n')[0]).toBe(true);
  // R-478 (batch D item 13): the power he reached for is held for later, not lost
  expect(g.tacIdx, 'his power is still the next step of his plan').toBe(0);
});

test("the hero's spell that fizzles: the hero attacks instead", () => {
  const h = hero(['CA:Psychic Blast']);
  const t = act(h, guardian(), 0.99);
  expect(t, "the hero's Psychic Blast fizzles (forced)").toMatch(/fizzles/);
  expect(swung(t, h.name), '…and the hero attacks instead').toBe(true);
});

test('a spell already cast this fight becomes an attack', () => {
  const h = hero(['CA:Psychic Blast', 'CA:Psychic Blast']);
  (h['castSpells'] as string[]).push('Psychic Blast');
  const t = act(h, guardian(), 0.5);
  expect(t).toMatch(/already cast/);
  expect(swung(t, h.name)).toBe(true);
});

test('a spell the hero cannot cast becomes an attack', () => {
  const h = hero(['CA:Fireball'], { elemental: 0 });
  expect(swung(act(h, guardian(), 0.5), h.name)).toBe(true);
});

test('a silenced hero who would cast attacks instead', () => {
  const h = hero(['CA:Psychic Blast']);
  h.status.silenceRounds = 2;
  const t = act(h, guardian(), 0.5);
  expect(t).toMatch(/silenced/);
  expect(swung(t, h.name)).toBe(true);
});

test('a silenced hero who would shoot attacks instead', () => {
  const h = hero(['FI']);
  h.status.silenceRounds = 2;
  expect(swung(act(h, guardian(), 0.5), h.name)).toBe(true);
});

test('a stunned guardian still loses its round', () => {
  const g = guardian();
  g.status.stun = 1;
  const t = act(g, hero(['ME']), 0.5);
  expect(t).toMatch(/stunned and cannot act/);
  expect(swung(t, g.name)).toBe(false);
});
