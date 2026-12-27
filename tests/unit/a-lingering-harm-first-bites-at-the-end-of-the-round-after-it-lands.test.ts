// R-541: a burn, a bleed, a poison or a guardian's draining power laid on a fighter first bites at the END of the round
// after the one it lands in, and then at the end of each round after: the fighter always acts once before it does. How
// often it bites and how hard are as they were: a harm of three rounds bites three times, and the same harm laid again
// while it still bites starts its rounds again after that round's bite.
//
// Level 1 (unit): pcPushDot, pcRoundStart and pcRoundEnd called directly, and one personal combat for where the round's
// end stands in a fight. Not lower: they are functions of a fighter's state. Not higher: a whole turn adds nothing to a
// fight's rounds.
import { expect, test } from 'vitest';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import type { AFighterInAPersonalCombat } from '../../src/engine/personal-combat/helpers.ts';
import { clone, personalCombatEngine } from '../lib/personal-combat.ts';

const pc = await personalCombatEngine();
const { pcPushDot } = await import('../../src/engine/personal-combat/helpers.ts');
const { pcNewStatus } = await import('../../src/engine/personal-combat/speed-encounter-plans-and-combatants.ts');
const { pcRoundStart, pcRoundEnd } =
  await import('../../src/engine/personal-combat/to-hit-wounds-stuns-and-courage.ts');

const BURN = { kind: 'a combat item', itemName: 'Made-up Flask' } as const;
const aFighter = () => {
  const f = pc.call('pcCharCombatant', { ...clone(pc.base), items: [], temper: 'Brave' }) as AFighterInAPersonalCombat;
  f.hp = f.maxHp = 100;
  f.status = pcNewStatus();
  return f;
};
/** Plays rounds on a fighter: `laid[r]` lays a harm in round r, between its start and its end. Gives the HP each
 *  round's end took. */
const theBites = (rounds: number, laid: Readonly<Record<number, readonly [dmg: number, rounds: number]>>) => {
  const f = aFighter();
  return Array.from({ length: rounds }, (_, r) => {
    const before = f.hp;
    pcRoundStart(f, []);
    expect(f.hp, "a round's start bites no one").toBe(before);
    const harm = laid[r + 1];
    if (harm) pcPushDot(f, harm[0], harm[1], BURN);
    pcRoundEnd(f, []);
    return before - f.hp;
  });
};

test('a harm of three rounds laid in round 1 bites at the end of rounds 2, 3 and 4', () => {
  expect(theBites(5, { 1: [7, 3] })).toEqual([0, 7, 7, 7, 0]);
});

test('laid again while it bites, it starts its rounds again after that round’s bite, at the harder of the two', () => {
  expect(theBites(6, { 1: [7, 3], 2: [9, 3] })).toEqual([0, 7, 9, 9, 9, 0]);
  // a weaker one leaves it as hard, for the longer of the rounds left
  expect(theBites(5, { 1: [7, 3], 2: [2, 1] })).toEqual([0, 7, 7, 7, 0]);
});

test('laid again in the round of its last bite, it is a new harm: it bites first at the end of the round after', () => {
  expect(theBites(5, { 1: [7, 1], 2: [4, 2] })).toEqual([0, 7, 4, 4, 0]);
});

test('laid twice in one round, it is one harm: the harder, for the longer', () => {
  const f = aFighter();
  pcRoundStart(f, []);
  pcPushDot(f, 3, 3, BURN);
  pcPushDot(f, 5, 1, BURN);
  expect(f.status.dot).toEqual([{ dmg: 5, rounds: 3, source: BURN }]);
});

test('cured in the round it is laid, then laid again that round, it holds', () => {
  const f = aFighter();
  pcRoundStart(f, []);
  pcPushDot(f, 3, 3, BURN);
  f.status.dot = [];
  pcPushDot(f, 5, 2, BURN);
  expect(f.status.dot).toEqual([{ dmg: 5, rounds: 2, source: BURN }]);
});

test('in a fight, a fighter whose burn will fell him this round acts first', () => {
  const [burning, foe] = [aFighter(), aFighter()];
  burning.name = 'Made-up Fennick';
  foe.name = 'Made-up Ostrander';
  burning.hp = 2;
  burning.neverFlees = true;
  burning.status.dot = [{ dmg: 5, rounds: 1, source: BURN }];
  const { narrative } = pc.pinned(0.99, () => pc.call('resolvePersonalCombat', burning, foe, { maxRounds: 3 })) as {
    narrative: NarrativeLine[];
  };
  const words = pc.wordsOf(narrative);
  const acts = words.findIndex((w) => /Made-up Fennick.*(miss|swing|strike|blow|arrow|shot|cast|wide)/i.test(w));
  const falls = words.findIndex((w) => w.includes('Made-up Flask'));
  expect(falls, words.join('\n')).toBeGreaterThan(-1);
  expect(acts, words.join('\n')).toBeGreaterThan(-1);
  expect(acts).toBeLessThan(falls);
});
