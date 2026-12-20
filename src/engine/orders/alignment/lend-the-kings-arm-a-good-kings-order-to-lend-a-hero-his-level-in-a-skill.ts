// Lend the King's Arm (B-09c1 item 7; R-272, R-473): a Good realm's king names a hero of his realm (the order's target:
// his id) and a skill (its extra: the skill's key, one of KC_SKILLS). Free, but the king's order for its phase, and
// each kind of king's order is given once a turn (R-256: asked once who may give it has passed him, so a lend refused
// for its hero or skill still counts as given). From that phase to the turn's end the hero adds the king's trained
// level in the skill to his own, up to 9, and the king counts it at 0 (the lend written on both:
// rules-on-plain-values/the-kings-arm-the-trained-level-a-hero-counts-while-it-is-lent.ts, read by skillBonusBreakdown;
// the new turn takes it away). Neither trained level changes; the sum opens his passive mastery perks, never a mastery
// order (R-474). Who may give it (the
// creed, then the king) is the alignment abilities' registry's, at "orderValidity: who may give an alignment order".
// Each refusal and the lend are told in a line. No die.
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_SKILLS } from '../../../content/kingdoms-call-data.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { asItsGuardReadsIt } from '../../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import { theRealmIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';
import { aKingsOrderGivenAlreadyThisTurnIsRefused } from './each-kind-of-kings-order-is-given-once-a-turn.ts';
import type { TheFactOfTheRealmWorksOrdersLine } from '../the-facts-the-realm-works-orders-lines-record.ts';
import type { Character, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';

/** Whether `skill` (trimmed, any case) is one of the skills, and which. */
const theSkillNamed = (skill: string): (typeof KC_SKILLS)[number] | undefined =>
  KC_SKILLS.find((s) => s === skill.trim().toLowerCase());

/** Lend the King's Arm: the king `c` lends the hero whose id `target` names his trained level in the skill `extra`
 *  names, or is refused with a line. */
export function resolveLendTheKingsArmOrder(
  turnContext: TurnContext,
  c: Character,
  target: string,
  extra: string,
  player: Realm | undefined,
): void {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError("a hero who serves no realm lends the king's arm");
  theRealmIsHanded(player);
  const tell = (fact: TheFactOfTheRealmWorksOrdersLine) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  };
  const theOrder = THE_ALIGNMENT_ORDERS['lend-the-kings-arm'];
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(theOrder, {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt === 'his realm is not of its creed') {
    tell({ kind: "only a Good crown lends the king's arm", heroName: c.name });
    return;
  }
  if (whoMayGiveIt === 'he is not the king') {
    tell({ kind: 'only the king lends his arm', heroName: c.name });
    return;
  }
  if (aKingsOrderGivenAlreadyThisTurnIsRefused(turnContext, c, player, theOrder)) return;
  const theHero = (asItsGuardReadsIt(G.characters) ?? []).find((h) => String(h.id) === target.trim());
  if (theHero === undefined) {
    tell({ kind: "a Lend the King's Arm order names no hero", heroName: c.name });
    return;
  }
  if (theHero.id === c.id) {
    tell({ kind: 'the king cannot lend his arm to himself', heroName: c.name });
    return;
  }
  if (theHero.player !== c.player) {
    tell({ kind: 'the king lends his arm only to a hero of his realm', heroName: c.name, otherName: theHero.name });
    return;
  }
  if (!theHero.alive) {
    tell({ kind: 'the king cannot lend his arm to a fallen hero', heroName: c.name, otherName: theHero.name });
    return;
  }
  const theSkill = theSkillNamed(extra);
  if (theSkill === undefined) {
    tell({ kind: "a Lend the King's Arm order names no skill", heroName: c.name });
    return;
  }
  // his trained level as the save holds it (a lend he holds himself is no level of his to lend)
  const theLevel = Number(c.skills[theSkill]) || 0;
  if (theLevel < 1) {
    tell({ kind: 'the king holds no level in the skill to lend', heroName: c.name, skill: theSkill });
    return;
  }
  theHero._theKingsArm = { skill: theSkill, level: theLevel, turn: G.turn };
  c._theArmHeLent = { skill: theSkill, turn: G.turn };
  tell({
    kind: 'the king lends a hero his arm',
    heroName: c.name,
    otherName: theHero.name,
    skill: theSkill,
    level: theLevel,
  });
}
