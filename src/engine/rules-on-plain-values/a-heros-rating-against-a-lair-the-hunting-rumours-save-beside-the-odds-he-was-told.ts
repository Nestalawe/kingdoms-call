// ── A hero's rating against a lair, which the hunting rumours save beside the odds he was told ────
// When a hero hears the rumours of a lair, the order (resolveHuntingRumoursOrder,
// src/engine/orders/explore-and-search-orders-maps-lairs-rites-and-rumours.ts) saves on the lair, for his realm, the
// band of odds he was told and this rating of his at that moment. A computer realm reads it back to see whether the
// rumour still holds for him: it lapses once his rating now falls below it, or rises far enough above it to ask again
// (botRumourFor, bots/strategy.ts; botLairPlan's check of the odds told, bots/missions.ts). The rating is the rule's,
// with its own numbers (a maintainer's answer of 3 December): the bots' weights, which a tuned or seated weights file
// changes, rate a hero only for their own judgement of a guardian (botCanBeatGuardian, bots/spellcraft.ts). Plain
// values only (src/engine/rules-on-plain-values/).
import { asItsGuardReadsIt } from './a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';

/** What each level of a fighting skill adds to a hero's rating against a lair, as the hunting rumours save it. */
/** A hero as the rating reads him: his most hit points, his skills and the items he carries. */
export interface AHeroAsTheLairRatingReadsHim {
  readonly maxHp: number;
  readonly skills?: {
    readonly melee?: number | undefined;
    readonly tactical?: number | undefined;
    readonly archery?: number | undefined;
    readonly elemental?: number | undefined;
    readonly necromancy?: number | undefined;
    readonly psychic?: number | undefined;
  } | null;
  readonly items?: readonly unknown[] | null;
}

export const WHAT_EACH_LEVEL_OF_A_SKILL_ADDS_TO_A_HEROS_RATING_AGAINST_A_LAIR = {
  melee: 6,
  tactical: 3,
  archery: 2,
  /** Each level of Elemental, Necromancy and Psychic, the three schools that can strike a guardian. */
  elementalNecromancyAndPsychic: 4,
} as const;

/** A hero's rating against a lair, as the hunting rumours save it and the computer realms read it back: his most hit
 *  points, what each level of his fighting skills adds, and one for each item he carries. */
export function aHerosRatingAgainstALairAsTheHuntingRumoursSaveIt(c: AHeroAsTheLairRatingReadsHim): number {
  const sk = asItsGuardReadsIt(c.skills) ?? {};
  const each = WHAT_EACH_LEVEL_OF_A_SKILL_ADDS_TO_A_HEROS_RATING_AGAINST_A_LAIR;
  return (
    c.maxHp +
    (Number(sk.melee) || 0) * each.melee +
    (Number(sk.tactical) || 0) * each.tactical +
    (Number(sk.archery) || 0) * each.archery +
    ((Number(sk.elemental) || 0) + (Number(sk.necromancy) || 0) + (Number(sk.psychic) || 0)) *
      each.elementalNecromancyAndPsychic +
    (asItsGuardReadsIt(c.items) ?? []).length
  );
}
