// The words the player portal writes of an alignment's rule, read from its rows (B-06bt): the creeds' names and the
// numbers of consecrated ground (the Consecrate order's hint and the consecrated province's tooltip), of war without
// warning and the creeds that may not ally (the Diplomacy card), of a king's first skills (the join form's skill notes) and of
// the creeds only one realm a game may hold (the join form's warnings) come from the alignments' rows
// (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts), which the turn reads too. Each phrase is
// here, not in the page's code, so that a test can read it as the page shows it: those files start the page as they
// load. A number written in words stays in the words, and
// tests/static/the-portals-words-that-restate-an-alignment-rule-read-its-rows.test.ts holds it to its row.
import { kcHtml, type KcSafeHtml } from '../shared/kc-safe.ts';
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  theAlignmentARealmReadsAs,
  theAlignmentsOnlyOneRealmAGameMayHold,
} from '../../shared/the-engines-rules-the-player-portal-shares.ts';

const THE_TAX = ALIGNMENT_ABILITIES['consecrated-ground-tax'].theNumbers.theShareMoreTax.value;

/** Consecrated ground's rules in the Consecrate order's hint: its tax (its defenders' doubled zeal and the unholy
 *  invaders' −15% went in B-09d). */
export const CONSECRATED_GROUND_IN_THE_CONSECRATE_HINT = `+${String(THE_TAX)}% tax`;

/** Consecrated ground's rules in a consecrated province's tooltip on the map, in as few words as the hint's. */
export const CONSECRATED_GROUND_IN_THE_MAPS_TOOLTIP = `+${String(THE_TAX)}% tax`;

const WAR_WITHOUT_WARNING = [
  ALIGNMENT_ABILITIES['war-without-warning-of-an-evil-realm'].alignment,
  ALIGNMENT_ABILITIES['war-without-warning-of-an-undead-realm'].alignment,
] as const;

/** The Diplomacy card's words on when its changes apply: an Evil or an Undead realm's declaration of war at once, and
 *  a broken alliance's peace for every realm (R-305). */
export function whenTheDiplomacyCardsChangesApply(): KcSafeHtml {
  return kcHtml`Changes apply at the start of next turn — except that an <strong>${WAR_WITHOUT_WARNING[0]}</strong> or <strong>${WAR_WITHOUT_WARNING[1]}</strong> realm's declaration of war takes effect at the <strong>start of this very turn</strong>: its armies may attack the moment the orders run. <strong>Breaking an alliance</strong> returns the two realms to <strong>Neutral</strong>, whichever realm breaks it.`;
}

const THE_CREEDS_THAT_MAY_NOT_ALLY = ALIGNMENT_ABILITIES['a-good-realm-allies-with-no-evil-or-undead-realm'];
const THE_CREEDS_NO_GOOD_REALM_ALLIES_WITH = THE_CREEDS_THAT_MAY_NOT_ALLY.theCreedsItActsAgainst;

/** The Diplomacy card's note beside a realm at peace no alliance may be made with (R-275): why it offers war alone. */
export function noAllianceBetweenTheseCreeds(): KcSafeHtml {
  return kcHtml`<em style="font-size:.78rem;color:#3a3224">A ${THE_CREEDS_THAT_MAY_NOT_ALLY.alignment} realm never allies with an ${THE_CREEDS_NO_GOOD_REALM_ALLIES_WITH[0]} or ${THE_CREEDS_NO_GOOD_REALM_ALLIES_WITH[1]} realm.</em>`;
}

/** The Diplomacy card's words on the creeds that may not ally (R-275), where alliances may be forged. */
export function theCreedsThatMayNotAllyOnTheDiplomacyCard(): KcSafeHtml {
  return kcHtml`A <strong>${THE_CREEDS_THAT_MAY_NOT_ALLY.alignment}</strong> realm never allies with an <strong>${THE_CREEDS_NO_GOOD_REALM_ALLIES_WITH[0]}</strong> or <strong>${THE_CREEDS_NO_GOOD_REALM_ALLIES_WITH[1]}</strong> realm: a Treat that would ally them is refused, but they may still make peace, and an alliance between them that stands ends in peace as the next turn begins.`;
}

const A_DIVINE_KINGS_WHITE = ALIGNMENT_ABILITIES['a-divine-king-starts-with-white-magic'];
const AN_UNDEAD_KINGS_NECROMANCY = ALIGNMENT_ABILITIES['an-undead-king-starts-with-necromancy'];

/** The join form's note on White Magic: the realms whose king starts with it. */
export const THE_KINGS_FIRST_WHITE_MAGIC = `(${A_DIVINE_KINGS_WHITE.alignment} realms start with White ${String(A_DIVINE_KINGS_WHITE.theNumbers.theLevelsMore.value)})`;

/** The join form's note on Necromancy: the realms whose king starts with it. */
export const THE_KINGS_FIRST_NECROMANCY = `(${AN_UNDEAD_KINGS_NECROMANCY.alignment} realms start with Necromancy ${String(AN_UNDEAD_KINGS_NECROMANCY.theNumbers.theLevelsMore.value)})`;

/** The creeds only one realm a game may hold, as the join form's warnings name them: the one "or" the other. */
export const THE_CREEDS_ONLY_ONE_REALM_A_GAME_MAY_HOLD_IN_WORDS = theAlignmentsOnlyOneRealmAGameMayHold().join(' or ');

