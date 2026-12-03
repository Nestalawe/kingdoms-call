// ── Whether a company is undead: by its skeletal mark, its race or its type (B-21, R-197) ──
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a). One test, which Control Undead and the Holy Symbol both ask (a maintainer's answer): in every
// copy of battle magic, in the choice of a battle spell, and in the Control Undead order cast on a hero. Before B-21
// each spell kept its own list: Control Undead read the race but not "Undead" in a type, the Holy Symbol the reverse.
import { THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** The words in a company's type that name the dead: both spells' lists before B-21, joined. */
const A_TYPE_THAT_NAMES_THE_DEAD = /Skelet|Bone|Wraith|Zombie|Ghoul|Lich|Undead/i;

/** A company as the test reads it: its type, its race and its skeletal mark. */
export interface ACompanyAsTheUndeadTestReadsIt {
  /** Its type ('' or none for none). */
  readonly type?: string | null | undefined;
  /** Its race, if it has one. */
  readonly race?: string | null | undefined;
  /** Whether it is risen dead (the mark a raising of the dead writes on it). */
  readonly isSkeletal: boolean;
}

/** Whether a company is undead: it is risen dead (skeletal), its race is the risen dead's
 *  (THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS), or its type names the dead. */
export function isACompanyUndeadByItsSkeletalMarkItsRaceOrItsType(company: ACompanyAsTheUndeadTestReadsIt): boolean {
  return (
    company.isSkeletal ||
    company.race === THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS ||
    A_TYPE_THAT_NAMES_THE_DEAD.test(company.type ?? '')
  );
}
