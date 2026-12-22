// A hero sworn to the Banner always challenges the enemy commander (B-09b item 8: the Vow of the Banner's bond). Whatever
// stance his orders set (or none), the duel stance the battle reads of him is Challenge; a hero of another vow, or of
// none, keeps the stance he was given. Read through duelStanceOf (the engine's) and the rule the order form shares
// (theDuelStanceAVowsBondHoldsAHeroTo), on made-up heroes. The battle's own line of his challenge, and his boon (his
// host ×1.5 attacking outside his realm's land), are the-sides-and-the-defenders-of-a-battle-…'s cases.
// Level 1 (unit): plain functions called on plain values. Not lower: the rule is the content row's bond read by the
// engine's function, which no static check can run.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { duelStanceOf } from '../../src/engine/personal-combat/speed-encounter-plans-and-combatants.ts';
import { theDuelStanceAVowsBondHoldsAHeroTo } from '../../src/shared/the-engines-rules-the-player-portal-shares.ts';
import type { Character } from '../../src/schemas/saved-game-state.ts';

/** A hero of realm 0 sworn to the vow given (none: no vow), his orders' stance as given (none: no orders). */
function aHero(vow: string | null, duelStance: string | null): Character {
  const hero: Record<string, unknown> = { id: 1, name: 'Sir Oswin', player: 0, alive: true, vow };
  if (duelStance !== null) hero['encounterPlan'] = { tactics: [], duelStance };
  return hero as unknown as Character;
}

describe('the Vow of the Banner binds his duel stance to Challenge (B-09b)', () => {
  test.each([
    ['banner', 'refuse', 'challenge'],
    ['banner', 'accept', 'challenge'],
    ['banner', null, 'challenge'],
    ['quest', 'refuse', 'refuse'],
    ['quest', 'accept', 'accept'],
    [null, 'refuse', 'refuse'],
    [null, null, 'refuse'],
  ] as const)('a hero sworn to %s, set to %s: he takes the stance %s', (vow, set, stance) => {
    expect(duelStanceOf(aHero(vow, set))).toBe(stance);
  });

  test.each([
    ['banner', 'challenge'],
    ['quest', null],
    [null, null],
    ['no such vow', null],
  ] as const)('the stance the order form reads a hero sworn to %s is bound to: %s', (vow, stance) => {
    expect(theDuelStanceAVowsBondHoldsAHeroTo({ vow })).toBe(stance);
  });
});