/** The creed whose heroes no Charm can take (B-09b: Loyal hearts), its row's: the Charm order's note on an empty list
 *  of marks, and the spell's hint. */
export const theCreedWhoseHeroesNoCharmCanTake = (): string => ALIGNMENT_ABILITIES['loyal-hearts'].alignment;

/** Whether a Charm finds no hold on a hero serving a realm of the alignment (R-260: the realm's, not his own): the
 *  Charm order's list of marks leaves him out. A realm of none reads as its constant; a wandering hero serves no realm,
 *  so ask this only of a hero who serves one. The turn asks the registry's runner
 *  (doesARealmsAlignmentShieldItsHeroesFromCharm); tests/unit/the-order-forms-charm-leaves-out-a-hero-serving-a-good-
 *  realm.test.ts holds the two to one answer for every creed. */
export const doesARealmsCreedKeepItsHeroesFromACharm = (theAlignment: string | null | undefined): boolean =>
  theAlignmentARealmReadsAs(theAlignment) === theCreedWhoseHeroesNoCharmCanTake();

/** The most provinces a host of a realm of the alignment on Defend rides out across to a province of its realm under
 *  attack (B-09b: Shield of the Realm, R-264), or null where its creed gives none (the watch's own reach, next door,
 *  then): the Defend order's note. The turn asks the registry's runner (theProvincesARealmsHostOnDefendRidesOutAcross);
 *  tests/unit/the-order-forms-defend-note-gives-a-good-realms-ride-out.test.ts holds the two to one answer. */
export function theProvincesAHostOnDefendRidesOutAcrossByItsCreed(theAlignment: unknown): number | null {
  const theShield = ALIGNMENT_ABILITIES['shield-of-the-realm'];
  return theShield.alignment === theAlignment ? theShield.theNumbers.theProvincesADefendRidesOut.value : null;
}

/** Whether a host on Defend of a realm of this creed answers its ally's land as its own (R-277), from its row: the
 *  portal's copy of doesAHostOnDefendOfThisAlignmentRideOutToItsAllysLand. */
export const doesAHostOnDefendOfThisCreedAnswerItsAllysLand = (theAlignment: unknown): boolean =>
  ALIGNMENT_ABILITIES['a-good-realm-and-its-ally-defend-each-others-land'].alignment === theAlignment;

/** Whose creed binds an alliance with the Good creed's bonds (R-476), for the reader of one alignment allied with a realm
 *  of the other: the other's, the reader's, both or neither (null). The portal's copy of
 *  whoseCreedBindsAnAllianceWithTheGoodCreedsBonds. */
export function whoseCreedBindsThisAlliance(
  theReadersAlignment: unknown,
  theOthersAlignment: unknown,
): 'the other' | 'the reader' | 'both' | null {
  const theCreed = ALIGNMENT_ABILITIES['a-good-realm-and-its-ally-defend-each-others-land'].alignment;
  const theReaders = theReadersAlignment === theCreed;
  const theOthers = theOthersAlignment === theCreed;
  return theReaders && theOthers ? 'both' : theOthers ? 'the other' : theReaders ? 'the reader' : null;
}

/** The Diplomacy card's note under an ally of the reader's alliance with a Good realm (R-476): what binds them, from
 *  the rows, in the words of the turn's line when it was sealed (theBondsOfAnAllianceWithAGoodRealm). */
export function theBondsOfThisAllianceOnTheDiplomacyCard(
  other: string,
  theGoodRealmIs: 'the other' | 'the reader' | 'both',
): KcSafeHtml {
  const theReach = ALIGNMENT_ABILITIES['shield-of-the-realm'].theNumbers.theProvincesADefendRidesOut.value;
  const theDefence =
    ALIGNMENT_ABILITIES['a-good-realm-and-its-ally-fight-harder-defending-each-others-land'].theNumbers
      .theStrengthDefendingTheAllysLand.value;
  const theGifts = ALIGNMENT_ABILITIES['a-good-realm-and-its-ally-exchange-gifts-of-friendship'];
  const theJustWar =
    ALIGNMENT_ABILITIES['a-good-realm-fights-a-just-war-against-the-realm-that-declared-it'].theNumbers
      .theStrengthInAJustWar.value;
  const goodHosts =
    theGoodRealmIs === 'the other'
      ? `the hosts of ${other}`
      : theGoodRealmIs === 'the reader'
        ? 'your hosts'
        : 'the hosts of each of you';
  const theOthersLand =
    theGoodRealmIs === 'the other'
      ? 'your provinces'
      : theGoodRealmIs === 'the reader'
        ? `the provinces of ${other}`
        : "each other's provinces";
  return kcHtml`<div style="font-size:.74rem;color:#1d541d;margin-top:4px">🛡 Your alliance with ${other} is bound by the ${theGifts.alignment} creed: you and ${other} share your sight of a realm you are both at war with and have met; ${goodHosts} on Defend ride out to ${theOthersLand} under attack, as far as ${String(theReach)} provinces away; your hosts and those of ${other} fight at ×${String(theDefence)} in the defence of each other's provinces; each of you earns ${String(theGifts.theNumbers.theGiftOfTheFirstAlliedTurn.value)}g its first turn allied, rising ${String(theGifts.theNumbers.theRiseEachAlliedTurn.value)}g each turn after, with no limit; and ${goodHosts} fight at ×${String(theJustWar)} against a realm that declared war on either of you.</div>`;
}
