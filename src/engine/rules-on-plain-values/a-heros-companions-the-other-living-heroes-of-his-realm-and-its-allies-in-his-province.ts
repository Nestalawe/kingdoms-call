// ── A hero's companions: the other living heroes of his realm and of its allies in his province (B-09c1, R-268) ────
// Fellowship of the Table's four parts (a battle's Tactical, a duel's rescue, a lair's Melee, a Rest's heal) each ask
// who stands beside a hero, and this is the one answer. On plain values (the heroes and the relations, as a save holds
// them), so the turn, the report, the portal and the bots read it alike: skillBonusBreakdown's `chars`, the turn's
// G.characters and G.relations (theCompanionsOfAHeroAsTheTurnStands, beside areAllied), a report's gameState. It names
// no alignment: whether a realm's rules give its companions anything is the alignment abilities' registry's.
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { theStateThePairsEntryHolds } from './how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';

/** A hero as the search for his companions reads him, and each hero it looks at: who he is (a fight's copy may hold
 *  his id as words), the realm he serves (none: a wanderer), where he stands, and whether he lives. */
export interface AHeroAsACompanionIsSought {
  readonly id?: number | string | null | undefined;
  readonly player?: number | null | undefined;
  readonly location?: number | null | undefined;
  readonly alive?: boolean | undefined;
  /** A copy of a hero a forecast fights with (Hunting Rumours' odds: simulateLairOdds) carries the id of the hero it
   *  stands for, who is never its companion. */
  readonly _theHeroItStandsFor?: number | string | null | undefined;
  /** Held captive (Ransom): no one's companion, and he has none. */
  readonly captive?: unknown;
}

/** A hero's companions (R-268): the other living heroes standing in his province who serve his realm or a realm allied
 *  to it, in the order the heroes stand. Never himself (the same object, a copy of him by his id, or a forecast's copy
 *  that stands for him); never a hero of
 *  a realm at peace or at war with his, nor a wanderer of no realm, nor a hero held captive (Ransom, B-09l review). A
 *  wanderer, a hero standing nowhere and a hero held captive have none.
 *  His own life is not asked: a hero struck down still has those who stood beside him. */
export function theCompanionsOfAHero<THero extends AHeroAsACompanionIsSought>(
  hero: AHeroAsACompanionIsSought | null | undefined,
  heroes: readonly (THero | null | undefined)[] | null | undefined,
  relations: Readonly<Partial<Record<string, string>>> | null | undefined,
): THero[] {
  const realm = hero?.player;
  const where = hero?.location;
  if (hero == null || realm == null || where == null || !heroes || hero.captive != null) return [];
  const theCompanions: THero[] = [];
  for (const other of heroes) {
    if (!other?.alive || other === hero || other.location !== where || other.player == null || other.captive != null)
      continue;
    if (hero.id != null && other.id === hero.id) continue;
    if (hero._theHeroItStandsFor != null && other.id === hero._theHeroItStandsFor) continue;
    if (
      other.player === realm ||
      theStateThePairsEntryHolds(relations, realm, other.player) === THE_STATES_TWO_REALMS_STAND_IN.allied
    )
      theCompanions.push(other);
  }
  return theCompanions;
}
