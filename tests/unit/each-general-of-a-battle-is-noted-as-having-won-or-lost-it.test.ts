// R-582: a march ordered "only if I won the battle before it" reads each general's last battle this turn. This checks
// the note itself: each battle between hosts notes, for every general on either side, the phase it was fought in and
// whether his side won. A general is a side's commander or a hero whose companies fight in its host (a friend pooled
// into an assault); a hero standing by whose companies don't fight is noted for nothing; a later battle replaces an
// earlier one's note.
// The outcomes are the rule's, not the dice's: one Green company of Levies against eight Elite, or the reverse.
//
// Level 1 (unit): the two battles' own functions (combatVsNPC, combatVsChar), called as the Move order calls them
// (tests/lib/a-battle-called-directly.ts), and the turn's context read after. What the turn does with the note:
// tests/unit/phase-stages-called-directly.test.ts; a whole turn: tests/scenario/move-orders-in-a-whole-turn.test.ts.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  aGuardMadeByTheTest,
  attackFrom,
  aWorld,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
  type Character,
  type Company,
  type World,
} from '../lib/a-battle-called-directly.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const wall = (name: string): Company[] =>
  Array.from({ length: 8 }, (_, i) => ({ type: 'Men-at-Arms', quality: 'Elite', unitName: `${name} ${String(i)}` }));
const lastHope = (name: string): Company[] => [{ type: 'Levies', quality: 'Green', unitName: name }];
/** Two heroes of realm `pi` (not its king, where it has others), stripped of items and plans that bring a duel. */
const heroesOf = (G: World, pi: number, n: number): Character[] => {
  const hs = G.characters.filter((c) => c.alive && c.player === pi).slice(0, n);
  if (hs.length < n) throw new Error(`realm ${String(pi)} has fewer than ${String(n)} heroes`);
  hs.forEach((h) => Object.assign(h, { items: [], hp: 40, maxHp: 40, encounterPlan: MELEE_AND_NO_DUEL(), armies: [] }));
  return hs;
};
const theNotes = (tc: ReturnType<typeof theTurnsContext>) =>
  (tc as unknown as { theLastBattleEachGeneralFought: Record<number, { ph: number; won: boolean }> })
    .theLastBattleEachGeneralFought;

test('a battle against a province lost: its commander and the friend whose company fought are noted beaten, the guard the winner, a hero standing by nothing', () => {
  const G = aWorld(SEED);
  const tc = theTurnsContext(G, 1);
  const [commander, friend, bystander] = heroesOf(G, 0, 3) as [Character, Character, Character];
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, from, 0);
  const guard = aGuardMadeByTheTest(G, field, wall('Wall'), { encounterPlan: MELEE_AND_NO_DUEL() });
  attackFrom(G, commander, from, field);
  place(G, friend, from);
  place(G, bystander, from);
  commander.armies = lastHope('the Last Hope');
  friend.armies = lastHope('the Friends');
  bystander.armies = lastHope('the Idle');
  // the one host they fight as: the commander's copy, leading both heroes' companies (as a joined assault pools them)
  const theHost = { ...commander, armies: [...commander.armies, ...friend.armies] };
  expect(theNotes(tc), 'no battle yet, no note').toEqual({});
  const { won } = aBattleAgainstTheProvince(tc, theHost, field, guard);
  expect(won).toBe(false);
  expect(theNotes(tc)).toEqual({
    [commander.id]: { ph: 1, won: false },
    [friend.id]: { ph: 1, won: false },
    [guard.id]: { ph: 1, won: true },
  });
});

test('a battle between heroes won: the attacker is noted the winner and the defender beaten, in the phase it is fought; a later battle replaces the note', () => {
  const G = aWorld(SEED);
  const tc = theTurnsContext(G, 2);
  const [attacker] = heroesOf(G, 0, 1) as [Character];
  const [defender] = heroesOf(G, 1, 1) as [Character];
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, from, 0);
  own(G, field, 1);
  attackFrom(G, attacker, from, field);
  place(G, defender, field);
  attacker.armies = wall('Hammer');
  defender.armies = lastHope('the Last Hope');
  const first = aBattleBetweenHeroes(tc, attacker, defender, field);
  expect(first.won).toBe(true);
  expect(theNotes(tc)).toEqual({ [attacker.id]: { ph: 2, won: true }, [defender.id]: { ph: 2, won: false } });

  // the next phase, the same attacker against a wall he can't break: his last battle is now a lost one
  tc._currentPhase = 3;
  attacker.armies = lastHope('What Is Left');
  const guard = aGuardMadeByTheTest(G, from, wall('Wall'), { encounterPlan: MELEE_AND_NO_DUEL() });
  const second = aBattleAgainstTheProvince(tc, attacker, from, guard);
  expect(second.won).toBe(false);
  expect(theNotes(tc)[attacker.id]).toEqual({ ph: 3, won: false });
  expect(theNotes(tc)[defender.id], 'the defender fought only the first').toEqual({ ph: 2, won: false });
});
