// The skill a computer realm's hero practises next, and whether drilling his troops helps: the turn asks both when a
// computer realm's Practice reaches the drill cap since its orders were written, in the order's dispatch, and the bots
// ask them as they plan.
import { THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN } from '../rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
import { KC_UNIT_CLASS } from '../../content/kingdoms-call-data.ts';
import { UNIT_DRILL_BASE } from '../units/drill-and-spoils.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { Army, Character } from '../../schemas/saved-game-state.ts';

export function botPracticeSkill(c: Character) {
  const sk: Readonly<Partial<Record<string, number>>> = asItsGuardReadsIt(c.skills) ?? {};
  // Prefer the highest skill still below the drill cap (push a strength toward its level-5 perks).
  let best = null,
    bestLvl = -1;
  for (const k of Object.keys(sk)) {
    const v = Number(sk[k]) || 0;
    if (v < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN && v > bestLvl) {
      best = k;
      bestLvl = v;
    }
  }
  if (best != null) return best;
  // No trainable existing skill — train a core combat/command skill from scratch, if any is
  // unmaxed.
  for (const k of ['melee', 'tactical', 'march']) {
    if ((Number(sk[k]) || 0) < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN) return k;
  }
  return null; // everything relevant already at the drill cap
}

export function botDrillUseful(c: Character, S: string) {
  if (S !== 'tactical' && S !== 'naval') return false;
  const sea = new Set(asItsGuardReadsIt(KC_UNIT_CLASS)?.sea ?? []);
  const drillBase: Readonly<Partial<Record<string, number>>> = UNIT_DRILL_BASE;
  // his units, where the code tests the list for a gap
  const theUnitsWithGaps: readonly (Army | null | undefined)[] = asItsGuardReadsIt(c.armies) ?? [];
  return theUnitsWithGaps.some(
    (a) =>
      a &&
      !a._isSkeletal &&
      !a._phantom &&
      (drillBase[a.quality] ?? 0) > 0 &&
      (S === 'naval' ? sea.has(a.type) : !sea.has(a.type)),
  );
}
