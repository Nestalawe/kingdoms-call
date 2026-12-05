// The skills a realm has earned of a hero (B-17ct: the rule the roll lines ask, which the bots also read; it was in
// src/engine/bots/intel.ts). A hero of its own or of no realm as he is; a rival's as its spies last told them, while
// their figure stays known; else none.

/** What a realm's spies learned of a hero, as this rule reads it: the turn they told it, and his skills. */
interface WhatARealmsSpiesLearnedOfAHero {
  readonly turn?: number | undefined;
  readonly skills?: Readonly<Partial<Record<string, number>>> | undefined;
}
/** A realm's own record, as this rule reads it: what its spies learned of other realms' heroes, by the hero's id (a
 *  realm's record of any other shape reads as one whose spies learned nothing). */
type ARealmsRecordOfWhatItsSpiesLearned = object & {
  readonly _spiedHeroSkills?: Readonly<Partial<Record<string, WhatARealmsSpiesLearnedOfAHero>>> | undefined;
};
/** A hero whose skills a realm may know, as this rule reads him: whose he is, his id and his skills. */
interface AHeroWhoseSkillsARealmMayKnow {
  readonly player?: number | null | undefined;
  readonly id?: number | string | null | undefined;
  readonly skills?: Readonly<Partial<Record<string, number>>> | null | undefined;
}
/** The world as this rule reads it: each realm's own record, and the turn. */
interface TheWorldAsTheSkillsARealmHasEarnedReadIt {
  readonly players?: readonly (ARealmsRecordOfWhatItsSpiesLearned | null | undefined)[] | null | undefined;
  readonly turn?: number | undefined;
}

/** A realm's spies' figure for a rival's hero's skills stays known this many turns (R-043, R-064: "spied within eight
 *  turns"): the rule (#956), which decides what a roll line shows any realm and which the bots read, not a weight of
 *  theirs. */
export const THE_MOST_TURNS_AGO_A_REALMS_SPIES_LEARNED_A_RIVAL_HEROS_SKILLS_FOR_THEM_TO_STAY_KNOWN = 8;
/** The skills realm `pi` has earned of a hero, from the realm's own record `itsRecord`: a hero of its own or a wanderer
 *  (hired on sight of his skills) as he is; a rival's as its spies last told them, within the turns above; else null. */
export function theSkillsARealmHasEarnedOfAHero(
  itsRecord: ARealmsRecordOfWhatItsSpiesLearned | null | undefined,
  turn: number | undefined,
  pi: number,
  e: AHeroWhoseSkillsARealmMayKnow | null | undefined,
): Readonly<Partial<Record<string, number>>> | null {
  if (!e) return null;
  if (e.player === pi || e.player == null) return e.skills ?? {}; // our own; wanderers are hired on sight of their skills
  const r = itsRecord?._spiedHeroSkills?.[String(e.id)];
  if (
    r &&
    (Number(turn) || 0) - (Number(r.turn) || 0) <=
      THE_MOST_TURNS_AGO_A_REALMS_SPIES_LEARNED_A_RIVAL_HEROS_SKILLS_FOR_THEM_TO_STAY_KNOWN
  )
    return r.skills ?? {};
  return null;
}
/** The skills realm `pi` has earned of a hero as the world stands: the rule the roll lines ask during the turn, after
 *  the turn's spies have reported. */
export function theSkillsARealmHasEarnedOfAHeroAsTheWorldStands(
  G: TheWorldAsTheSkillsARealmHasEarnedReadIt,
  pi: number,
  e: AHeroWhoseSkillsARealmMayKnow | null | undefined,
) {
  return theSkillsARealmHasEarnedOfAHero((G.players ?? [])[pi], G.turn, pi, e);
}
